import {
  useEffect,
  useReducer,
  type ReactNode,
} from 'react';
import { SectionTitle } from '../ui/SectionTitle';
import { CupVisual } from '../ui/CupVisual';
import { BidPill } from '../ui/BidPill';
import {
  CompassIcon,
  CrossedSwordsIcon,
  DieIcon,
  ScrollIcon,
  ShipWheelIcon,
  SkullIcon,
} from '../icons/PirateIcons';
import {
  gameReducer,
  makeInitialState,
  selectActivePlayers,
  selectTotalDiceInPlay,
} from '../round-demo/reducer';
import {
  canPlaceBid,
  clampToValidRaise,
  formatBid,
  getNextActivePlayerId,
} from '../round-demo/helpers';
import {
  RAISE_FACES,
  type Bid,
  type Face,
  type GameState,
  type LogEntry,
  type Player,
  type PlayerId,
  type RevealPhase,
  type RevealResult,
  type Slot,
} from '../round-demo/types';

/* =========================================================================
 * In-card bet display  (lives inside each player's panel)
 * ========================================================================= */

/**
 * Per-player bet card status:
 *   - 'live'       → this player placed the bid currently on the table
 *   - 'historical' → this player has bid earlier this round but isn't the
 *                    current bidder
 *   - 'liar'       → this player called "Liar!" on the standing bid
 *   - 'none'       → no bet to show (round just started, eliminated, etc.)
 */
type BetStatus = 'none' | 'historical' | 'live' | 'liar';

interface PlayerBetCardProps {
  status: BetStatus;
  bid?: Bid;
  /** Compact mode keeps the panel readable when the card is narrow. */
  compact?: boolean;
}

function PlayerBetCard({ status, bid, compact = false }: PlayerBetCardProps) {
  if (status === 'liar') {
    return (
      <div
        className="relative inline-block max-w-full overflow-hidden rounded-xl border-2 border-burgundy-400 bg-linear-to-br from-burgundy-700/95 via-burgundy-700/85 to-burgundy-900/95 px-3 py-2.5 text-center shadow-[0_10px_28px_rgba(0,0,0,0.55),0_0_22px_-4px_rgba(181,54,54,0.7)] sm:py-3"
        style={{ textShadow: '0 1px 2px rgba(0,0,0,0.85)' }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-burgundy-300/40 animate-pulse"
        />
        <p className="relative font-heading text-[0.6rem] uppercase tracking-[0.22em] text-burgundy-200/90 sm:text-[0.65rem]">
          Calls
        </p>
        <div className="relative mt-1 flex items-center justify-center gap-2">
          <CrossedSwordsIcon className="h-5 w-5 text-gold-300 sm:h-6 sm:w-6" />
          <span className="font-display text-2xl leading-none text-parchment-50 sm:text-3xl md:text-4xl">
            Liar!
          </span>
          <CrossedSwordsIcon
            aria-hidden
            className="h-5 w-5 -scale-x-100 text-gold-300 sm:h-6 sm:w-6"
          />
        </div>
      </div>
    );
  }

  if (status === 'none' || !bid) {
    return (
      <div className="inline-block max-w-full rounded-xl border border-dashed border-parchment-300/25 bg-ocean-deep/30 px-3 py-3 text-center sm:py-3.5">
        <p className="font-heading text-[0.6rem] uppercase tracking-[0.22em] text-parchment-200/45 sm:text-[0.65rem]">
          Awaiting bid
        </p>
        <p className="mt-1 font-display text-base text-parchment-200/45 sm:text-lg">
          —
        </p>
      </div>
    );
  }

  const isLive = status === 'live';
  const dieSize = compact ? 28 : 36;

  return (
    <div
      className={[
        'relative inline-block max-w-full overflow-hidden rounded-xl px-2.5 py-2 sm:py-2.5',
        isLive
          ? 'border-2 border-gold-400 bg-linear-to-br from-gold-500/25 via-ocean-deep/85 to-ocean-deep/95 shadow-[0_10px_28px_rgba(0,0,0,0.55),0_0_22px_-4px_rgba(212,175,55,0.7)]'
          : 'border border-gold-500/30 bg-ocean-deep/55 shadow-md',
      ].join(' ')}
      style={{ textShadow: '0 1px 2px rgba(0,0,0,0.85)' }}
    >
      {isLive ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-gold-300/35 animate-pulse"
        />
      ) : null}

      <p
        className={[
          'relative flex items-center justify-center gap-1 font-heading text-[0.58rem] uppercase tracking-[0.22em] sm:text-[0.65rem]',
          isLive ? 'text-gold-300' : 'text-parchment-200/65',
        ].join(' ')}
      >
        {isLive ? (
          <>
            <span
              aria-hidden
              className="inline-block h-1.5 w-1.5 rounded-full bg-gold-400 animate-pulse"
            />
            On the table
          </>
        ) : (
          'Last bid'
        )}
      </p>

      <div
        className="relative mt-1 flex items-center justify-center gap-1.5 sm:gap-2"
        aria-label={formatBid(bid)}
      >
        <span
          className={[
            'font-display tabular-nums leading-none',
            compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl',
            isLive ? 'text-gold-300' : 'text-parchment-50',
          ].join(' ')}
        >
          {bid.quantity}
        </span>
        <span
          aria-hidden
          className="font-heading text-sm text-parchment-200/55 sm:text-base"
        >
          ×
        </span>
        <span
          className={[
            'inline-flex items-center justify-center rounded-md p-0.5 sm:p-1',
            isLive
              ? 'bg-parchment-50 ring-1 ring-gold-400/70 shadow-md'
              : 'bg-parchment-100/95',
          ].join(' ')}
        >
          <DieIcon value={bid.face} size={dieSize} />
        </span>
      </div>
      <span className="sr-only">{formatBid(bid)}</span>
    </div>
  );
}

/* =========================================================================
 * Highlighted die
 * ========================================================================= */

type DieHighlight = 'none' | 'matching' | 'wild' | 'muted';

interface HighlightedDieProps {
  value: Face;
  highlight: DieHighlight;
  size?: number;
  rotate?: number;
}

function HighlightedDie({
  value,
  highlight,
  size = 28,
  rotate = 0,
}: HighlightedDieProps) {
  const isMatching = highlight === 'matching';
  const isWild = highlight === 'wild';
  const isMuted = highlight === 'muted';
  // Plain dice (no reveal-time highlight, not a wild 1) still get a subtle
  // parchment-framed border + shadow so they read as "real" dice on the
  // dark wooden table, not just floating SVGs.
  const isPlain = !isMatching && !isWild && !isMuted;

  return (
    <span
      className={[
        'relative inline-flex items-center justify-center rounded-md p-0.5 transition-all duration-500',
        isMatching
          ? 'ring-2 ring-gold-400 bg-gold-500/20 shadow-[0_0_14px_rgba(212,175,55,0.7)]'
          : '',
        isWild
          ? 'ring-2 ring-sky-400 bg-sky-500/15 shadow-[0_0_14px_rgba(56,189,248,0.7)]'
          : '',
        isPlain
          ? 'bg-parchment-50/95 ring-1 ring-gold-500/45 shadow-[0_3px_8px_rgba(0,0,0,0.55)]'
          : '',
        isMuted ? 'opacity-40 saturate-50' : 'opacity-100',
      ].join(' ')}
      style={{ transform: `rotate(${rotate}deg)` }}
      aria-hidden
    >
      <DieIcon value={value} size={size} />
      {isWild ? (
        <span
          className="absolute -top-1 -right-1 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-sky-500 text-[0.55rem] font-bold uppercase text-white ring-1 ring-sky-200"
          aria-hidden
        >
          ★
        </span>
      ) : null}
    </span>
  );
}

function getDieHighlight(
  value: Face,
  bid: Bid | null,
  isReveal: boolean,
  revealPhase: RevealPhase,
): DieHighlight {
  if (isReveal && bid) {
    const isMatching = value === bid.face;
    const isWild = value === 1 && bid.face !== 1;
    if (isMatching && revealPhase >= 1) return 'matching';
    if (isWild && revealPhase >= 2) return 'wild';
    if (!isMatching && !isWild && revealPhase >= 1) return 'muted';
    return 'none';
  }
  if (value === 1) return 'wild';
  return 'none';
}

