import { CupVisual } from '../../ui/CupVisual';
import { BidPill } from '../../ui/BidPill';
import {
  CrossedSwordsIcon,
  EyeIcon,
  LanternIcon,
  ScrollIcon,
} from '../../icons/PirateIcons';

interface ChipProps {
  tone: 'emerald' | 'burgundy' | 'gold';
  icon: React.ReactNode;
  label: string;
}

function Chip({ tone, icon, label }: ChipProps) {
  const styles = {
    emerald: 'border-emerald-500/45 bg-emerald-500/10 text-emerald-200',
    burgundy: 'border-burgundy-500/45 bg-burgundy-700/15 text-burgundy-200',
    gold: 'border-gold-500/45 bg-gold-500/10 text-gold-200',
  } as const;
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-heading text-[0.65rem] uppercase tracking-[0.18em]',
        styles[tone],
      ].join(' ')}
    >
      <span aria-hidden>{icon}</span>
      {label}
    </span>
  );
}

/**
 * Highlighted illustration for the Blind Round:
 *  - A closed cup with a glowing question-mark "die" floating above it.
 *  - A `BidPill` showing "5 × ?" so first-time readers can see the bid
 *    shape without picking a face.
 *  - Three chips summarizing the rule deltas (no peek, only Raise/Liar,
 *    no Exact/Bull).
 */
export function BlindRoundVisual() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="relative flex h-44 items-end justify-center">
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-6 -z-10 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(244,162,97,0.45), rgba(244,162,97,0) 70%)',
          }}
        />
        <CupVisual size={120} glow />
        <div
          aria-hidden
          className="absolute left-1/2 top-2 -translate-x-1/2"
        >
          <div className="relative">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold-500/55 bg-parchment-100/95 font-display text-3xl text-burgundy-700 shadow-[0_0_22px_-4px_rgba(244,162,97,0.85)]"
              style={{ filter: 'drop-shadow(0 0 8px rgba(244,162,97,0.6))' }}
            >
              ?
            </div>
            <span
              aria-hidden
              className="absolute -top-1.5 -right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-gold-500 text-[0.6rem] font-bold text-ocean-deep ring-2 ring-ocean-deep"
            >
              ★
            </span>
          </div>
        </div>
      </div>

      <p className="text-center font-heading text-[0.7rem] uppercase tracking-[0.22em] text-parchment-200/80">
        Bid format becomes…
      </p>

      <div className="flex items-center gap-3">
        <span className="inline-flex items-center rounded-full border border-parchment-300/30 bg-parchment-100/95 px-3 py-1.5 font-heading text-lg text-burgundy-700">
          5 × ?
        </span>
        <span aria-hidden className="text-gold-300">
          ↔
        </span>
        <BidPill quantity={5} face={4} size="sm" variant="parchment" />
      </div>

      <p className="text-center text-xs text-parchment-200/85">
        &ldquo;Five of <em>these</em>&rdquo; — the face is whatever the
        single-die pirate rolled, revealed only at the end.
      </p>

      <ul className="flex flex-wrap items-center justify-center gap-2">
        <Chip
          tone="burgundy"
          icon={<EyeIcon className="h-3 w-3" />}
          label="Nobody peeks"
        />
        <Chip
          tone="emerald"
          icon={<CrossedSwordsIcon className="h-3 w-3" />}
          label="Only Raise or Liar"
        />
        <Chip
          tone="gold"
          icon={<LanternIcon className="h-3 w-3" />}
          label="No Exact / Bull"
        />
        <Chip
          tone="gold"
          icon={<ScrollIcon className="h-3 w-3" />}
          label="Trigger: 1-die pirate"
        />
      </ul>
    </div>
  );
}
