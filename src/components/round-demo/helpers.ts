import type {
  Bid,
  BidEntry,
  Face,
  GameState,
  LogEntry,
  LogKind,
  Player,
  PlayerId,
  RevealResult,
} from './types';

/* =========================================================================
 * Number / format helpers
 * ========================================================================= */

const NUMBER_WORDS = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
  'Twenty',
  'Twenty-one',
  'Twenty-two',
  'Twenty-three',
  'Twenty-four',
] as const;

export function numberWord(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

export function formatBid(bid: Bid): string {
  return `${numberWord(bid.quantity)} ${bid.face}s`;
}

/* =========================================================================
 * Random / dice helpers
 * ========================================================================= */

export function randomFace(): Face {
  return (Math.floor(Math.random() * 6) + 1) as Face;
}

export function rollDice(count: number): Face[] {
  return Array.from({ length: count }, randomFace);
}

/* =========================================================================
 * Player / state helpers
 * ========================================================================= */

export function getActivePlayers(state: GameState): Player[] {
  return state.seatOrder.map((id) => state.players[id]).filter((p) => !p.isOut);
}

export function totalDiceInPlay(state: GameState): number {
  return getActivePlayers(state).reduce((sum, p) => sum + p.diceCount, 0);
}

export function getNextActivePlayerId(
  fromPlayerId: PlayerId,
  state: GameState,
): PlayerId | null {
  const order = state.seatOrder;
  if (order.length === 0) return null;
  const startIdx = order.indexOf(fromPlayerId);
  // Walk clockwise around the seat order, skipping out players.
  for (let step = 1; step <= order.length; step += 1) {
    const candidate = order[(startIdx + step) % order.length];
    if (candidate === fromPlayerId) continue;
    if (!state.players[candidate].isOut) return candidate;
  }
  return null;
}

/* =========================================================================
 * Bid / validation helpers
 * ========================================================================= */

export function isHigherBid(next: Bid, current: Bid): boolean {
  if (next.quantity > current.quantity) return true;
  if (next.quantity === current.quantity && next.face > current.face) return true;
  return false;
}

export interface ValidationResult {
  valid: boolean;
  reason?: string;
}

export function canPlaceBid(
  current: Bid | null,
  next: Bid,
  totalDice: number,
): ValidationResult {
  if (!Number.isFinite(next.quantity) || next.quantity < 1) {
    return { valid: false, reason: 'Quantity must be at least 1.' };
  }
  if (next.quantity > totalDice) {
    return {
      valid: false,
      reason: `There are only ${totalDice} dice in play — try a smaller quantity.`,
    };
  }
  if (current === null) return { valid: true };
  if (isHigherBid(next, current)) return { valid: true };
  return {
    valid: false,
    reason:
      'Your bid must be higher: keep the same quantity and raise the face value, or increase the quantity and choose any face value.',
  };
}

/**
 * Snap a draft bid to the smallest legal raise of the current bid.
 * Used by the user's stepper so impossible combinations auto-correct.
 */
export function clampToValidRaise(
  current: Bid | null,
  draft: Bid,
  totalDice: number,
): Bid {
  let { quantity, face } = draft;

  if (current === null) {
    quantity = Math.max(1, Math.min(totalDice, quantity));
    return { quantity, face };
  }

  if (quantity < current.quantity) quantity = current.quantity;
  if (quantity === current.quantity && face <= current.face) {
    if (current.face < 6) {
      face = (current.face + 1) as Face;
    } else {
      quantity = current.quantity + 1;
      // any face is fine once quantity is strictly higher
    }
  }
  quantity = Math.min(quantity, totalDice);
  // Edge case: if clamping by totalDice broke the invariant, force it.
  if (quantity === current.quantity && face <= current.face) {
    if (current.face < 6) face = (current.face + 1) as Face;
  }
  return { quantity, face };
}

/* =========================================================================
 * Counting + resolution
 * ========================================================================= */

export interface CountBreakdown {
  matchingFace: Face;
  matching: number;
  wild: number;
  total: number;
  needed: number;
  isValid: boolean;
}

export function countBidBreakdown(
  state: GameState,
  bid: Bid,
): CountBreakdown {
  const all: Face[] = [];
  for (const p of getActivePlayers(state)) {
    for (const d of p.dice) all.push(d);
  }
  const matching = all.filter((d) => d === bid.face).length;
  const wild = bid.face === 1 ? 0 : all.filter((d) => d === 1).length;
  const total = matching + wild;
  return {
    matchingFace: bid.face,
    matching,
    wild,
    total,
    needed: bid.quantity,
    isValid: total >= bid.quantity,
  };
}

export function resolveChallenge(
  state: GameState,
  challengerId: PlayerId,
): RevealResult {
  if (!state.currentBid) {
    throw new Error('Cannot resolve challenge: no current bid.');
  }
  const breakdown = countBidBreakdown(state, state.currentBid);
  const bidderId = state.currentBid.playerId;
  const loserId = breakdown.isValid ? challengerId : bidderId;
  return {
    bid: { quantity: state.currentBid.quantity, face: state.currentBid.face },
    bidderId,
    challengerId,
    matchingFace: breakdown.matchingFace,
    matching: breakdown.matching,
    wild: breakdown.wild,
    total: breakdown.total,
    needed: breakdown.needed,
    isValid: breakdown.isValid,
    loserId,
  };
}

export function applyRoundLoss(
  state: GameState,
  loserId: PlayerId,
): GameState {
  const loser = state.players[loserId];
  const newDiceCount = Math.max(0, loser.diceCount - 1);
  const isOut = newDiceCount === 0;
  const updatedLoser: Player = {
    ...loser,
    diceCount: newDiceCount,
    dice: loser.dice.slice(0, newDiceCount),
    isOut,
  };
  return {
    ...state,
    players: { ...state.players, [loserId]: updatedLoser },
  };
}

export function checkWinner(state: GameState): PlayerId | null {
  const active = getActivePlayers(state);
  if (active.length === 1) return active[0].id;
  return null;
}

/* =========================================================================
 * Log helpers
 * ========================================================================= */

let _logCounter = 0;

export function makeLogEntry(
  round: number,
  kind: LogKind,
  text: string,
): LogEntry {
  _logCounter += 1;
  return { id: _logCounter, round, kind, text };
}

export function pushLog(
  state: GameState,
  kind: LogKind,
  text: string,
): GameState {
  return {
    ...state,
    log: [...state.log, makeLogEntry(state.roundNumber, kind, text)],
  };
}

export function pushLogs(
  state: GameState,
  entries: ReadonlyArray<{ kind: LogKind; text: string }>,
): GameState {
  let next = state;
  for (const e of entries) next = pushLog(next, e.kind, e.text);
  return next;
}

/* =========================================================================
 * Round bootstrapping
 * ========================================================================= */

/**
 * Roll fresh dice for every active player and reset round-specific state.
 * Does NOT change `phase`, `currentPlayerId`, or `roundNumber`.
 */
export function rollAllActive(state: GameState): GameState {
  const players = { ...state.players };
  for (const id of state.seatOrder) {
    const p = players[id];
    if (p.isOut) {
      players[id] = { ...p, dice: [] };
    } else {
      players[id] = { ...p, dice: rollDice(p.diceCount) };
    }
  }
  return {
    ...state,
    players,
    currentBid: null,
    lastBidByPlayer: {},
    challengerId: null,
    revealResult: null,
    revealPhase: 0,
    lossApplied: false,
    draftBid: null,
  };
}

/**
 * Place a bid on behalf of a player and update `lastBidByPlayer`.
 */
export function placeBid(
  state: GameState,
  playerId: PlayerId,
  bid: Bid,
): GameState {
  return {
    ...state,
    currentBid: { ...bid, playerId },
    lastBidByPlayer: { ...state.lastBidByPlayer, [playerId]: bid },
  };
}

/* =========================================================================
 * Re-export for convenience (so other modules don't have to re-import)
 * ========================================================================= */

export type { BidEntry };