/* =========================================================================
 * Player slot
 * ========================================================================= */

/**
 * Compass placement on the table. Each slot is anchored against one edge
 * and translated so it sits flush against that edge. Players reading
 * clockwise (N → E → S → W) get a faithful "around the table" feel.
 */
const SLOT_POSITION: Record<Slot, string> = {
  n: 'top-0 left-1/2 -translate-x-1/2 origin-bottom',
  e: 'top-1/2 right-0 -translate-y-1/2 origin-left',
  s: 'bottom-0 left-1/2 -translate-x-1/2 origin-top',
  w: 'top-1/2 left-0 -translate-y-1/2 origin-right',
};

const SLOT_ALIGN: Record<Slot, string> = {
  n: 'items-center text-center',
  e: 'items-end text-right',
  s: 'items-center text-center',
  w: 'items-start text-left',
};

/**
 * Stack the cup row so it always sits closer to the table center than the
 * avatar/name row. Default flex-col puts the cup row beneath the avatar,
 * which is correct for north / east / west; the south slot needs the
 * column reversed so its cup row floats up toward the table.
 */
const SLOT_COL_DIR: Record<Slot, string> = {
  n: 'flex-col',
  e: 'flex-col',
  s: 'flex-col-reverse',
  w: 'flex-col',
};

/**
 * For the right-hand slot the avatar/cup row reads from right-to-left so
 * the cup hugs the outer edge of the table — matching the existing left/right
 * symmetry the original corner layout relied on.
 */
const ROW_REVERSE_FOR_SLOT: Record<Slot, string> = {
  n: '',
  e: 'flex-row-reverse',
  s: '',
  w: '',
};

interface PlayerSlotProps {
  player: Player;
  cupLifted: boolean;
  isReveal: boolean;
  revealPhase: RevealPhase;
  latestBid: Bid | null;
  active: boolean;
  /** Bet card status + payload for this player's panel. */
  bet: { status: BetStatus; bid?: Bid };
  /** 1-based clockwise seat number for the turn-order badge. */
  seatNumber: number;
  /** Whether this player opens the current round. */
  isStarter: boolean;
}

