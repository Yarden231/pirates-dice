import { Link } from '../../router';
import { SectionTitle } from '../ui/SectionTitle';
import { BidPill } from '../ui/BidPill';
import {
  CheckIcon,
  CrossedSwordsIcon,
  DieIcon,
  LanternIcon,
  ScrollIcon,
  ShipWheelIcon,
  SkullIcon,
} from '../icons/PirateIcons';

interface Item {
  icon: React.ReactNode;
  label: string;
  detail: React.ReactNode;
}

const ITEMS: Item[] = [
  {
    icon: <ShipWheelIcon className="h-4 w-4" />,
    label: 'Setup',
    detail: <>Each pirate: 1 cup, 5 dice.</>,
  },
  {
    icon: <DieIcon value={3} size={18} />,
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
    icon: <ScrollIcon className="h-4 w-4" />,
    label: 'Or call “Liar”',
    detail: <>Reveal — count matching face plus all 1s.</>,
  },
  {
    icon: <LanternIcon className="h-4 w-4" />,
    label: '1s are wild',
    detail: <>They count as any face when a bid is checked.</>,
  },
  {
    icon: <SkullIcon className="h-4 w-4" />,
    label: 'Lose, sail on',
    detail: <>Loser of the call sets aside one die. Last pirate wins.</>,
  },
];

export function CheatSheet() {
  return (
    <section
      id="cheat-sheet"
      className="relative py-20 sm:py-24"
      aria-labelledby="cheat-sheet-title"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Cheat Sheet"
          title="The whole game on a napkin"
          icon={<ScrollIcon className="h-3.5 w-3.5" />}
          description="Six lines. Pin them in your head and you're ready for your first table."
        />
        <h2 id="cheat-sheet-title" className="sr-only">
          Cheat sheet
        </h2>

        <div className="parchment parchment-stained mt-12 rounded-[28px] p-6 sm:p-10">
          <ul className="grid gap-3 sm:grid-cols-2">
            {ITEMS.map((item, idx) => (
              <li
                key={item.label}
                className="flex items-start gap-3 rounded-2xl border border-burgundy-500/15 bg-parchment-200/40 px-4 py-3 transition-colors hover:bg-parchment-200/70"
              >
                <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-500 text-ocean-deep ring-2 ring-gold-700/40">
                  <CheckIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-heading text-sm uppercase tracking-[0.18em] text-burgundy-700">
                    <span className="opacity-80">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{item.label}</span>
                    <span className="text-burgundy-700/60">{item.icon}</span>
                  </p>
                  <p className="mt-1 font-parchment text-[1.02rem] leading-snug text-parchment-800">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-700/40 bg-emerald-100/50 p-4 text-parchment-800 sm:p-5">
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

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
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
    </section>
  );
}
