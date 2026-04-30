import type {
  Bid,
  BidEntry,
  CheckLiarRevealResult,
  ExactRevealResult,
  Face,
  GameState,
  LiarRevealResult,
  LogEntry,
  LogKind,
  Player,
  PlayerId,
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
): LiarRevealResult {
  if (!state.currentBid) {
    throw new Error('Cannot resolve challenge: no current bid.');
  }
  const breakdown = countBidBreakdown(state, state.currentBid);
  const bidderId = state.currentBid.playerId;
  const loserId = breakdown.isValid ? challengerId : bidderId;
  return {
    kind: 'liar',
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

/**
 * Resolve an Exact / Bull call against the standing bid.
 *
 * Outcome rules (rule book):
 *   - `total === needed` and caller has < 5 dice → caller gains 1 die.
 *   - `total === needed` and caller already has 5 dice → no change (cap).
 *   - Off by any amount → caller loses 1 die.
 */
export function resolveExact(
  state: GameState,
  callerId: PlayerId,
): ExactRevealResult {
  if (!state.currentBid) {
    throw new Error('Cannot resolve exact: no current bid.');
  }
  const breakdown = countBidBreakdown(state, state.currentBid);
  const bidderId = state.currentBid.playerId;
  const caller = state.players[callerId];
  const isExact = breakdown.total === breakdown.needed;

  let delta: -1 | 0 | 1;
  let loserId: PlayerId | null;
  if (!isExact) {
    delta = -1;
    loserId = callerId;
  } else if (caller.diceCount < 5) {
    delta = 1;
    loserId = null;
  } else {
    delta = 0;
    loserId = null;
  }

  return {
    kind: 'exact',
    bid: { quantity: state.currentBid.quantity, face: state.currentBid.face },
    bidderId,
    callerId,
    matchingFace: breakdown.matchingFace,
    matching: breakdown.matching,
    wild: breakdown.wild,
    total: breakdown.total,
    needed: breakdown.needed,
    isExact,
    callerDiceBefore: caller.diceCount,
    delta,
    loserId,
  };
}

/* =========================================================================
 * Check eligibility + Check-Liar resolution
 * ========================================================================= */

/**
 * Test whether a 5-die hand qualifies for a Check declaration.
 *
 *   - All five faces different (a "straight").
 *   - Exactly two of one face plus three of another (a "full house").
 *
 * Anything else (including hands with fewer than 5 dice) is ineligible.
 */
export function isCheckEligibleHand(dice: Face[]): {
  ok: boolean;
  reason: 'all_different' | 'two_plus_three' | null;
} {
  if (dice.length !== 5) return { ok: false, reason: null };

  const counts = new Map<Face, number>();
  for (const d of dice) {
    counts.set(d, (counts.get(d) ?? 0) + 1);
  }

  if (counts.size === 5) {
    return { ok: true, reason: 'all_different' };
  }
  if (counts.size === 2) {
    const values = [...counts.values()].sort((a, b) => a - b);
    if (values[0] === 2 && values[1] === 3) {
      return { ok: true, reason: 'two_plus_three' };
    }
  }
  return { ok: false, reason: null };
}

/**
 * Whether a given player is allowed to *declare* Check on their current turn.
 * Encodes the gating conditions visible from outside the cup: once per
 * round, only with all 5 dice, only after a bid is on the table, and
 * only when no other Check is already pending.
 *
 * Note: this intentionally does NOT require the hand to be actually
 * eligible (all-different or 2+3). A player may bluff a Check — the
 * eligibility is only put on trial if another pirate calls Liar on it,
 * which routes through `resolveCheckChallenge`.
 */
export function canCheck(player: Player, state: GameState): boolean {
  if (player.isOut) return false;
  if (state.checkUsedThisRound) return false;
  if (player.diceCount !== 5) return false;
  if (!state.currentBid) return false;
  if (state.pendingCheck) return false;
  return true;
}

/**
 * Resolve a Liar challenge that lands while a Check is pending. The bid is
 * untouched — what's on trial is whether the checker's hand was actually
 * eligible for the Check declaration.
 */
export function resolveCheckChallenge(
  state: GameState,
  challengerId: PlayerId,
): CheckLiarRevealResult {
  if (!state.pendingCheck) {
    throw new Error('Cannot resolve check challenge: no pending check.');
  }
  const { checkerId, frozenDice } = state.pendingCheck;
  const eligibility = isCheckEligibleHand(frozenDice);
  const loserId = eligibility.ok ? challengerId : checkerId;
  return {
    kind: 'check_liar',
    checkerId,
    challengerId,
    checkerDice: frozenDice,
    eligibleReason: eligibility.reason,
    isEligible: eligibility.ok,
    loserId,
  };
}

/**
 * Generalised dice-count change. `delta` of -1 (loss), 0 (no-op), or +1
 * (Exact win). Counts are clamped to [0, 5] and `isOut` is set when a
 * player drops to zero. Any partial dice array is right-sized so the
 * round's roll never shows more pips than the player owns.
 */
export function applyDiceDelta(
  state: GameState,
  playerId: PlayerId,
  delta: number,
): GameState {
  const target = state.players[playerId];
  const nextCount = Math.max(0, Math.min(5, target.diceCount + delta));
  const dice =
    nextCount <= target.dice.length
      ? target.dice.slice(0, nextCount)
      : target.dice;
  const isOut = nextCount === 0;
  const updated: Player = {
    ...target,
    diceCount: nextCount,
    dice,
    isOut,
  };
  return {
    ...state,
    players: { ...state.players, [playerId]: updated },
  };
}

/** Back-compat shim — a Liar / Exact-miss outcome is just a -1 delta. */
export function applyRoundLoss(
  state: GameState,
  loserId: PlayerId,
): GameState {
  return applyDiceDelta(state, loserId, -1);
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