function PlayerSlot({
  player,
  cupLifted,
  isReveal,
  revealPhase,
  latestBid,
  active,
  bet,
  seatNumber,
  isStarter,
}: PlayerSlotProps) {
  const isOut = player.isOut;
  const dice = player.dice;
  const showDiceCount = isReveal || player.isUser;
  const rowReverse = ROW_REVERSE_FOR_SLOT[player.slot];
  // Force-remount the bet card on changes so the entrance animation re-fires
  // each time a bid moves around the table.
  const betKey = `${bet.status}-${bet.bid?.quantity ?? 'x'}-${bet.bid?.face ?? 'x'}`;
  // Split the player's dice into two rows so the cluster reads as a tight
  // pile rather than a long horizontal strip — easier on narrow columns and
  // more table-like visually.
  const halfPoint = Math.ceil(dice.length / 2);
  const topRowDice = dice.slice(0, halfPoint);
  const bottomRowDice = dice.slice(halfPoint);
  // Tiny per-row fan so the dice feel hand-tossed rather than perfectly
  // aligned. Magnitude kept small so 3- and 2-die rows stack cleanly.
  const fanRotate = (idx: number, len: number) =>
    len <= 1 ? 0 : (idx - (len - 1) / 2) * 5;

  return (
    <div
      className={[
        'absolute w-[49%] sm:w-[45%] md:w-[42%] transition-all duration-300',
        SLOT_POSITION[player.slot],
        active ? 'scale-[1.03]' : '',
        isOut ? 'opacity-50 saturate-50' : 'opacity-100',
      ].join(' ')}
    >
      <div
        className={[
          'relative flex gap-2 rounded-2xl p-2.5 transition-all duration-300 sm:gap-2.5 sm:p-3.5',
          SLOT_COL_DIR[player.slot],
          SLOT_ALIGN[player.slot],
          isOut
            ? 'bg-burgundy-700/15 ring-1 ring-burgundy-500/30'
            : active
              ? 'bg-gold-500/10 ring-2 ring-gold-400/60 shadow-[0_0_30px_-5px_rgba(212,175,55,0.55)]'
              : player.isUser
                ? 'bg-ocean-deep/60 ring-1 ring-gold-500/35'
                : 'bg-ocean-deep/40 ring-1 ring-gold-500/15',
        ].join(' ')}
      >
        {/* Seat-order badge — shows the fixed clockwise seat number so the
            user can read the table as a 1 → 2 → 3 → 4 loop. */}
        <span
          aria-label={`Seat ${seatNumber} of 4 in clockwise turn order`}
          className={[
            'absolute -top-2 z-10 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 font-heading text-[0.7rem] tabular-nums shadow-md',
            player.slot === 'e' ? '-right-2' : '-left-2',
            isOut
              ? 'border-burgundy-500/50 bg-burgundy-700/60 text-burgundy-200/70'
              : active
                ? 'border-gold-300 bg-gold-500/95 text-ocean-deep'
                : 'border-gold-500/60 bg-ocean-deep text-gold-300',
          ].join(' ')}
        >
          {seatNumber}
        </span>
        {isStarter && !isOut ? (
          <span
            aria-label="Opens this round"
            className={[
              'absolute -top-2 z-10 rounded-full border border-gold-400/70 bg-ocean-deep/95 px-2 py-0.5 font-heading text-[0.55rem] uppercase tracking-[0.18em] text-gold-300 shadow-md',
              player.slot === 'e' ? '-left-2' : '-right-2',
            ].join(' ')}
          >
            Opens
          </span>
        ) : null}

        {/* Avatar + name + status */}
        <div
          className={['flex items-center gap-2', rowReverse].join(' ')}
        >
          <span
            aria-hidden
            className={[
              'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-ocean-deep',
              isOut
                ? 'border-burgundy-500/40 text-burgundy-300/70'
                : active
                  ? 'border-gold-400/80 text-gold-300'
                  : player.isUser
                    ? 'border-gold-500/60 text-gold-300'
                    : 'border-gold-500/40 text-gold-400/80',
            ].join(' ')}
          >
            {player.isUser ? (
              <ShipWheelIcon className="h-4 w-4" />
            ) : (
              <SkullIcon className="h-4 w-4" />
            )}
          </span>
          <span className="truncate font-heading text-[0.78rem] uppercase tracking-[0.16em] text-parchment-100">
            {player.name}
          </span>
          {showDiceCount ? (
            <span
              className={[
                'ml-auto shrink-0 rounded-full px-2 py-0.5 font-heading text-[0.6rem] uppercase tracking-[0.18em]',
                isOut
                  ? 'bg-burgundy-500/25 text-burgundy-200'
                  : 'bg-gold-500/20 text-gold-300',
              ].join(' ')}
            >
              {isOut ? 'Out' : `${player.diceCount} dice`}
            </span>
          ) : null}
        </div>

        {/* Cup + dice with the bet card alongside */}
        <div
          className={[
            'relative flex w-full items-center gap-2 sm:gap-3',
            rowReverse,
          ].join(' ')}
        >
          {isOut ? (
            <div className="flex w-full items-center justify-center py-3">
              <span className="rounded-full border border-burgundy-500/50 bg-burgundy-700/30 px-3 py-1 font-heading text-[0.7rem] uppercase tracking-[0.2em] text-burgundy-200">
                Eliminated
              </span>
            </div>
          ) : (
            <>
              <div className="relative flex h-20 w-[68px] shrink-0 items-end justify-center sm:h-24">
                <CupVisual
                  lifted={cupLifted}
                  size={68}
                  liftAmount={1.15}
                  glow={cupLifted && active}
                  className="relative z-10"
                />
                <div
                  className={[
                    'pointer-events-none absolute bottom-1 left-1/2 flex -translate-x-1/2 flex-col items-center gap-0.5 transition-opacity duration-500',
                    cupLifted ? 'opacity-100' : 'opacity-0',
                  ].join(' ')}
                  aria-hidden
                >
                  <div className="flex items-end gap-1">
                    {topRowDice.map((face, i) => (
                      <HighlightedDie
                        key={`t-${i}-${face}`}
                        value={face}
                        size={24}
                        rotate={fanRotate(i, topRowDice.length)}
                        highlight={getDieHighlight(
                          face,
                          latestBid,
                          isReveal,
                          revealPhase,
                        )}
                      />
                    ))}
                  </div>
                  {bottomRowDice.length > 0 ? (
                    <div className="flex items-end gap-1">
                      {bottomRowDice.map((face, i) => (
                        <HighlightedDie
                          key={`b-${i}-${face}`}
                          value={face}
                          size={24}
                          rotate={fanRotate(i, bottomRowDice.length)}
                          highlight={getDieHighlight(
                            face,
                            latestBid,
                            isReveal,
                            revealPhase,
                          )}
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
              <div
                key={betKey}
                className="flex min-w-0 flex-1 justify-center"
              >
                <div className="animate-rise max-w-full">
                  <PlayerBetCard status={bet.status} bid={bet.bid} compact />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
 * Scoreboard
 * ========================================================================= */

interface ScoreboardProps {
  players: Player[];
  currentPlayerId: PlayerId | null;
  lastBidByPlayer: Partial<Record<PlayerId, Bid>>;
  totalDiceInPlay: number;
  roundNumber: number;
}

function Scoreboard({
  players,
  currentPlayerId,
  lastBidByPlayer,
  totalDiceInPlay,
  roundNumber,
}: ScoreboardProps) {
  return (
    <div
      aria-labelledby="round-demo-scoreboard-title"
      className="rounded-2xl border border-gold-500/25 bg-ocean-deep/60 p-4 sm:p-5"
    >
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p
            className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-gold-400"
            id="round-demo-scoreboard-title"
          >
            Round {roundNumber}
          </p>
          <p className="font-display text-lg text-parchment-50">
            {totalDiceInPlay} {totalDiceInPlay === 1 ? 'die' : 'dice'} in play
          </p>
        </div>
        <p className="text-xs text-parchment-200/70">
          Each loser drops one die. Last pirate standing wins.
        </p>
      </header>

      <ul className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
        {players.map((p) => {
          const isCurrent = p.id === currentPlayerId;
          const lastBid = lastBidByPlayer[p.id];
          return (
            <li
              key={p.id}
              className={[
                'flex flex-col gap-2 rounded-xl border p-3 transition-all',
                p.isOut
                  ? 'border-burgundy-500/30 bg-burgundy-700/15 opacity-60'
                  : isCurrent
                    ? 'border-gold-400/60 bg-gold-500/10 ring-2 ring-gold-400/60'
                    : 'border-gold-500/20 bg-ocean-700/40',
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <span
                    aria-hidden
                    className={[
                      'inline-flex h-6 w-6 items-center justify-center rounded-full border bg-ocean-deep text-gold-300',
                      p.isOut
                        ? 'border-burgundy-500/40 text-burgundy-300/80'
                        : 'border-gold-500/50',
                    ].join(' ')}
                  >
                    {p.isUser ? (
                      <ShipWheelIcon className="h-3.5 w-3.5" />
                    ) : (
                      <SkullIcon className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <span className="font-heading text-[0.72rem] uppercase tracking-[0.14em] text-parchment-100">
                    {p.name}
                  </span>
                </span>
                <span
                  className={[
                    'rounded-full px-1.5 py-0.5 font-heading text-[0.55rem] uppercase tracking-[0.18em]',
                    p.isOut
                      ? 'bg-burgundy-500/25 text-burgundy-200'
                      : 'bg-emerald-500/15 text-emerald-300',
                  ].join(' ')}
                >
                  {p.isOut ? 'Out' : 'Active'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {p.isOut ? (
                  <span className="text-[0.7rem] text-burgundy-200/80">
                    No dice remaining.
                  </span>
                ) : p.diceCount === 0 ? (
                  <span className="text-[0.7rem] text-parchment-200/60">
                    0 dice
                  </span>
                ) : (
                  Array.from({ length: p.diceCount }).map((_, i) => (
                    <span
                      key={i}
                      aria-hidden
                      className="inline-flex items-center justify-center rounded bg-ocean-deep/80 p-0.5 ring-1 ring-gold-500/30"
                    >
                      <DieIcon value={3} size={14} />
                    </span>
                  ))
                )}
                <span className="ml-auto font-display text-sm text-parchment-50">
                  {p.diceCount}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-heading text-[0.55rem] uppercase tracking-[0.18em] text-parchment-200/60">
                  Last bid
                </span>
                {lastBid ? (
                  <BidPill
                    quantity={lastBid.quantity}
                    face={lastBid.face}
                    size="sm"
                  />
                ) : (
                  <span className="text-[0.7rem] text-parchment-200/50">—</span>
                )}
                {p.personality && !p.isUser ? (
                  <span className="ml-auto rounded-full bg-ocean-deep/80 px-1.5 py-0.5 font-heading text-[0.5rem] uppercase tracking-[0.15em] text-parchment-200/70 ring-1 ring-gold-500/20">
                    {p.personality}
                  </span>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* =========================================================================
 * Game log
 * ========================================================================= */

interface GameLogProps {
  log: LogEntry[];
}

function GameLog({ log }: GameLogProps) {
  // Show newest at top, capped to last 10 entries.
  const recent = [...log].slice(-10).reverse();

  const KIND_LABEL: Record<LogEntry['kind'], string> = {
    round: 'Round',
    bid: 'Bid',
    liar: 'Liar',
    reveal: 'Reveal',
    result: 'Result',
    eliminated: 'Out',
    game: 'Game',
  };

  const KIND_TONE: Record<LogEntry['kind'], string> = {
    round: 'bg-gold-500/15 text-gold-300 ring-gold-500/30',
    bid: 'bg-ocean-700/60 text-parchment-100 ring-gold-500/25',
    liar: 'bg-burgundy-500/20 text-burgundy-200 ring-burgundy-500/40',
    reveal: 'bg-sky-500/15 text-sky-200 ring-sky-500/30',
    result: 'bg-emerald-500/15 text-emerald-200 ring-emerald-500/30',
    eliminated: 'bg-burgundy-500/30 text-burgundy-100 ring-burgundy-500/50',
    game: 'bg-gold-500/30 text-gold-100 ring-gold-500/60',
  };

  return (
    <aside
      aria-labelledby="round-demo-log-title"
      className="rounded-2xl border border-gold-500/25 bg-ocean-deep/60 p-4 sm:p-5"
    >
      <header className="mb-3 flex items-baseline justify-between gap-2">
        <p
          className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-gold-400"
          id="round-demo-log-title"
        >
          Game Log
        </p>
        <p className="text-[0.65rem] uppercase tracking-[0.18em] text-parchment-200/50">
          Most recent first
        </p>
      </header>
      {recent.length === 0 ? (
        <p className="text-sm text-parchment-200/60">
          Events will appear here as the round plays out.
        </p>
      ) : (
        <ol
          aria-live="polite"
          className="flex flex-col gap-1.5 text-sm text-parchment-100"
        >
          {recent.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start gap-2 rounded-lg border border-parchment-300/10 bg-ocean-700/35 px-2.5 py-1.5"
            >
              <span
                className={[
                  'shrink-0 rounded-full px-1.5 py-0.5 font-heading text-[0.55rem] uppercase tracking-[0.15em] ring-1',
                  KIND_TONE[entry.kind],
                ].join(' ')}
              >
                R{entry.round}·{KIND_LABEL[entry.kind]}
              </span>
              <span className="leading-snug text-parchment-100/95">
                {entry.text}
              </span>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}

/* =========================================================================
 * CountedDiceRow + StatBlock + RevealCountPanel
 * ========================================================================= */

interface CountedDiceRowProps {
  matchingFace: Face;
  matchingCount: number;
  wildCount: number;
  total: number;
  phase: RevealPhase;
}

function CountedDiceRow({
  matchingFace,
  matchingCount,
  wildCount,
  total,
  phase,
}: CountedDiceRowProps) {
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-gold-500/25 bg-ocean-deep/60 px-4 py-3 sm:gap-3"
      aria-label={`Counted dice: ${matchingCount} matching ${matchingFace}s and ${wildCount} wild ones, total ${total}`}
    >
      <div
        className={[
          'flex flex-wrap items-center gap-1.5 transition-opacity duration-500',
          phase >= 1 ? 'opacity-100' : 'opacity-30',
        ].join(' ')}
      >
        {matchingCount === 0 ? (
          <span className="font-heading text-xs text-parchment-200/60">
            no {matchingFace}s
          </span>
        ) : (
          Array.from({ length: matchingCount }).map((_, i) => (
            <HighlightedDie
              key={`m-${i}`}
              value={matchingFace}
              highlight={phase >= 1 ? 'matching' : 'none'}
              size={28}
            />
          ))
        )}
      </div>

      <span
        className={[
          'font-display text-2xl text-parchment-200/80 transition-opacity duration-500',
          phase >= 2 ? 'opacity-100' : 'opacity-20',
        ].join(' ')}
        aria-hidden
      >
        +
      </span>

      <div
        className={[
          'flex flex-wrap items-center gap-1.5 transition-opacity duration-500',
          phase >= 2 ? 'opacity-100' : 'opacity-20',
        ].join(' ')}
      >
        {wildCount === 0 ? (
          <span className="font-heading text-xs text-parchment-200/60">
            no wild 1s
          </span>
        ) : (
          Array.from({ length: wildCount }).map((_, i) => (
            <HighlightedDie
              key={`w-${i}`}
              value={1}
              highlight={phase >= 2 ? 'wild' : 'none'}
              size={28}
            />
          ))
        )}
      </div>

      <span
        className={[
          'font-display text-2xl text-parchment-200/80 transition-opacity duration-500',
          phase >= 3 ? 'opacity-100' : 'opacity-20',
        ].join(' ')}
        aria-hidden
      >
        =
      </span>
      <span
        className={[
          'inline-flex h-10 min-w-10 items-center justify-center rounded-full bg-gold-500/20 px-3 font-display text-2xl text-gold-300 ring-2 ring-gold-400/60 transition-all duration-500',
          phase >= 3 ? 'opacity-100 scale-100' : 'opacity-30 scale-90',
        ].join(' ')}
      >
        {total}
      </span>
    </div>
  );
}

interface StatBlockProps {
  label: string;
  value: number;
  variant?: 'gold' | 'wild' | 'total' | 'neutral';
  visible: boolean;
  delayMs?: number;
}

function StatBlock({
  label,
  value,
  variant = 'neutral',
  visible,
  delayMs = 0,
}: StatBlockProps) {
  const tone = {
    gold: 'border-gold-500/40 bg-gold-500/10 text-gold-300',
    wild: 'border-sky-400/40 bg-sky-500/10 text-sky-300',
    total: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    neutral: 'border-parchment-300/30 bg-ocean-deep/50 text-parchment-100',
  }[variant];

  return (
    <div
      className={[
        'flex flex-col items-center justify-center rounded-xl border px-3 py-3 transition-all duration-500',
        tone,
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1',
      ].join(' ')}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      <span className="font-display text-3xl leading-none sm:text-4xl">
        {value}
      </span>
      <span className="mt-1 text-center font-heading text-[0.65rem] uppercase tracking-[0.18em] opacity-90">
        {label}
      </span>
    </div>
  );
}

interface RevealCountPanelProps {
  result: RevealResult;
  bidder: Player;
  challenger: Player;
  phase: RevealPhase;
  showOutcome: boolean;
}

function RevealCountPanel({
  result,
  bidder,
  challenger,
  phase,
  showOutcome,
}: RevealCountPanelProps) {
  const { matching, wild, total, needed, isValid, matchingFace, bid } = result;
  const loser = isValid ? challenger : bidder;
  const reasonText = isValid
    ? `${challenger.name} called “Liar!” on a true bid.`
    : `${bidder.name}’s bid didn’t reach ${formatBid(bid)}.`;

  return (
    <div className="rounded-2xl border border-gold-500/30 bg-ocean-deep/70 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gold-500/20 pb-3 sm:pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-gold-400">
            Checking the latest bid
          </span>
          <BidPill
            quantity={bid.quantity}
            face={bid.face}
            size="md"
            variant="highlight"
          />
        </div>
        <span className="font-heading text-[0.7rem] uppercase tracking-[0.18em] text-parchment-200/70">
          {bidder.name} bid · {challenger.name} challenged
        </span>
      </header>

      <div className="mt-4">
        <CountedDiceRow
          matchingFace={matchingFace}
          matchingCount={matching}
          wildCount={wild}
          total={total}
          phase={phase}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        <StatBlock
          label={`Matching ${matchingFace}s`}
          value={matching}
          variant="gold"
          visible={phase >= 1}
          delayMs={0}
        />
        <StatBlock
          label="Wild 1s"
          value={wild}
          variant="wild"
          visible={phase >= 2}
          delayMs={100}
        />
        <StatBlock
          label={`Total as ${matchingFace}s`}
          value={total}
          variant="total"
          visible={phase >= 3}
          delayMs={200}
        />
        <StatBlock
          label="Needed"
          value={needed}
          variant="neutral"
          visible={phase >= 3}
          delayMs={300}
        />
      </div>

      <p
        className={[
          'mt-4 text-center font-parchment text-base text-parchment-100 transition-opacity duration-500 sm:text-lg',
          phase >= 3 ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
        aria-live="polite"
      >
        <strong className="text-gold-300">{matching}</strong> matching{' '}
        {matchingFace}s + <strong className="text-sky-300">{wild}</strong> wild 1s
        = <strong className="text-emerald-300">{total}</strong> total
      </p>

      <div
        className={[
          'mt-5 overflow-hidden rounded-xl border transition-all duration-500',
          phase >= 4
            ? 'opacity-100 translate-y-0 max-h-[40rem]'
            : 'opacity-0 translate-y-1 max-h-0',
          isValid
            ? 'border-emerald-600/50 bg-emerald-700/15'
            : 'border-burgundy-500/50 bg-burgundy-700/20',
        ].join(' ')}
      >
        <div className="flex items-start gap-3 p-4 sm:p-5">
          <span
            aria-hidden
            className={[
              'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-2xl',
              isValid
                ? 'bg-emerald-500/20 text-emerald-300 ring-2 ring-emerald-400/40'
                : 'bg-burgundy-500/20 text-burgundy-300 ring-2 ring-burgundy-400/40',
            ].join(' ')}
          >
            {isValid ? '✓' : '✗'}
          </span>
          <div className="min-w-0 flex-1">
            <p
              className={[
                'font-display text-2xl leading-tight sm:text-3xl',
                isValid ? 'text-emerald-200' : 'text-burgundy-200',
              ].join(' ')}
            >
              {isValid ? 'Bid is valid' : 'Bid is false'}
            </p>
            <p className="mt-1 text-sm text-parchment-100/90 sm:text-base">
              {total} {total === 1 ? 'die' : 'dice'} count as {matchingFace}s
              {' — '}
              {isValid ? (
                <>
                  that meets or exceeds the bid of{' '}
                  <strong>{formatBid(bid)}</strong>.
                </>
              ) : (
                <>
                  short of the <strong>{formatBid(bid)}</strong> claimed.
                </>
              )}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-parchment-300/15 bg-ocean-deep/50 px-3 py-2 text-sm text-parchment-100">
              <span className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-parchment-200/70">
                Outcome
              </span>
              <span className="font-semibold">{loser.name} loses 1 die</span>
              <span className="text-parchment-200/80">— {reasonText}</span>
              {showOutcome ? (
                <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-burgundy-500/40 bg-burgundy-500/15 px-2 py-0.5 text-[0.7rem] font-semibold text-burgundy-200">
                  <SkullIcon className="h-3 w-3" />
                  −1 die
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
 * Raise controls + face selector
 * ========================================================================= */

interface FaceSelectorProps {
  value: Face;
  onChange: (face: Face) => void;
  /** Faces ≤ minFace are disabled. */
  minFace?: Face;
}

function FaceSelector({ value, onChange, minFace }: FaceSelectorProps) {
  return (
    <div
      className="flex items-center justify-center gap-1.5 sm:gap-2"
      role="radiogroup"
      aria-label="Face value"
    >
      {RAISE_FACES.map((f) => {
        const disabled = minFace !== undefined && f <= minFace;
        const selected = value === f;
        return (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`Face ${f}`}
            disabled={disabled}
            onClick={() => onChange(f)}
            className={[
              'relative inline-flex items-center justify-center rounded-lg p-1.5 transition',
              selected
                ? 'bg-gold-500/25 ring-2 ring-gold-400 shadow-[0_0_14px_rgba(212,175,55,0.45)]'
                : 'bg-ocean-deep/60 ring-1 ring-parchment-300/20',
              disabled
                ? 'cursor-not-allowed opacity-30'
                : 'hover:ring-gold-400/70 hover:bg-gold-500/10',
            ].join(' ')}
          >
            <DieIcon value={f} size={28} />
          </button>
        );
      })}
    </div>
  );
}

interface RaiseControlsProps {
  currentBid: Bid | null;
  draft: Bid;
  totalDiceInPlay: number;
  onDraftChange: (next: Bid) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

function RaiseControls({
  currentBid,
  draft,
  totalDiceInPlay,
  onDraftChange,
  onConfirm,
  onCancel,
}: RaiseControlsProps) {
  const validation = canPlaceBid(currentBid, draft, totalDiceInPlay);
  const isOpening = currentBid === null;
  const minQuantity = currentBid ? currentBid.quantity : 1;

  const setQuantity = (q: number) => {
    const clamped = Math.max(minQuantity, Math.min(totalDiceInPlay, q));
    const next = clampToValidRaise(
      currentBid,
      { quantity: clamped, face: draft.face },
      totalDiceInPlay,
    );
    onDraftChange(next);
  };

  const setFace = (f: Face) => {
    const next = clampToValidRaise(
      currentBid,
      { quantity: draft.quantity, face: f },
      totalDiceInPlay,
    );
    onDraftChange(next);
  };

  const minFaceForCurrentQuantity =
    currentBid && draft.quantity === currentBid.quantity
      ? currentBid.face
      : undefined;

  return (
    <div className="rounded-2xl border border-gold-500/30 bg-ocean-deep/70 p-4 sm:p-6">
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-gold-400">
            Your move
          </p>
          <h3 className="mt-1 font-display text-xl text-parchment-50 sm:text-2xl">
            {isOpening ? 'Make your opening bid' : 'Pick your raise'}
          </h3>
        </div>
        <p className="text-xs text-parchment-200/80">
          {isOpening ? (
            <>
              <span className="font-heading text-parchment-50">
                {totalDiceInPlay}
              </span>{' '}
              dice in play
            </>
          ) : (
            <>
              Current bid:{' '}
              <span className="font-heading text-parchment-50">
                {formatBid(currentBid!)}
              </span>
            </>
          )}
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        <div className="rounded-xl border border-parchment-300/20 bg-ocean-700/55 p-4">
          <p className="font-heading text-[0.7rem] uppercase tracking-[0.18em] text-parchment-200/80">
            Quantity
          </p>
          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setQuantity(draft.quantity - 1)}
              disabled={draft.quantity <= minQuantity}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/40 text-gold-300 text-2xl transition hover:bg-gold-500/15 disabled:opacity-30"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="font-display text-4xl text-parchment-50">
              {draft.quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(draft.quantity + 1)}
              disabled={draft.quantity >= totalDiceInPlay}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/40 text-gold-300 text-2xl transition hover:bg-gold-500/15 disabled:opacity-30"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          <p className="mt-2 text-center text-[0.7rem] uppercase tracking-[0.18em] text-parchment-200/60">
            Min {minQuantity} · Max {totalDiceInPlay}
          </p>
        </div>

        <div className="rounded-xl border border-parchment-300/20 bg-ocean-700/55 p-4">
          <p className="font-heading text-[0.7rem] uppercase tracking-[0.18em] text-parchment-200/80">
            Face value
          </p>
          <div className="mt-2">
            <FaceSelector
              value={draft.face}
              onChange={setFace}
              minFace={minFaceForCurrentQuantity}
            />
          </div>
          <p className="mt-2 text-center text-[0.7rem] uppercase tracking-[0.18em] text-parchment-200/60">
            {minFaceForCurrentQuantity !== undefined
              ? `Must be > ${minFaceForCurrentQuantity} at this quantity`
              : '1s are wild — no bids on 1s'}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-parchment-300/20 bg-ocean-deep/50 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="font-heading text-[0.7rem] uppercase tracking-[0.18em] text-parchment-200/70">
            Your bid
          </span>
          <BidPill
            quantity={draft.quantity}
            face={draft.face}
            size="md"
            variant={validation.valid ? 'valid' : 'invalid'}
          />
          <span className="font-heading text-sm text-parchment-100">
            {formatBid(draft)}
          </span>
        </div>
        <p
          className={[
            'text-xs',
            validation.valid ? 'text-emerald-300' : 'text-burgundy-300',
          ].join(' ')}
          aria-live="polite"
        >
          {validation.valid ? '✓ Valid bid' : `✗ ${validation.reason}`}
        </p>
      </div>

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center rounded-full border border-parchment-300/40 px-5 py-2 font-heading text-sm uppercase tracking-[0.18em] text-parchment-100 transition hover:bg-parchment-300/10"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={!validation.valid}
          className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isOpening ? 'Place opening bid' : 'Confirm raise'}
        </button>
      </div>
    </div>
  );
}

/* =========================================================================
 * Bid raise teaching strip
 * ========================================================================= */

interface BidExampleCardProps {
  title: string;
  body: ReactNode;
  fromBid: Bid;
  toBid: Bid;
  variant: 'valid' | 'invalid';
  caption: string;
}

function BidExampleCard({
  title,
  body,
  fromBid,
  toBid,
  variant,
  caption,
}: BidExampleCardProps) {
  const isInvalid = variant === 'invalid';
  return (
    <div
      className={[
        'flex flex-col gap-3 rounded-2xl border p-4 sm:p-5 transition-colors',
        isInvalid
          ? 'border-burgundy-500/40 bg-burgundy-700/15'
          : 'border-emerald-700/40 bg-emerald-900/15',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <h4
          className={[
            'font-heading text-sm uppercase tracking-[0.16em]',
            isInvalid ? 'text-burgundy-400' : 'text-emerald-400',
          ].join(' ')}
        >
          {title}
        </h4>
        <span
          aria-hidden
          className={[
            'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-bold',
            isInvalid
              ? 'bg-burgundy-500/20 text-burgundy-400'
              : 'bg-emerald-500/20 text-emerald-400',
          ].join(' ')}
        >
          {isInvalid ? '✗' : '✓'}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        <BidPill quantity={fromBid.quantity} face={fromBid.face} size="md" />
        <span
          className="font-display text-2xl text-parchment-200/80"
          aria-hidden
        >
          →
        </span>
        <BidPill
          quantity={toBid.quantity}
          face={toBid.face}
          size="md"
          variant={isInvalid ? 'invalid' : 'valid'}
        />
      </div>

      <p className="text-sm leading-relaxed text-parchment-200/85">{body}</p>
      <p
        className={[
          'mt-auto text-[0.7rem] uppercase tracking-[0.18em]',
          isInvalid ? 'text-burgundy-400/80' : 'text-emerald-400/80',
        ].join(' ')}
      >
        {caption}
      </p>
    </div>
  );
}

function BidRaiseGuide() {
  return (
    <section
      aria-labelledby="bid-raise-guide-title"
      className="rounded-2xl border border-gold-500/25 bg-ocean-deep/55 p-5 sm:p-6"
    >
      <header className="mb-4">
        <p className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-gold-400">
          Quick Reference
        </p>
        <h3
          id="bid-raise-guide-title"
          className="mt-1 font-display text-2xl text-parchment-50 sm:text-3xl"
        >
          How to raise a bid
        </h3>
        <p className="mt-1 text-sm text-parchment-200/80">
          A higher bid can happen in two simple ways.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <BidExampleCard
          title="Keep the same number of dice"
          fromBid={{ quantity: 3, face: 4 }}
          toBid={{ quantity: 3, face: 5 }}
          variant="valid"
          body={
            <>
              Same <strong>quantity</strong>, higher{' '}
              <strong>face value</strong>. The number of dice stays the same —
              you just claim a bigger face.
            </>
          }
          caption="Same quantity · higher face"
        />
        <BidExampleCard
          title="Raise the number of dice"
          fromBid={{ quantity: 3, face: 4 }}
          toBid={{ quantity: 4, face: 2 }}
          variant="valid"
          body={
            <>
              More <strong>dice</strong>, any <strong>face value</strong>. Once
              you bump the quantity, you’re free to choose any face — even a
              smaller one.
            </>
          }
          caption="More dice · any face"
        />
      </div>

      <div
        className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-burgundy-500/50 bg-burgundy-700/15 px-4 py-3 text-sm text-parchment-200/85"
        role="note"
      >
        <span
          aria-hidden
          className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-burgundy-500/30 font-bold text-burgundy-300"
        >
          ✗
        </span>
        <span className="font-heading text-[0.7rem] uppercase tracking-[0.2em] text-burgundy-300">
          Not valid
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <BidPill quantity={3} face={4} size="sm" />
          <span aria-hidden>→</span>
          <BidPill quantity={2} face={6} size="sm" variant="invalid" />
        </span>
        <span className="text-parchment-200/75">
          The new bid must always be <strong>higher</strong> than the current
          one.
        </span>
      </div>
    </section>
  );
}

/* =========================================================================
 * Winner screen
 * ========================================================================= */

interface WinnerScreenProps {
  winner: Player;
  onPlayAgain: () => void;
  totalRounds: number;
}

function WinnerScreen({ winner, onPlayAgain, totalRounds }: WinnerScreenProps) {
  const message = winner.isUser
    ? 'You outbluffed the crew.'
    : `${winner.name} is the last pirate standing.`;

  return (
    <div className="overflow-hidden rounded-2xl border border-gold-500/50 bg-linear-to-br from-gold-500/15 via-ocean-deep/80 to-ocean-deep/95 p-5 sm:p-7">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="rounded-full bg-gold-500/20 px-3 py-1 font-heading text-[0.7rem] uppercase tracking-[0.25em] text-gold-300 ring-1 ring-gold-500/40">
          Game Over
        </span>
        <h3 className="font-display text-3xl text-parchment-50 sm:text-4xl">
          Winner: <span className="text-gold-300">{winner.name}</span>
        </h3>
        <p className="text-base text-parchment-100/90">{message}</p>
        <p className="text-xs uppercase tracking-[0.2em] text-parchment-200/60">
          Decided in {totalRounds} round{totalRounds === 1 ? '' : 's'}
        </p>
        <button
          type="button"
          onClick={onPlayAgain}
          className="btn-primary mt-2"
        >
          <ShipWheelIcon className="h-4 w-4" />
          Play Again
        </button>
      </div>
    </div>
  );
}

/* =========================================================================
 * Action panel  (phase-driven prompt + buttons)
 * ========================================================================= */

/**
 * Subtle "thinking" indicator shown in the action panel while the demo is
 * auto-advancing through an AI's turn (or the brief pause after the user
 * places a bid). Replaces the previous "Continue" button so the user
 * doesn't have to click for every AI move.
 */
function AutoAdvanceIndicator({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-3 rounded-full border border-gold-500/40 bg-ocean-deep/70 px-4 py-2 font-heading text-[0.7rem] uppercase tracking-[0.2em] text-gold-300 shadow-md"
    >
      <span className="flex items-center gap-1" aria-hidden>
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-400 [animation-delay:0ms]" />
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-400 [animation-delay:200ms]" />
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-400 [animation-delay:400ms]" />
      </span>
      <span>{message}</span>
    </div>
  );
}

interface ActionPanelProps {
  state: GameState;
  totalDiceInPlay: number;
  onRoll: () => void;
  onContinueAfterRoll: () => void;
  onContinueAfterChallenge: () => void;
  onCallLiar: () => void;
  onStartRaise: () => void;
  onUpdateDraft: (draft: Bid) => void;
  onConfirmRaise: () => void;
  onCancelRaise: () => void;
  onNextRound: () => void;
}

function ActionPanel(props: ActionPanelProps) {
  const {
    state,
    totalDiceInPlay,
    onRoll,
    onContinueAfterRoll,
    onContinueAfterChallenge,
    onCallLiar,
    onStartRaise,
    onUpdateDraft,
    onConfirmRaise,
    onCancelRaise,
    onNextRound,
  } = props;

  const { phase, currentBid, currentPlayerId, players, draftBid, revealPhase } =
    state;
  const currentPlayer = currentPlayerId ? players[currentPlayerId] : null;
  const previousBidder = currentBid
    ? players[currentBid.playerId]
    : null;

  if (phase === 'user_raising' && draftBid) {
    return (
      <RaiseControls
        currentBid={currentBid}
        draft={draftBid}
        totalDiceInPlay={totalDiceInPlay}
        onDraftChange={onUpdateDraft}
        onConfirm={onConfirmRaise}
        onCancel={onCancelRaise}
      />
    );
  }

  let eyebrow = '';
  let title: ReactNode = '';
  let body: ReactNode = null;
  let buttons: ReactNode = null;

  switch (phase) {
    case 'round_start':
      eyebrow = `Round ${state.roundNumber} · ${totalDiceInPlay} dice in play`;
      title = `Round ${state.roundNumber}`;
      body = (
        <>
          Each pirate shakes their cup in secret. You only see your own roll.{' '}
          {currentPlayer ? (
            <>
              <span className="text-gold-300">{currentPlayer.name}</span> opens
              the bidding.
            </>
          ) : null}
        </>
      );
      buttons = (
        <button type="button" onClick={onRoll} className="btn-primary">
          <DieIcon value={3} size={20} />
          Roll Your Dice
        </button>
      );
      break;

    case 'rolled':
      eyebrow = 'Your roll';
      title = 'You see only your dice';
      body = (
        <>
          The other pirates rolled too — their cups stay closed. Any 1s in your
          hand are wildcards (★). Up next:{' '}
          <span className="text-gold-300">{currentPlayer?.name}</span>.
        </>
      );
      buttons = (
        <button
          type="button"
          onClick={onContinueAfterRoll}
          className="btn-primary"
        >
          {currentPlayer?.isUser ? 'Make your opening bid' : 'Continue'}
        </button>
      );
      break;

    case 'bidding': {
      eyebrow = `Round ${state.roundNumber} · bidding`;
      const nextId = state.currentPlayerId
        ? getNextActivePlayerId(state.currentPlayerId, state)
        : null;
      const nextPlayer = nextId ? players[nextId] : null;
      title = (
        <>
          {currentPlayer?.name} bids{' '}
          <span className="text-gold-300">
            {currentBid ? formatBid(currentBid) : '—'}
          </span>
        </>
      );
      body = (
        <>
          A bid claims that face appears at least that many times{' '}
          <em>across every cup at the table</em> — counting wild 1s.
        </>
      );
      buttons = (
        <AutoAdvanceIndicator
          message={
            nextPlayer
              ? nextPlayer.isUser
                ? 'Your turn next…'
                : `${nextPlayer.name} is thinking…`
              : 'Passing the turn…'
          }
        />
      );
      break;
    }

    case 'challenge_announced':
      eyebrow = 'Challenged!';
      title = (
        <>
          <span className="text-burgundy-300">{currentPlayer?.name}</span> calls{' '}
          <span className="font-display">“Liar!”</span> on{' '}
          <span className="text-gold-300">
            {previousBidder?.name ?? 'the bidder'}
          </span>
        </>
      );
      body = (
        <>
          {currentPlayer?.name} doesn’t believe that bid can be reached. Time
          to lift every cup.
        </>
      );
      buttons = (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          {currentBid ? (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-burgundy-400/60 bg-burgundy-700/20 px-3 py-2">
              <span className="font-heading text-[0.65rem] uppercase tracking-[0.2em] text-burgundy-200">
                Bid challenged
              </span>
              <BidPill
                quantity={currentBid.quantity}
                face={currentBid.face}
                size="md"
                variant="highlight"
              />
              <span className="font-heading text-sm text-parchment-100">
                {formatBid(currentBid)}
              </span>
            </div>
          ) : null}
          <button
            type="button"
            onClick={onContinueAfterChallenge}
            className="btn-primary self-start sm:self-auto"
          >
            Lift the cups
          </button>
        </div>
      );
      break;

    case 'user_decision':
      if (!currentBid) {
        eyebrow = 'Your move';
        title = 'Make your opening bid';
        body = (
          <>
            No bid yet — open with a guess about the dice across all{' '}
            <strong>{totalDiceInPlay}</strong> cups.
          </>
        );
        buttons = (
          <button type="button" onClick={onStartRaise} className="btn-primary">
            Make Bid
          </button>
        );
      } else {
        const maxedOut =
          currentBid.quantity >= totalDiceInPlay && currentBid.face >= 6;
        eyebrow = 'Your move';
        title = (
          <>
            {previousBidder?.name} bids{' '}
            <span className="text-gold-300">{formatBid(currentBid)}</span> —
            what will you do?
          </>
        );
        body = maxedOut ? (
          <>
            That bid claims every die in play is a 6 or wild — there’s no
            higher bid available. Your only move is to call Liar.
          </>
        ) : (
          <>
            Trust your math (and the wild 1s) — call “Liar!” if you think the
            bid can’t be reached, or raise to push the next pirate.
          </>
        );
        buttons = (
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
            <button
              type="button"
              onClick={onCallLiar}
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-burgundy-400 bg-burgundy-700/80 px-5 py-2.5 font-heading text-sm uppercase tracking-[0.18em] text-parchment-50 shadow-lg transition hover:bg-burgundy-600"
            >
              <CrossedSwordsIcon className="h-4 w-4" />
              Call Liar
            </button>
            {!maxedOut ? (
              <button
                type="button"
                onClick={onStartRaise}
                className="btn-primary"
              >
                Raise the Bid
              </button>
            ) : null}
          </div>
        );
      }
      break;

    case 'user_bid_placed': {
      eyebrow = 'Your bid is on the table';
      const nextId = getNextActivePlayerId('you', state);
      const nextPlayer = nextId ? players[nextId] : null;
      title = (
        <>
          You {currentBid ? 'bid' : 'opened with'}{' '}
          <span className="text-gold-300">
            {currentBid ? formatBid(currentBid) : '—'}
          </span>
        </>
      );
      body = <>The other pirates respond next — watch them play it out.</>;
      buttons = (
        <AutoAdvanceIndicator
          message={
            nextPlayer && !nextPlayer.isUser
              ? `${nextPlayer.name} is thinking…`
              : 'Passing the turn…'
          }
        />
      );
      break;
    }

    case 'reveal':
      eyebrow = `Round ${state.roundNumber} · reveal`;
      title =
        revealPhase >= 4
          ? 'Round complete'
          : 'Counting matching faces and wildcards…';
      body =
        revealPhase >= 4
          ? 'See the verdict above. Ready for the next round?'
          : 'Cups are lifted. Watch the count add up — matching faces first, then wild 1s.';
      buttons =
        revealPhase >= 4 ? (
          <button type="button" onClick={onNextRound} className="btn-primary">
            <ShipWheelIcon className="h-4 w-4" />
            Next Round
          </button>
        ) : null;
      break;

    case 'game_over':
      // Game-over UI is handled by <WinnerScreen /> elsewhere; render a quiet
      // panel here just to maintain layout.
      return null;
  }

  return (
    <div className="rounded-2xl border border-gold-500/25 bg-ocean-deep/70 p-4 sm:p-6">
      <p className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-gold-400">
        {eyebrow}
      </p>
      <h3 className="mt-1 font-display text-2xl text-parchment-50 sm:text-3xl">
        {title}
      </h3>
      {body ? (
        <p className="mt-2 text-sm text-parchment-200/85 sm:text-base">{body}</p>
      ) : null}
      {buttons ? <div className="mt-5">{buttons}</div> : null}
    </div>
  );
}

/* =========================================================================
 * Section
 * ========================================================================= */

const REVEAL_TIMINGS_MS = [700, 1500, 2300, 3000] as const;

/**
 * Delay between AI bets when the demo is auto-advancing through the AI
 * portion of a round. Long enough for the user to read the new bid and see
 * the bid card animate in, short enough that the round still feels lively.
 */
const AI_AUTO_ADVANCE_MS = 1400;

/**
 * Pause after the user places their bid before the next AI starts thinking.
 * Slightly snappier than AI-to-AI so the handoff feels responsive.
 */
const USER_BID_AUTO_ADVANCE_MS = 1100;

export function InteractiveRoundDemo() {
  const [state, dispatch] = useReducer(gameReducer, undefined, makeInitialState);

  /* ----- Reveal animation ----- */
  useEffect(() => {
    if (state.phase !== 'reveal') return;
    dispatch({ type: 'set_reveal_phase', phase: 0 });
    const timers = [
      window.setTimeout(
        () => dispatch({ type: 'set_reveal_phase', phase: 1 }),
        REVEAL_TIMINGS_MS[0],
      ),
      window.setTimeout(
        () => dispatch({ type: 'set_reveal_phase', phase: 2 }),
        REVEAL_TIMINGS_MS[1],
      ),
      window.setTimeout(
        () => dispatch({ type: 'set_reveal_phase', phase: 3 }),
        REVEAL_TIMINGS_MS[2],
      ),
      window.setTimeout(() => {
        dispatch({ type: 'set_reveal_phase', phase: 4 });
        dispatch({ type: 'apply_loss' });
      }, REVEAL_TIMINGS_MS[3]),
    ];
    return () => timers.forEach((t) => window.clearTimeout(t));
    // The animation is keyed on which round we're in + the loser, so it
    // re-runs cleanly each time we re-enter 'reveal'.
  }, [state.phase, state.revealResult?.loserId, state.roundNumber]);

  /* ----- Auto-advance the AI bidding phase -----
   *
   * Once an AI has placed a bid the demo waits a beat (so the user can read
   * the new bid) and then dispatches `continue_bid`. The reducer hands the
   * turn off to the next active player: another AI bid lands us back in the
   * 'bidding' phase (with a new currentPlayerId / currentBid, which retriggers
   * this effect), or it transitions to 'user_decision' / 'challenge_announced'
   * — both of which cleanly stop the auto-advance loop.
   */
  useEffect(() => {
    if (state.phase !== 'bidding') return;
    const timer = window.setTimeout(() => {
      dispatch({ type: 'continue_bid' });
    }, AI_AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [
    state.phase,
    state.currentPlayerId,
    state.currentBid?.quantity,
    state.currentBid?.face,
    state.roundNumber,
  ]);

  /* ----- Auto-advance after the user places a bid ----- */
  useEffect(() => {
    if (state.phase !== 'user_bid_placed') return;
    const timer = window.setTimeout(() => {
      dispatch({ type: 'continue_after_user_bid' });
    }, USER_BID_AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [state.phase, state.roundNumber]);

  /* ----- Derived data ----- */
  const players = state.seatOrder.map((id) => state.players[id]);
  const totalDice = selectTotalDiceInPlay(state);
  const activePlayers = selectActivePlayers(state);
  const isReveal = state.phase === 'reveal' || state.phase === 'game_over';
  const revealResult = state.revealResult;
  const bidderPlayer = revealResult ? state.players[revealResult.bidderId] : null;
  const challengerPlayer = revealResult
    ? state.players[revealResult.challengerId]
    : null;

  // The round opener is whoever's currently up before any bids are placed
  // (i.e. round_start / rolled phases with an empty bid history). Once
  // bidding begins this label disappears, and the active-player highlight
  // takes over for indicating whose turn it is.
  const roundIsFresh =
    state.currentBid === null &&
    Object.keys(state.lastBidByPlayer).length === 0 &&
    (state.phase === 'round_start' ||
      state.phase === 'rolled' ||
      state.phase === 'user_decision');
  const roundStarterId: PlayerId | null = roundIsFresh
    ? state.currentPlayerId
    : null;

  const latestBid: Bid | null = isReveal
    ? revealResult?.bid ?? null
    : state.currentBid;

  /* ----- In-card bet status ----- */
  // Who is currently calling "Liar!" — set during challenge_announced and
  // preserved through reveal/game_over via revealResult.challengerId.
  const challengerForCard: PlayerId | null =
    state.phase === 'challenge_announced'
      ? state.challengerId
      : state.phase === 'reveal' || state.phase === 'game_over'
        ? revealResult?.challengerId ?? null
        : null;

  function getBetForPlayer(p: Player): { status: BetStatus; bid?: Bid } {
    if (p.isOut) return { status: 'none' };

    // Liar callout takes precedence over showing the player's previous bid.
    if (challengerForCard === p.id) return { status: 'liar' };

    // The live bid on the table — currentBid persists through reveal until
    // the next round starts, so this also covers the bidder during the reveal.
    if (state.currentBid && state.currentBid.playerId === p.id) {
      return {
        status: 'live',
        bid: { quantity: state.currentBid.quantity, face: state.currentBid.face },
      };
    }

    // Otherwise show this player's most recent bid in the round (if any).
    const last = state.lastBidByPlayer[p.id];
    if (last) return { status: 'historical', bid: last };

    return { status: 'none' };
  }

  /* ----- Cup-lift logic ----- */
  function isCupLifted(p: Player): boolean {
    if (p.isOut) return false;
    if (state.phase === 'round_start') return false;
    if (isReveal) return true;
    return p.isUser;
  }

  /* ----- Active player highlight (for ring + scale) ----- */
  let activePlayerId: PlayerId | null = state.currentPlayerId;
  if (isReveal) {
    activePlayerId = state.challengerId;
  } else if (
    state.phase === 'user_decision' ||
    state.phase === 'user_raising' ||
    state.phase === 'user_bid_placed'
  ) {
    activePlayerId = 'you';
  }

  /* ----- Action handlers (just dispatch) ----- */
  // Note: 'continue_bid' and 'continue_after_user_bid' are dispatched
  // automatically by the auto-advance effects above, so they don't need
  // user-facing handlers anymore.
  const handleRoll = () => dispatch({ type: 'roll' });
  const handleContinueAfterRoll = () =>
    dispatch({ type: 'continue_after_roll' });
  const handleContinueAfterChallenge = () =>
    dispatch({ type: 'continue_after_challenge' });
  const handleCallLiar = () => dispatch({ type: 'user_call_liar' });
  const handleStartRaise = () => dispatch({ type: 'user_start_raise' });
  const handleUpdateDraft = (draft: Bid) =>
    dispatch({ type: 'user_update_draft', draft });
  const handleConfirmRaise = () => dispatch({ type: 'user_confirm_raise' });
  const handleCancelRaise = () => dispatch({ type: 'user_cancel_raise' });
  const handleNextRound = () => dispatch({ type: 'next_round' });
  const handlePlayAgain = () => dispatch({ type: 'play_again' });

  const winner = state.winnerId ? state.players[state.winnerId] : null;
  const showRaiseGuide =
    state.phase !== 'round_start' &&
    state.phase !== 'reveal' &&
    state.phase !== 'game_over';

  return (
    <section
      id="round-demo"
      className="relative py-20 sm:py-24"
      aria-labelledby="round-demo-title"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Hands-on Demo"
          title="Play a Demo Round"
          icon={<ScrollIcon className="h-3.5 w-3.5" />}
          description="Roll your dice, watch the other pirates bid, then decide whether to raise or call liar — over multiple rounds, until only one pirate has dice left."
        />
        <h2 id="round-demo-title" className="sr-only">
          Play a Demo Round
        </h2>

        <div className="mt-12 rounded-3xl border border-gold-500/25 bg-ocean-700/55 p-4 sm:p-8 backdrop-blur-sm">
          {/* Scoreboard */}
          <Scoreboard
            players={players}
            currentPlayerId={activePlayerId}
            lastBidByPlayer={state.lastBidByPlayer}
            totalDiceInPlay={totalDice}
            roundNumber={state.roundNumber}
          />

          {/* Stage */}
          <div className="relative mx-auto mt-6 w-full max-w-3xl sm:mt-8">
            <div className="relative aspect-[4/3] w-full">
              <div
                aria-hidden
                className="absolute inset-x-[6%] inset-y-[14%] rounded-[42%] border border-wood-700"
                style={{
                  background:
                    'repeating-linear-gradient(115deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 28px), radial-gradient(ellipse at 50% 40%, #6b4421 0%, #432711 60%, #2e1a0a 100%)',
                  boxShadow:
                    'inset 0 0 60px rgba(0,0,0,0.55), 0 30px 60px -20px rgba(0,0,0,0.65)',
                }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 h-1/2 w-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(244,162,97,0.35), rgba(244,162,97,0) 70%)',
                }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-gold-500/20"
              >
                <CompassIcon className="h-32 w-32 sm:h-40 sm:w-40 animate-spin-slow" />
              </div>

              {/* Clockwise turn-direction hint: rendered on the wooden
                  table itself so the play direction reads at a glance. */}
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[1]"
              >
                <div className="flex flex-col items-center gap-1 rounded-full border border-gold-500/40 bg-ocean-deep/80 px-3 py-1.5 shadow-[0_4px_18px_rgba(0,0,0,0.45)] backdrop-blur-sm">
                  <span className="font-heading text-[0.55rem] uppercase tracking-[0.22em] text-gold-300">
                    Turn order
                  </span>
                  <span className="flex items-center gap-1 font-heading text-[0.65rem] uppercase tracking-[0.18em] text-parchment-100">
                    <span aria-hidden className="text-gold-300">
                      ↻
                    </span>
                    Clockwise
                  </span>
                </div>
              </div>

              {players.map((p, idx) => (
                <PlayerSlot
                  key={p.id}
                  player={p}
                  cupLifted={isCupLifted(p)}
                  isReveal={isReveal}
                  revealPhase={state.revealPhase}
                  latestBid={latestBid}
                  active={activePlayerId === p.id}
                  bet={getBetForPlayer(p)}
                  seatNumber={idx + 1}
                  isStarter={roundStarterId === p.id}
                />
              ))}
            </div>
          </div>

          {/* Live state: reveal panel + winner screen + action panel.
             Sits directly below the table so the next prompt is the first
             thing the user sees after a click. */}
          <div className="mt-6 space-y-4 sm:mt-8">
            {(state.phase === 'reveal' || state.phase === 'game_over') &&
            revealResult &&
            bidderPlayer &&
            challengerPlayer ? (
              <RevealCountPanel
                result={revealResult}
                bidder={bidderPlayer}
                challenger={challengerPlayer}
                phase={state.revealPhase}
                showOutcome={state.revealPhase >= 4}
              />
            ) : null}

            {state.phase === 'game_over' && winner ? (
              <WinnerScreen
                winner={winner}
                onPlayAgain={handlePlayAgain}
                totalRounds={state.roundNumber}
              />
            ) : (
              <ActionPanel
                state={state}
                totalDiceInPlay={totalDice}
                onRoll={handleRoll}
                onContinueAfterRoll={handleContinueAfterRoll}
                onContinueAfterChallenge={handleContinueAfterChallenge}
                onCallLiar={handleCallLiar}
                onStartRaise={handleStartRaise}
                onUpdateDraft={handleUpdateDraft}
                onConfirmRaise={handleConfirmRaise}
                onCancelRaise={handleCancelRaise}
                onNextRound={handleNextRound}
              />
            )}
          </div>

          {/* Bid raise teaching strip — reference material, sits below the
             active prompt so it doesn't compete for attention. */}
          {showRaiseGuide ? (
            <div className="mt-6 sm:mt-8">
              <BidRaiseGuide />
            </div>
          ) : null}

          {/* Game log — always visible so users can review history */}
          <div className="mt-6 sm:mt-8">
            <GameLog log={state.log} />
          </div>

          <p className="mt-4 text-center text-xs text-parchment-200/60">
            Demo only — fully randomized dice, simple AI heuristics, no real
            stakes.{' '}
            <span className="text-parchment-200/40">
              Active pirates: {activePlayers.length}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
