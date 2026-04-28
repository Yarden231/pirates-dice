import { aiTurn } from './ai';
import {
  applyRoundLoss,
  canPlaceBid,
  checkWinner,
  formatBid,
  getActivePlayers,
  getNextActivePlayerId,
  placeBid,
  pushLog,
  resolveChallenge,
  rollAllActive,
  totalDiceInPlay,
} from './helpers';
import type {
  Bid,
  GameState,
  Player,
  PlayerId,
  RevealPhase,
} from './types';

/* =========================================================================
 * Initial state
 * ========================================================================= */

const STARTING_DICE = 5;

function makePlayer(
  id: PlayerId,
  partial: Omit<Player, 'id' | 'diceCount' | 'dice' | 'isOut'>,
): Player {
  return {
    id,
    diceCount: STARTING_DICE,
    dice: [],
    isOut: false,
    ...partial,
  };
}

export function makeInitialState(): GameState {
  // Compass seating: the user sits at the bottom (south), with AIs at
  // north / east / west around them. Clockwise turn order N → E → S → W
  // makes the play direction visually obvious on the table.
  const players: Record<PlayerId, Player> = {
    reyes: makePlayer('reyes', {
      name: 'Cap’n Reyes',
      isUser: false,
      personality: 'balanced',
      slot: 'n',
    }),
    mira: makePlayer('mira', {
      name: 'One-Eye Mira',
      isUser: false,
      personality: 'aggressive',
      slot: 'e',
    }),
    bones: makePlayer('bones', {
      name: 'Bones',
      isUser: false,
      personality: 'cautious',
      slot: 'w',
    }),
    you: makePlayer('you', {
      name: 'You',
      isUser: true,
      slot: 's',
    }),
  };

  // Clockwise around the table: N → E → S → W → N.
  const seatOrder: PlayerId[] = ['reyes', 'mira', 'you', 'bones'];

  const totalDice = Object.values(players).reduce(
    (sum, p) => sum + p.diceCount,
    0,
  );

  const initialState: GameState = {
    phase: 'round_start',
    roundNumber: 1,
    players,
    seatOrder,
    // Round 1 starts with Cap'n Reyes — gives the user a low-pressure
    // example bid before they have to open themselves.
    currentPlayerId: 'reyes',
    currentBid: null,
    lastBidByPlayer: {},
    challengerId: null,
    revealResult: null,
    log: [],
    draftBid: null,
    revealPhase: 0,
    lossApplied: false,
    winnerId: null,
  };

  // Seed log with the opening line.
  return pushLog(
    initialState,
    'round',
    `Round 1 begins. ${totalDice} dice in play.`,
  );
}

/* =========================================================================
 * Actions
 * ========================================================================= */

export type Action =
  | { type: 'roll' }
  | { type: 'continue_after_roll' }
  | { type: 'continue_bid' } // user clicks Continue while in 'bidding'
  | { type: 'continue_after_user_bid' } // continue from 'user_bid_placed'
  | { type: 'continue_after_challenge' } // from 'challenge_announced' → reveal
  | { type: 'user_call_liar' }
  | { type: 'user_start_raise' }
  | { type: 'user_update_draft'; draft: Bid }
  | { type: 'user_confirm_raise' }
  | { type: 'user_cancel_raise' }
  | { type: 'set_reveal_phase'; phase: RevealPhase }
  | { type: 'apply_loss' }
  | { type: 'next_round' }
  | { type: 'play_again' };

/* =========================================================================
 * Inner helpers
 * ========================================================================= */

/**
 * Apply an AI's decision to the state. Returns a new state where either:
 *   - the bid is placed and phase = 'bidding', currentPlayerId set to the AI; or
 *   - the AI calls Liar: phase = 'challenge_announced', challengerId set.
 */
