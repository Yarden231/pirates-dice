import { aiTurn } from './ai';
import {
  applyDiceDelta,
  canPlaceBid,
  checkWinner,
  formatBid,
  getActivePlayers,
  getNextActivePlayerId,
  placeBid,
  pushLog,
  resolveChallenge,
  resolveCheckChallenge,
  resolveExact,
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
    exactCallerId: null,
    pendingCheck: null,
    checkUsedThisRound: false,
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
  | { type: 'continue_after_exact' } // from 'exact_announced' → reveal
  | { type: 'continue_after_check' } // from 'check_announced' → next turn
  | { type: 'user_call_liar' }
  | { type: 'user_call_exact' }
  | { type: 'user_call_check' }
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
 *   - the bid is placed and phase = 'bidding', currentPlayerId set to the AI;
 *   - the AI calls Liar: phase = 'challenge_announced', challengerId set;
 *   - the AI calls Exact: phase = 'exact_announced', exactCallerId set; or
 *   - the AI calls Check: phase = 'check_announced', pendingCheck set.
 *
 * A Liar called while `pendingCheck` is non-null still uses
 * `'challenge_announced'`; the reveal step routes it through the Check
 * eligibility resolver based on the pending check's presence.
 */
function applyAiDecision(
  state: GameState,
  aiId: PlayerId,
): GameState {
  const ai = state.players[aiId];
  const next: GameState = { ...state, currentPlayerId: aiId };
  const decision = aiTurn(ai, next);

  if (decision.action === 'liar' && (state.currentBid || state.pendingCheck)) {
    const challengerName = ai.name;
    if (state.pendingCheck) {
      const checkerName = state.players[state.pendingCheck.checkerId].name;
      return pushLog(
        { ...next, phase: 'challenge_announced', challengerId: aiId },
        'liar',
        `${challengerName} calls Liar on ${checkerName}'s Check.`,
      );
    }
    const previousBidderName =
      state.players[state.currentBid!.playerId].name;
    return pushLog(
      { ...next, phase: 'challenge_announced', challengerId: aiId },
      'liar',
      `${challengerName} calls Liar on ${previousBidderName}.`,
    );
  }

  if (decision.action === 'exact' && state.currentBid) {
    return pushLog(
      { ...next, phase: 'exact_announced', exactCallerId: aiId },
      'exact',
      `${ai.name} calls Exact on ${formatBid(state.currentBid)}.`,
    );
  }

  if (decision.action === 'check') {
    // A Check freezes the AI's hand for the eligibility reveal and marks
    // the round so nobody else can Check this round.
    return pushLog(
      {
        ...next,
        phase: 'check_announced',
        pendingCheck: { checkerId: aiId, frozenDice: ai.dice.slice() },
        checkUsedThisRound: true,
      },
      'check',
      `${ai.name} calls Check.`,
    );
  }

  if (decision.action === 'raise' && decision.bid) {
    // Any pending check is implicitly accepted the moment somebody raises.
    const bidded = placeBid(next, aiId, decision.bid);
    return pushLog(
      { ...bidded, phase: 'bidding', pendingCheck: null },
      'bid',
      `${ai.name} bids ${formatBid(decision.bid)}.`,
    );
  }

  // Defensive fallback: if AI somehow returned no actionable decision
  // (e.g. no current bid for liar/exact), keep them on turn so the loop
  // can recover via auto-advance.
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
    exactCallerId: null,
    pendingCheck: null,
    checkUsedThisRound: false,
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

      // A Liar that lands while a Check is pending challenges the Check's
      // *eligibility*, not the bid. Route through the Check resolver and
      // log the eligibility verdict.
      if (state.pendingCheck) {
        const result = resolveCheckChallenge(state, state.challengerId);
        const checker = state.players[result.checkerId];
        const verdictText = result.isEligible
          ? result.eligibleReason === 'all_different'
            ? `${checker.name}'s hand was all-different — Check stands.`
            : `${checker.name}'s hand was 2+3 — Check stands.`
          : `${checker.name}'s hand was not eligible — Check fails.`;
        return pushLog(
          {
            ...state,
            phase: 'reveal',
            revealResult: result,
            revealPhase: 0,
            lossApplied: false,
          },
          'reveal',
          verdictText,
        );
      }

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

    case 'continue_after_exact': {
      if (state.phase !== 'exact_announced') return state;
      if (!state.exactCallerId) return state;
      if (!state.currentBid) return state;
      const result = resolveExact(state, state.exactCallerId);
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

    case 'continue_after_check': {
      // After the brief "X called Check" announcement, hand the turn off to
      // the next active player. The pending check stays live so a Liar from
      // them resolves as a Check-eligibility challenge.
      if (state.phase !== 'check_announced') return state;
      if (!state.currentPlayerId) return state;
      return advanceTurn(state, state.currentPlayerId);
    }

    /* ---------- User decisions ---------- */

    case 'user_call_liar': {
      if (state.phase !== 'user_decision') return state;

      // Liar against a pending Check → eligibility challenge.
      if (state.pendingCheck) {
        const result = resolveCheckChallenge(state, 'you');
        const checker = state.players[result.checkerId];
        const verdictText = result.isEligible
          ? result.eligibleReason === 'all_different'
            ? `${checker.name}'s hand was all-different — Check stands.`
            : `${checker.name}'s hand was 2+3 — Check stands.`
          : `${checker.name}'s hand was not eligible — Check fails.`;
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
            `You call Liar on ${checker.name}'s Check.`,
          ),
          'reveal',
          verdictText,
        );
      }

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

    case 'user_call_exact': {
      if (state.phase !== 'user_decision') return state;
      if (!state.currentBid) return state;
      return pushLog(
        { ...state, phase: 'exact_announced', exactCallerId: 'you' },
        'exact',
        `You call Exact on ${formatBid(state.currentBid)}.`,
      );
    }

    case 'user_call_check': {
      if (state.phase !== 'user_decision') return state;
      const you = state.players.you;
      // Re-validate that a Check declaration is currently legal. We do
      // NOT require the hand to be eligible — the player is allowed to
      // bluff a Check; eligibility is only put on trial if another
      // pirate calls Liar on it.
      if (state.checkUsedThisRound) return state;
      if (state.pendingCheck) return state;
      if (you.diceCount !== 5) return state;
      if (!state.currentBid) return state;
      return pushLog(
        {
          ...state,
          phase: 'check_announced',
          pendingCheck: { checkerId: 'you', frozenDice: you.dice.slice() },
          checkUsedThisRound: true,
        },
        'check',
        `You call Check.`,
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
      // Raising implicitly accepts any pending Check.
      return pushLog(
        {
          ...placed,
          phase: 'user_bid_placed',
          draftBid: null,
          pendingCheck: null,
        },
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
      // Announce the verdict but defer the actual die change until the user
      // advances to the next round (so the affected dice stay visible on
      // the reveal screen).
      if (state.phase !== 'reveal') return state;
      if (state.lossApplied) return state;
      const result = state.revealResult;
      if (!result) return state;

      if (result.kind === 'liar') {
        const loser = state.players[result.loserId];
        const verdict = result.isValid ? 'valid' : 'false';
        return pushLog(
          { ...state, lossApplied: true },
          'result',
          `Bid was ${verdict}. ${loser.name} loses 1 die.`,
        );
      }

      if (result.kind === 'exact') {
        const caller = state.players[result.callerId];
        if (result.delta === 1) {
          return pushLog(
            { ...state, lossApplied: true },
            'result',
            `${caller.name} called it exactly — gains 1 die back.`,
          );
        }
        if (result.delta === 0) {
          return pushLog(
            { ...state, lossApplied: true },
            'result',
            `${caller.name} called it exactly — already at 5 dice (no change).`,
          );
        }
        return pushLog(
          { ...state, lossApplied: true },
          'result',
          `${caller.name}'s Exact call missed — loses 1 die.`,
        );
      }

      // result.kind === 'check_liar'
      const checker = state.players[result.checkerId];
      const challenger = state.players[result.challengerId];
      const loser = state.players[result.loserId];
      const reason = result.isEligible
        ? `${checker.name}'s Check was eligible — ${challenger.name} loses 1 die.`
        : `${checker.name}'s Check was illegal — ${loser.name} loses 1 die.`;
      return pushLog(
        { ...state, lossApplied: true },
        'result',
        reason,
      );
    }

    /* ---------- Round transitions ---------- */

    case 'next_round': {
      if (state.phase !== 'reveal') return state;
      if (!state.lossApplied) return state;
      if (state.winnerId) return state;
      const result = state.revealResult;
      if (!result) return state;

      // Apply the deferred dice change now. Each reveal kind has its own
      // resolution semantics:
      //   liar      → loser drops 1 die, loser starts next round
      //   exact win → caller gains 1 die (or stays at 5), bidder starts next
      //   exact miss→ caller drops 1 die, caller starts next round
      //   check_liar→ loser drops 1 die, loser starts next round
      let next = state;
      let starterId: PlayerId | null = null;
      let losingPlayerId: PlayerId | null = null;

      if (result.kind === 'liar') {
        next = applyDiceDelta(next, result.loserId, -1);
        losingPlayerId = result.loserId;
        starterId = result.loserId;
      } else if (result.kind === 'check_liar') {
        next = applyDiceDelta(next, result.loserId, -1);
        losingPlayerId = result.loserId;
        starterId = result.loserId;
      } else {
        // exact
        if (result.delta !== 0) {
          next = applyDiceDelta(next, result.callerId, result.delta);
        }
        if (result.delta === -1) {
          losingPlayerId = result.callerId;
          starterId = result.callerId;
        } else {
          // Successful Exact / Bull — bidder leads off the next round so
          // the player whose claim was challenged opens the new bidding.
          starterId = result.bidderId;
        }
      }

      if (losingPlayerId) {
        const updatedLoser = next.players[losingPlayerId];
        if (updatedLoser.isOut) {
          next = pushLog(
            next,
            'eliminated',
            `${updatedLoser.name} has no dice left and is out of the game.`,
          );
        }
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

      // If the planned starter was eliminated, slide to the next active
      // player clockwise so the round isn't stranded.
      let resolvedStarter: PlayerId | null = starterId;
      if (resolvedStarter && next.players[resolvedStarter].isOut) {
        resolvedStarter = getNextActivePlayerId(resolvedStarter, next);
      }
      if (!resolvedStarter) return next;
      return startNextRound(next, resolvedStarter);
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
