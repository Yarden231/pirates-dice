import {
  isHigherBid,
  totalDiceInPlay,
} from './helpers';
import type {
  Bid,
  Face,
  GameState,
  Personality,
  Player,
} from './types';

export interface AiDecision {
  /** Either raise to a new bid or call the previous bidder a liar. */
  action: 'raise' | 'liar';
  /** Present when `action === 'raise'`. */
  bid?: Bid;
}

/* =========================================================================
 * Heuristic helpers
 * ========================================================================= */

/**
 * Expected total of dice that count for a given face when 1s are wild:
 *   own matching + own wild + unknownDice * P(any unknown helps)
 *
 * P(unknown helps) = 2/6 when bid.face !== 1 (face X or 1) and 1/6 when
 * the bid is on 1s (only 1s help).
 */
function estimateExpectedTotal(
  player: Player,
  bid: Bid,
  state: GameState,
): { ownMatching: number; ownWild: number; expected: number } {
  const own = player.dice;
  const ownMatching = own.filter((d) => d === bid.face).length;
  const ownWild = bid.face === 1 ? 0 : own.filter((d) => d === 1).length;
  const totalDice = totalDiceInPlay(state);
  const unknown = Math.max(0, totalDice - own.length);
  const probability = bid.face === 1 ? 1 / 6 : 2 / 6;
  const expected = ownMatching + ownWild + unknown * probability;
  return { ownMatching, ownWild, expected };
}

/**
 * Among faces 2..6, return the one this player "likes" most — i.e. has the
 * largest count of (face X) + (1 wildcards). When `fromFace` is set, the
 * search is restricted to faces strictly above some threshold (used to find
 * a higher face in a same-quantity raise).
 */
function bestSupportedFace(player: Player, fromFace: Face = 2): Face {
  const ones = player.dice.filter((d) => d === 1).length;
  let best: Face = fromFace;
  let bestSupport = -1;
  for (let f = fromFace; f <= 6; f += 1) {
    const face = f as Face;
    const support = player.dice.filter((d) => d === face).length + ones;
    if (support > bestSupport) {
      best = face;
      bestSupport = support;
    }
  }
  return best;
}

/** Pure-random `Face` between 2..6 (used as a bluff source). */
function randomBluffFace(): Face {
  return ((Math.floor(Math.random() * 5) + 2) as Face);
}

/* =========================================================================
 * Decisions
 * ========================================================================= */

/**
 * Top-level entry point: decide what `player` does on their turn given the
 * current state. The function is deterministic with respect to `Math.random`
 * so we can keep behavior interesting without hand-scripting bids.
 */
export function aiTurn(player: Player, state: GameState): AiDecision {
  const personality = player.personality ?? 'balanced';
  const currentBid = state.currentBid;

  // No bid yet: must open the round.
  if (!currentBid) {
    return { action: 'raise', bid: aiOpeningBid(player, state, personality) };
  }

  const totalDice = totalDiceInPlay(state);
  // Edge case: no legal raise exists (max quantity AND max face). The only
  // legal action is to call Liar.
  if (currentBid.quantity >= totalDice && currentBid.face >= 6) {
    return { action: 'liar' };
  }

  const { expected } = estimateExpectedTotal(player, currentBid, state);
  const risk = currentBid.quantity - expected;

  // Personality-driven liar threshold.
  const threshold = {
    cautious: 1.0,
    balanced: 1.5,
    aggressive: 2.2,
  }[personality];

  // Add jitter so the AI doesn't behave identically every round.
  const jitter = (Math.random() - 0.5) * 0.6;

  if (risk > threshold + jitter) {
    return { action: 'liar' };
  }

  // Otherwise raise. Aggressive AIs occasionally bluff even on bad math.
  return {
    action: 'raise',
    bid: aiRaise(player, currentBid, state, personality),
  };
}

/* ------------------------------------------------------------------------- */

