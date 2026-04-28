/**
 * Types for the multi-round Pirate's Dice demo game loop.
 *
 * The demo is frontend-only and stays inside a single landing-page section,
 * so the model is intentionally compact: a few players, a few phases, an
 * append-only log, and a state machine driven by `useReducer`.
 */

export type Face = 1 | 2 | 3 | 4 | 5 | 6;

export const FACES: readonly Face[] = [1, 2, 3, 4, 5, 6] as const;

/**
 * Faces a player can actually choose for a bid. We exclude 1 from this list
 * because 1s are wildcards in this variant — letting the user bid "Three 1s"
 * is correct rules-wise but confusing for first-time players, so we hide it.
 */
export const RAISE_FACES: readonly Face[] = [2, 3, 4, 5, 6] as const;

export type PlayerId = 'reyes' | 'mira' | 'bones' | 'you';

export type Personality = 'cautious' | 'balanced' | 'aggressive';

/**
 * Visual position on the table. Compass directions are used so the clockwise
 * turn order (N → E → S → W → N) is immediately readable on the table.
 */
export type Slot = 'n' | 'e' | 's' | 'w';

export interface Player {
  id: PlayerId;
  name: string;
  isUser: boolean;
  /** AI personality. `undefined` for the user. */
  personality?: Personality;
  diceCount: number;
  /** Current roll, length === diceCount when rolled, otherwise empty. */
  dice: Face[];
  isOut: boolean;
  /** Visual position on the table. */
  slot: Slot;
}

export interface Bid {
  quantity: number;
  face: Face;
}

/** A bid plus the player who placed it, used for the live-on-table bid. */
export interface BidEntry extends Bid {
  playerId: PlayerId;
}

export interface RevealResult {
  bid: Bid;
  bidderId: PlayerId;
  challengerId: PlayerId;
  matchingFace: Face;
  matching: number;
  wild: number;
  total: number;
  needed: number;
  isValid: boolean;
  loserId: PlayerId;
}

export type Phase =
  /** Banner: "Round N · X dice in play". User clicks Roll Your Dice. */
  | 'round_start'
  /** Cups have been rolled; user sees their own dice. Click to start bidding. */
  | 'rolled'
  /** An AI just placed a bid. Show their bubble + Continue. */
  | 'bidding'
  /** An AI just called Liar. Show Liar bubble + Continue → reveal. */
  | 'challenge_announced'
  /** It's the user's turn — Call Liar / Raise / Make Opening Bid. */
  | 'user_decision'
  /** User is picking quantity + face. */
  | 'user_raising'
  /** User just placed a bid. Show their bubble + Continue. */
  | 'user_bid_placed'
  /** Cups lifted; staggered count animation runs (revealPhase 0..4). */
  | 'reveal'
  /** Last challenge resolved; only one active player remains. */
  | 'game_over';

export type RevealPhase = 0 | 1 | 2 | 3 | 4;

export type LogKind =
  | 'round'
  | 'bid'
  | 'liar'
  | 'reveal'
  | 'result'
  | 'eliminated'
  | 'game';

export interface LogEntry {
  id: number;
  round: number;
  kind: LogKind;
  text: string;
}

export interface GameState {
  phase: Phase;
  roundNumber: number;
  players: Record<PlayerId, Player>;
  /** Constant clockwise seat order around the table. */
  seatOrder: PlayerId[];
  /** Whose turn it is right now (during bidding/decisions). */
  currentPlayerId: PlayerId | null;
  /** The current live bid on the table. */
  currentBid: BidEntry | null;
  /** Last bid each player has placed in the current round (for badges). */
  lastBidByPlayer: Partial<Record<PlayerId, Bid>>;
  /** Player who called Liar this round (set when entering reveal). */
  challengerId: PlayerId | null;
  revealResult: RevealResult | null;
  /** Append-only log, oldest first. */
  log: LogEntry[];
  /** Pending user raise during 'user_raising'. */
  draftBid: Bid | null;
  /** Reveal animation progress (driven by an external timer). */
  revealPhase: RevealPhase;
  /** Whether `applyRoundLoss` has already been applied for the current reveal. */
  lossApplied: boolean;
  /** Set once the game is decided. */
  winnerId: PlayerId | null;
}
