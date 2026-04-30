import type { ReactNode } from 'react';
import {
  CompassIcon,
  CrossedSwordsIcon,
  CupIcon,
  EyeIcon,
  ScrollIcon,
} from '../../icons/PirateIcons';

interface Branch {
  label: string;
  outcome: string;
  icon: ReactNode;
  tone: 'gold' | 'burgundy' | 'emerald' | 'lantern';
}

const BRANCHES: Branch[] = [
  {
    label: 'Raise',
    outcome: 'Bid higher · turn passes',
    icon: <CrossedSwordsIcon className="h-4 w-4" />,
    tone: 'gold',
  },
  {
    label: 'Liar',
    outcome: 'Cups lift · reveal',
    icon: <ScrollIcon className="h-4 w-4" />,
    tone: 'burgundy',
  },
  {
    label: 'Exact / Bull',
    outcome: 'Cups lift · reveal',
    icon: <EyeIcon className="h-4 w-4" />,
    tone: 'emerald',
  },
  {
    label: 'Check',
    outcome: 'Once / round · turn passes',
    icon: <CupIcon className="h-4 w-4" />,
    tone: 'lantern',
  },
];

const TONE: Record<Branch['tone'], string> = {
  gold: 'border-gold-500/55 bg-gold-500/10 text-gold-200',
  burgundy: 'border-burgundy-500/55 bg-burgundy-700/15 text-burgundy-200',
  emerald: 'border-emerald-500/55 bg-emerald-500/10 text-emerald-200',
  lantern: 'border-lantern/55 bg-lantern/10 text-lantern',
};

const PIP_TONE: Record<Branch['tone'], string> = {
  gold: 'bg-gold-500 text-ocean-deep',
  burgundy: 'bg-burgundy-500 text-parchment-50',
  emerald: 'bg-emerald-500 text-ocean-deep',
  lantern: 'bg-lantern text-ocean-deep',
};

/**
 * Compact "your turn" decision diagram.
 *
 * Renders a top "Your turn" capsule, four branch cards (one per legal
 * action), and an outcome footer. Pure HTML/CSS so it scales cleanly
 * with no chart dependency.
 */
export function ActionFlowDiagram() {
  return (
    <div className="flex w-full flex-col items-stretch gap-4">
      <div className="flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/60 bg-ocean-deep/70 px-4 py-1.5 font-heading text-xs uppercase tracking-[0.22em] text-gold-200 shadow-[0_0_18px_-8px_rgba(212,175,55,0.55)]">
          <CompassIcon className="h-3.5 w-3.5" />
          Your turn
        </span>
      </div>

      <div aria-hidden className="relative h-3">
        <span className="absolute left-1/2 top-0 block h-full w-px -translate-x-1/2 bg-gold-500/40" />
      </div>

      <ul className="grid gap-2.5 sm:grid-cols-2">
        {BRANCHES.map((branch) => (
          <li key={branch.label}>
            <div
              className={[
                'flex items-center gap-3 rounded-2xl border px-3 py-2.5',
                TONE[branch.tone],
              ].join(' ')}
            >
              <span
                aria-hidden
                className={[
                  'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 ring-current/30',
                  PIP_TONE[branch.tone],
                ].join(' ')}
              >
                {branch.icon}
              </span>
              <div className="min-w-0">
                <p className="font-heading text-sm uppercase tracking-[0.16em]">
                  {branch.label}
                </p>
                <p className="text-xs text-parchment-200/85">
                  {branch.outcome}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <p className="text-center font-heading text-[0.65rem] uppercase tracking-[0.22em] text-parchment-200/70">
        One of these every turn — never a pass
      </p>
    </div>
  );
}