function applyAiDecision(
  state: GameState,
  aiId: PlayerId,
): GameState {
  const ai = state.players[aiId];
  const next: GameState = { ...state, currentPlayerId: aiId };
  const decision = aiTurn(ai, next);

  if (decision.action === 'liar' && state.currentBid) {
    const challengerName = ai.name;
    const previousBidderName =
      state.players[state.currentBid.playerId].name;
    return pushLog(
      { ...next, phase: 'challenge_announced', challengerId: aiId },
      'liar',
      `${challengerName} calls Liar on ${previousBidderName}.`,
    );
  }

  if (decision.bid) {
    const bidded = placeBid(next, aiId, decision.bid);
    return pushLog(
      { ...bidded, phase: 'bidding' },
      'bid',
      `${ai.name} bids ${formatBid(decision.bid)}.`,
    );
  }

  // Defensive fallback: if AI somehow returned no bid and no liar (e.g. no
  // current bid), force an opening bid.
  return next;
}

/**
 * Advance the turn from the current player to the next active player.
 * If the next player is the user, transition to 'user_decision'.
 * If the next player is an AI, immediately apply their decision so the user
 * can see "Continue → AI bid" as a single click.
 */
function advanceTurn(
  state: GameState,
  fromPlayerId: PlayerId,
): GameState {
  const nextId = getNextActivePlayerId(fromPlayerId, state);
  if (!nextId) return state;

  const next = state.players[nextId];
  if (next.isUser) {
    return { ...state, currentPlayerId: nextId, phase: 'user_decision' };
  }
  return applyAiDecision(state, nextId);
}

/**
 * Start a fresh round. The starter is the loser of the previous round
 * (or the seeded starter for round 1).
 */
function startNextRound(
  state: GameState,
  starterId: PlayerId,
): GameState {
  let next: GameState = {
    ...state,
    roundNumber: state.roundNumber + 1,
    phase: 'round_start',
    currentPlayerId: starterId,
    currentBid: null,
    lastBidByPlayer: {},
    challengerId: null,
    revealResult: null,
    revealPhase: 0,
    lossApplied: false,
    draftBid: null,
  };
  const totalDice = totalDiceInPlay(next);
  next = pushLog(
    next,
    'round',
    `Round ${next.roundNumber} begins. ${totalDice} dice in play.`,
  );
  return next;
}

/* =========================================================================
 * Reducer
 * ========================================================================= */

