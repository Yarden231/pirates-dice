import { useMemo, useState } from 'react';
import { SectionTitle } from '../ui/SectionTitle';
import { BidPill } from '../ui/BidPill';
import {
  CheckIcon,
  CrossedSwordsIcon,
  DieIcon,
  LanternIcon,
} from '../icons/PirateIcons';

type Face = 1 | 2 | 3 | 4 | 5 | 6;

const FACE_OPTIONS: Face[] = [2, 3, 4, 5, 6];

// A fixed-but-variety table the user is "investigating". 1s appear so the
// wild rule is interesting; the rest are spread across faces so picking
// a different face shows a meaningfully different total.
const TABLE_DICE: Face[] = [4, 4, 4, 1, 1, 5, 6, 2, 3, 5];

interface WildcardInteractiveProps {
  className?: string;
  /**
   * When true, render only the inner card (no outer section padding,
   * no section title). Used by the rules page where the parent
   * RuleSection already provides the heading.
   */
  embedded?: boolean;
}

/**
 * Interactive demo that lets the user pick a face. Two counts then
 * update live: how many of that face are on the table, and how many
 * once the wildcards are added in. The whole point is to make "1s are
 * wild" tangible, not just a sentence to remember.
 */
export function WildcardInteractive({
  className = '',
  embedded = false,
}: WildcardInteractiveProps) {
  const [face, setFace] = useState<Face>(4);

  const stats = useMemo(() => {
    const matching = TABLE_DICE.filter((d) => d === face).length;
    const wilds = TABLE_DICE.filter((d) => d === 1).length;
    return {
      matching,
      wilds,
      total: matching + wilds,
    };
  }, [face]);

  const card = (
    <div className={['relative', embedded ? 'pt-5 sm:pt-6' : 'mt-8 sm:mt-12'].join(' ')}>
      <div
        aria-hidden
        className="absolute -top-5 left-1/2 z-10 -translate-x-1/2 text-lantern animate-flicker sm:-top-6"
      >
        <LanternIcon className="h-8 w-8 sm:h-10 sm:w-10" />
      </div>

      <div
        className={[
          'lantern-glow rounded-3xl border border-gold-500/30 bg-ocean-700/70 backdrop-blur-sm',
          embedded ? 'p-4 sm:p-7' : 'p-4 sm:p-10',
        ].join(' ')}
      >
        {/* Face picker */}
        <div className="flex flex-col items-center gap-3">
          <p className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-parchment-200/80">
            I&rsquo;m bidding on…
          </p>
          <div
            role="radiogroup"
            aria-label="Pick a face to count"
            className="flex flex-wrap justify-center gap-2"
          >
            {FACE_OPTIONS.map((f) => {
              const active = f === face;
              return (
                <button
                  key={f}
                  role="radio"
                  aria-checked={active}
                  type="button"
                  onClick={() => setFace(f)}
                  className={[
                    'group relative flex items-center justify-center rounded-xl p-1 transition-all',
                    active
                      ? 'bg-gold-500/20 ring-2 ring-gold-400 shadow-[0_0_22px_-6px_rgba(212,175,55,0.7)]'
                      : 'bg-ocean-deep/40 ring-1 ring-parchment-300/15 hover:ring-gold-400/60',
                  ].join(' ')}
                >
                  <span className="hidden sm:inline-flex">
                    <DieIcon value={f} size={48} />
                  </span>
                  <span className="inline-flex sm:hidden">
                    <DieIcon value={f} size={32} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Table reveal */}
        <div className="mt-5 rounded-2xl border border-parchment-300/15 bg-ocean-deep/40 p-3 sm:mt-8 sm:p-6">
          <p className="text-center font-heading text-[0.65rem] uppercase tracking-[0.18em] text-parchment-200/70 sm:text-xs sm:tracking-[0.22em]">
            The reveal — every cup is up
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:mt-4 sm:gap-2">
            {TABLE_DICE.map((die, idx) => {
              const isMatch = die === face;
              const isWild = die === 1;
              const highlighted = isMatch || isWild;

              return (
                <div key={idx} className="relative">
                  <div
                    className={[
                      'rounded-lg p-0.5 transition-all',
                      isMatch
                        ? 'bg-emerald-500/35 ring-2 ring-emerald-400 shadow-[0_0_16px_-4px_rgba(52,211,153,0.55)]'
                        : isWild
                          ? 'bg-gold-500/30 ring-2 ring-gold-400 shadow-[0_0_16px_-4px_rgba(212,175,55,0.65)]'
                          : 'opacity-50 ring-1 ring-parchment-300/10',
                    ].join(' ')}
                  >
                    <span className="hidden sm:inline-flex">
                      <DieIcon value={die} size={44} />
                    </span>
                    <span className="inline-flex sm:hidden">
                      <DieIcon value={die} size={28} />
                    </span>
                  </div>
                  {isWild ? (
                    <span
                      aria-hidden
                      className="absolute -top-1.5 -right-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-gold-500 text-[0.55rem] font-bold text-ocean-deep ring-2 ring-ocean-deep"
                    >
                      ★
                    </span>
                  ) : null}
                  {/* Status label below for screen readers */}
                  <span className="sr-only">
                    {isMatch
                      ? `Die showing ${die} — matches the bid face`
                      : isWild
                        ? 'Die showing 1 — wildcard'
                        : `Die showing ${die}`}
                  </span>
                  {highlighted ? (
                    <span
                      aria-hidden
                      className="mt-1 block text-center font-heading text-[0.6rem] uppercase tracking-[0.2em] text-parchment-200/80"
                    >
                      {isWild ? 'wild' : 'match'}
                    </span>
                  ) : (
                    <span aria-hidden className="mt-1 block h-3" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Counts */}
        <div className="mt-4 grid gap-2 sm:mt-6 sm:gap-3 sm:grid-cols-3">
          <CountCard
            label={`${face}s on the table`}
            value={stats.matching}
            accent="emerald"
          />
          <CountCard
            label="Wild 1s"
            value={stats.wilds}
            accent="gold"
          />
          <CountCard
            label={`Counts as ${face}s`}
            value={stats.total}
            accent="primary"
            emphasized
          />
        </div>

        {/* Equation */}
        <p className="mt-4 text-center font-heading text-sm text-parchment-100 sm:mt-6 sm:text-lg">
          <span className="text-emerald-300">
            {stats.matching} {face}s
          </span>
          {' + '}
          <span className="text-gold-300">{stats.wilds} wild 1s</span>
          {' = '}
          <strong className="text-parchment-50">
            {stats.total} {face}s
          </strong>
        </p>

        {/* Bid verdict */}
        <BidVerdict total={stats.total} face={face} />
      </div>
    </div>
  );

  if (embedded) {
    return <div className={className}>{card}</div>;
  }

  return (
    <section
      id="wildcard"
      className={['relative py-20 sm:py-24', className].join(' ')}
      aria-labelledby="wildcard-title"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="The Twist"
          title="Ones are wild"
          icon={<LanternIcon className="h-3.5 w-3.5" />}
          description="Pick a face below. Watch how the table's count changes once 1s are counted as wildcards."
        />
        <h2 id="wildcard-title" className="sr-only">
          Ones are wild
        </h2>
        {card}
      </div>
    </section>
  );
}

interface CountCardProps {
  label: string;
  value: number;
  accent: 'emerald' | 'gold' | 'primary';
  emphasized?: boolean;
}

function CountCard({ label, value, accent, emphasized }: CountCardProps) {
  const ACCENT = {
    emerald: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
    gold: 'border-gold-500/40 bg-gold-500/10 text-gold-300',
    primary:
      'border-parchment-200/30 bg-parchment-100/10 text-parchment-50',
  } as const;

  return (
    <div
      className={[
        'flex items-center justify-between rounded-xl border px-3 py-2 sm:px-4 sm:py-3',
        ACCENT[accent],
        emphasized ? 'shadow-[0_0_24px_-6px_rgba(212,175,55,0.45)]' : '',
      ].join(' ')}
    >
      <p className="font-heading text-[0.62rem] uppercase tracking-[0.16em] opacity-90 sm:text-[0.72rem] sm:tracking-[0.18em]">
        {label}
      </p>
      <p
        className={[
          'font-display tabular-nums',
          emphasized ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  );
}

interface BidVerdictProps {
  total: number;
  face: Face;
}

/**
 * Shows two scenarios as a learning shortcut:
 * - A bid the table can support given the wild count → valid
 * - A bid one too high → invalid
 *
 * Anchors the abstract count to a concrete "did this bid stand?" outcome.
 */
function BidVerdict({ total, face }: BidVerdictProps) {
  const valid = total;
  const tooMany = total + 1;

  return (
    <div className="mt-4 grid gap-2 sm:mt-6 sm:gap-3 sm:grid-cols-2">
      <div className="rounded-2xl border border-emerald-700/40 bg-emerald-100/15 p-3 sm:p-4">
        <p className="flex items-center gap-2 font-heading text-[0.62rem] uppercase tracking-[0.18em] text-emerald-300 sm:text-[0.7rem] sm:tracking-[0.22em]">
          <CheckIcon className="h-3.5 w-3.5" />
          Valid bid
        </p>
        <div className="mt-1.5 flex items-center gap-2 text-parchment-100 sm:mt-2">
          <BidPill quantity={valid} face={face} size="sm" variant="valid" />
          <span className="text-xs sm:text-sm">stands on this reveal.</span>
        </div>
      </div>
      <div className="rounded-2xl border border-burgundy-500/40 bg-burgundy-900/15 p-3 sm:p-4">
        <p className="flex items-center gap-2 font-heading text-[0.62rem] uppercase tracking-[0.18em] text-burgundy-300 sm:text-[0.7rem] sm:tracking-[0.22em]">
          <CrossedSwordsIcon className="h-3.5 w-3.5" />
          One too many
        </p>
        <div className="mt-1.5 flex items-center gap-2 text-parchment-100 sm:mt-2">
          <BidPill quantity={tooMany} face={face} size="sm" variant="invalid" />
          <span className="text-xs sm:text-sm">would lose to &ldquo;Liar.&rdquo;</span>
        </div>
      </div>
    </div>
  );
}