function aiOpeningBid(
  player: Player,
  state: GameState,
  personality: Personality,
): Bid {
  const bestFace = bestSupportedFace(player, 2);
  const ownSupport = player.dice.filter(
    (d) => d === bestFace || d === 1,
  ).length;
  const totalDice = totalDiceInPlay(state);
  const unknownDice = Math.max(0, totalDice - player.dice.length);
  const expected = ownSupport + unknownDice * (2 / 6);

  // Personality boldness: cautious opens slightly low, aggressive slightly high.
  const boldness = { cautious: -1, balanced: 0, aggressive: 1 }[personality];

  let quantity = Math.max(1, Math.round(expected) + boldness);
  // Aggressive bluffers occasionally open with a face they don't have much of.
  let face = bestFace;
  if (personality === 'aggressive' && Math.random() < 0.25) {
    face = randomBluffFace();
  }

  // Conservative cap: never open more than ~80% of total dice.
  const safeMax = Math.max(1, Math.floor(totalDice * 0.8));
  quantity = Math.min(quantity, safeMax);
  quantity = Math.max(quantity, 1);

  return { quantity, face };
}

/* ------------------------------------------------------------------------- */

function aiRaise(
  player: Player,
  current: Bid,
  state: GameState,
  personality: Personality,
): Bid {
  const totalDice = totalDiceInPlay(state);
  const r = Math.random();

  let proposedQuantity: number;
  let proposedFace: Face;

  if (personality === 'aggressive') {
    if (r < 0.3) {
      // Big jump: +2 quantity on the AI's strongest face.
      proposedQuantity = current.quantity + 2;
      proposedFace = bestSupportedFace(player, 2);
    } else if (r < 0.65 && current.face < 6) {
      // Same quantity, higher face — pick the most supported high face.
      proposedQuantity = current.quantity;
      proposedFace = bestSupportedFace(
        player,
        (current.face + 1) as Face,
      );
      if (proposedFace <= current.face) {
        proposedFace = (current.face + 1) as Face;
      }
    } else {
      // +1 quantity, best supported face.
      proposedQuantity = current.quantity + 1;
      proposedFace = bestSupportedFace(player, 2);
    }
  } else if (personality === 'cautious') {
    if (r < 0.55 && current.face < 6) {
      // Small face raise at same quantity.
      proposedQuantity = current.quantity;
      proposedFace = (current.face + 1) as Face;
    } else {
      // +1 quantity on the best supported face.
      proposedQuantity = current.quantity + 1;
      proposedFace = bestSupportedFace(player, 2);
    }
  } else {
    // balanced
    if (r < 0.4 && current.face < 6) {
      proposedQuantity = current.quantity;
      proposedFace = bestSupportedFace(
        player,
        (current.face + 1) as Face,
      );
      if (proposedFace <= current.face) {
        proposedFace = (current.face + 1) as Face;
      }
    } else if (r < 0.85) {
      proposedQuantity = current.quantity + 1;
      proposedFace = bestSupportedFace(player, 2);
    } else {
      proposedQuantity = current.quantity + 2;
      proposedFace = bestSupportedFace(player, 2);
    }
  }

  // Avoid bidding on 1s (we hide that option in the user's UI for clarity).
  if (proposedFace === 1) proposedFace = 2;

  // Cap quantity to dice in play.
  proposedQuantity = Math.min(proposedQuantity, totalDice);

  let candidate: Bid = { quantity: proposedQuantity, face: proposedFace };

  // Validate; if we somehow produced an equal-or-lower bid, force a minimal
  // valid raise (same quantity higher face, or +1 quantity with face 2).
  if (!isHigherBid(candidate, current)) {
    if (current.face < 6) {
      candidate = {
        quantity: current.quantity,
        face: (current.face + 1) as Face,
      };
    } else {
      candidate = {
        quantity: Math.min(totalDice, current.quantity + 1),
        face: 2,
      };
    }
  }

  return candidate;
}