export function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    /* ---------- Round start ---------- */

    case 'roll': {
      // Only valid at 'round_start'.
      if (state.phase !== 'round_start') return state;
      const rolled = rollAllActive(state);
      return pushLog(
        { ...rolled, phase: 'rolled' },
        'round',
        `Cups rolled in secret.`,
      );
    }

    case 'continue_after_roll': {
      if (state.phase !== 'rolled') return state;
      if (!state.currentPlayerId) return state;
      const starter = state.players[state.currentPlayerId];
      if (starter.isUser) {
        return { ...state, phase: 'user_decision' };
      }
      // First active is an AI: they make the opening bid immediately.
      return applyAiDecision(state, starter.id);
    }

    /* ---------- Bidding (advance via Continue) ---------- */

    case 'continue_bid': {
      if (state.phase !== 'bidding') return state;
      if (!state.currentPlayerId) return state;
      return advanceTurn(state, state.currentPlayerId);
    }

    case 'continue_after_challenge': {
      if (state.phase !== 'challenge_announced') return state;
      if (!state.challengerId) return state;
      const result = resolveChallenge(state, state.challengerId);
      return pushLog(
        {
          ...state,
          phase: 'reveal',
          revealResult: result,
          revealPhase: 0,
          lossApplied: false,
        },
        'reveal',
        `Reveal: ${result.matching} actual ${result.matchingFace}s + ${result.wild} wild 1s = ${result.total}.`,
      );
    }

    /* ---------- User decisions ---------- */

    case 'user_call_liar': {
      if (state.phase !== 'user_decision') return state;
      if (!state.currentBid) return state; // safety
      const result = resolveChallenge(state, 'you');
      const previousBidderName =
        state.players[state.currentBid.playerId].name;
      return pushLog(
        pushLog(
          {
            ...state,
            phase: 'reveal',
            challengerId: 'you',
            revealResult: result,
            revealPhase: 0,
            lossApplied: false,
          },
          'liar',
          `You call Liar on ${previousBidderName}.`,
        ),
        'reveal',
        `Reveal: ${result.matching} actual ${result.matchingFace}s + ${result.wild} wild 1s = ${result.total}.`,
      );
    }

    case 'user_start_raise': {
      if (state.phase !== 'user_decision') return state;
      // Default raise: same face, +1 quantity (or open with quantity 2 face 3).
      const totalDice = totalDiceInPlay(state);
      const current = state.currentBid;
      const draft: Bid = current
        ? {
            quantity: Math.min(totalDice, current.quantity + 1),
            face: current.face === 1 ? 2 : current.face,
          }
        : { quantity: 2, face: 3 };
      return { ...state, phase: 'user_raising', draftBid: draft };
    }

    case 'user_update_draft': {
      if (state.phase !== 'user_raising') return state;
      return { ...state, draftBid: action.draft };
    }

    case 'user_cancel_raise': {
      if (state.phase !== 'user_raising') return state;
      return { ...state, phase: 'user_decision', draftBid: null };
    }

    case 'user_confirm_raise': {
      if (state.phase !== 'user_raising') return state;
      const draft = state.draftBid;
      if (!draft) return state;
      const totalDice = totalDiceInPlay(state);
      const validation = canPlaceBid(state.currentBid, draft, totalDice);
      if (!validation.valid) return state;
      const placed = placeBid(state, 'you', draft);
      return pushLog(
        { ...placed, phase: 'user_bid_placed', draftBid: null },
        'bid',
        `You bid ${formatBid(draft)}.`,
      );
    }

    case 'continue_after_user_bid': {
      if (state.phase !== 'user_bid_placed') return state;
      // Hand the turn off to the next active player (an AI in practice).
      return advanceTurn(state, 'you');
    }

    /* ---------- Reveal animation ---------- */

    case 'set_reveal_phase':
      return { ...state, revealPhase: action.phase };

    case 'apply_loss': {
      // Announce the verdict but defer the actual die removal until the
      // user advances to the next round (so the loser's dice stay visible
      // on the reveal screen).
      if (state.phase !== 'reveal') return state;
      if (state.lossApplied) return state;
      const result = state.revealResult;
      if (!result) return state;
      const loser = state.players[result.loserId];
      const verdict = result.isValid ? 'valid' : 'false';
      return pushLog(
        { ...state, lossApplied: true },
        'result',
        `Bid was ${verdict}. ${loser.name} loses 1 die.`,
      );
    }

    /* ---------- Round transitions ---------- */

    case 'next_round': {
      if (state.phase !== 'reveal') return state;
      if (!state.lossApplied) return state;
      if (state.winnerId) return state;
      const result = state.revealResult;
      if (!result) return state;

      // Apply the deferred dice loss now, then either end the game or
      // start the next round.
      let next = applyRoundLoss(state, result.loserId);
      const updatedLoser = next.players[result.loserId];
      if (updatedLoser.isOut) {
        next = pushLog(
          next,
          'eliminated',
          `${updatedLoser.name} has no dice left and is out of the game.`,
        );
      }

      const winnerId = checkWinner(next);
      if (winnerId) {
        next = { ...next, winnerId, phase: 'game_over' };
        return pushLog(
          next,
          'game',
          `${next.players[winnerId].name} wins the game!`,
        );
      }

      // Loser starts the next round; if the loser was eliminated, hand off
      // to the next active player after them in seat order.
      const starter = updatedLoser.isOut
        ? getNextActivePlayerId(result.loserId, next)
        : result.loserId;
      if (!starter) return next;
      return startNextRound(next, starter);
    }

    case 'play_again': {
      // Full reset.
      const fresh = makeInitialState();
      return fresh;
    }

    default:
      return state;
  }
}

/* =========================================================================
 * Selectors (small helpers used by the view layer)
 * ========================================================================= */

export function selectActivePlayers(state: GameState): Player[] {
  return getActivePlayers(state);
}

export function selectTotalDiceInPlay(state: GameState): number {
  return totalDiceInPlay(state);
}
