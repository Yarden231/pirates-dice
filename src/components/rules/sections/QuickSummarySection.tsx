import type { ReactNode } from 'react';
import { Link } from '../../../router';
import { BidPill } from '../../ui/BidPill';
import {
  CheckIcon,
  CompassIcon,
  CrossedSwordsIcon,
  CupIcon,
  DieIcon,
  EyeIcon,
  FlagIcon,
  LanternIcon,
  ScrollIcon,
  ShipWheelIcon,
  SkullIcon,
} from '../../icons/PirateIcons';
import { RuleSection } from '../RuleSection';

interface SummaryItem {
  icon: ReactNode;
  label: string;
  detail: ReactNode;
}

const ITEMS: SummaryItem[] = [
  {
    icon: <ShipWheelIcon className="h-4 w-4" />,
    label: 'Setup',
    detail: <>Each pirate: 1 cup, 5 dice. Roll in secret.</>,
  },
  {
    icon: <ScrollIcon className="h-4 w-4" />,
    label: 'Bid',
    detail: (
      <>
        Quantity × face across <em>the whole table</em>.
      </>
    ),
  },
  {
    icon: <CrossedSwordsIcon className="h-4 w-4" />,
    label: 'Raise',
    detail: <>More dice, or same quantity + higher face.</>,
  },
  {
    icon: <DieIcon value={1} size={18} />,
    label: 'Switching to / off 1s',
    detail: (
      <>
        To 1s: at least <strong>ceil(qty ÷ 2)</strong>. Off 1s:{' '}
        <strong>×2</strong>.
      </>
    ),
  },
  {
    icon: <LanternIcon className="h-4 w-4" />,
    label: 'Joker',
    detail: <>1s count as the bid face when revealed.</>,
  },
  {
    icon: <CrossedSwordsIcon className="h-4 w-4" />,
    label: 'Liar',
    detail: <>Bid stands → challenger −1; bluffed → bidder −1.</>,
  },
  {
    icon: <EyeIcon className="h-4 w-4" />,
    label: 'Exact / Bull',
    detail: (
      <>
        Exactly right &amp; <strong>&lt;5 dice</strong> → +1; off → −1.
      </>
    ),
  },
  {
    icon: <CupIcon className="h-4 w-4" />,
    label: 'Check',
    detail: (
      <>
        Once / round, <strong>5 dice only</strong>, all-different or 2+3.
      </>
    ),
  },
  {
    icon: <LanternIcon className="h-4 w-4" />,
    label: 'Blind Round',
    detail: (
      <>
        Trigger: 1-die pirate. No peeks. Only Raise / Liar.
      </>
    ),
  },
  {
    icon: <FlagIcon className="h-4 w-4" />,
    label: 'Win',
    detail: <>Last pirate with dice wins the table.</>,
  },
];

/** Pinnable cheat sheet on parchment, replacing the legacy CheatSheet. */
export function QuickSummarySection() {
  return (
    <RuleSection
      id="summary"
      index={12}
      eyebrow="Quick summary"
      title="The whole rule book on a napkin"
      icon={<CompassIcon className="h-3.5 w-3.5" />}
      layout="none"
      body={
        <div className="space-y-4">
          <p>
            Every rule on this page, condensed. Pin it in your head and
            you&rsquo;re ready for your first table.
          </p>

          <div className="parchment parchment-stained rounded-[24px] p-4 sm:p-6">
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {ITEMS.map((item, idx) => (
                <li
                  key={item.label}
                  className="flex items-start gap-3 rounded-2xl border border-burgundy-500/15 bg-parchment-200/40 px-3.5 py-3 transition-colors hover:bg-parchment-200/65"
                >
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-500 text-ocean-deep ring-2 ring-gold-700/40">
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-heading text-[0.78rem] uppercase tracking-[0.16em] text-burgundy-700">
                      <span className="opacity-80">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{item.label}</span>
                      <span className="text-burgundy-700/60">
                        {item.icon}
                      </span>
                    </p>
                    <p className="mt-1 font-parchment text-[0.98rem] leading-snug text-parchment-800">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-700/40 bg-emerald-100/50 p-4 text-parchment-800">
              <div className="flex items-center gap-3">
                <BidPill quantity={5} face={4} size="sm" variant="valid" />
                <p className="text-sm">
                  Three 4s + two wild 1s = five 4s. The bid stands.
                </p>
              </div>
              <p className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-emerald-900/80">
                Hold the rule
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/" hash="round-demo" className="btn-primary">
              <ShipWheelIcon className="h-4 w-4" />
              Try the live demo
            </Link>
            <Link to="/" hash="play-modes" className="btn-secondary">
              <SkullIcon className="h-4 w-4" />
              Pick a play mode
            </Link>
          </div>
        </div>
      }
    />
  );
}
