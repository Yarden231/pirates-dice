import { Link } from '../../router';
import { SectionTitle } from '../ui/SectionTitle';
import { BidPill } from '../ui/BidPill';
import {
  CrossedSwordsIcon,
  CupIcon,
  DieIcon,
  LanternIcon,
  ScrollIcon,
} from '../icons/PirateIcons';

interface Highlight {
  icon: React.ReactNode;
  label: string;
  hint: string;
}

const HIGHLIGHTS: Highlight[] = [
  {
    icon: <CupIcon className="h-5 w-5" />,
    label: 'Roll in secret',
    hint: '5 dice under your cup',
  },
  {
    icon: <ScrollIcon className="h-5 w-5" />,
    label: 'Bid the total',
    hint: '"Three 4s" across the table',
  },
  {
    icon: <CrossedSwordsIcon className="h-5 w-5" />,
    label: 'Raise or call',
    hint: 'Out-bluff or call "Liar!"',
  },
  {
    icon: <LanternIcon className="h-5 w-5" />,
    label: '1s are wild',
    hint: 'They count as any face',
  },
];

/**
 * Compact teaser for the rules page.
 *
 * Stays short on purpose: the landing page should sell the game and
 * funnel curious visitors over to /rules where the full, interactive
 * walkthrough lives.
 */
export function RulesTeaserSection() {
  return (
    <section
      id="rules-teaser"
      className="relative py-20 sm:py-24"
      aria-labelledby="rules-teaser-title"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="The Rules"
          title="Learn it in 60 seconds"
          icon={<ScrollIcon className="h-3.5 w-3.5" />}
          description="A bluffing game with one twist: 1s are wild. The full interactive walkthrough lives one click away."
        />
        <h2 id="rules-teaser-title" className="sr-only">
          Learn the rules in 60 seconds
        </h2>

        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-5">
          {/* Highlights */}
          <div className="lg:col-span-3">
            <ul className="grid gap-3 sm:grid-cols-2">
              {HIGHLIGHTS.map((h) => (
                <li
                  key={h.label}
                  className="flex items-start gap-3 rounded-2xl border border-gold-500/20 bg-ocean-700/55 px-4 py-4 backdrop-blur-sm"
                >
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400 ring-1 ring-gold-400/40">
                    {h.icon}
                  </span>
                  <div>
                    <p className="font-heading text-base text-parchment-50">
                      {h.label}
                    </p>
                    <p className="text-sm text-parchment-200/80">{h.hint}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/rules"
                className="btn-primary text-sm sm:text-base"
              >
                <ScrollIcon className="h-4 w-4" />
                Read the full rules
                <span aria-hidden>→</span>
              </Link>
              <Link
                to="/rules"
                hash="raise-quiz"
                className="font-heading text-sm uppercase tracking-[0.2em] text-parchment-200 underline-offset-4 transition-colors hover:text-gold-400 hover:underline"
              >
                Try the raise quiz
              </Link>
            </div>
          </div>

          {/* Visual: bid example with wildcard count */}
          <div className="lg:col-span-2">
            <div className="parchment parchment-stained relative h-full rounded-3xl p-6 sm:p-7">
              <p className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-burgundy-700">
                Quick example
              </p>
              <p className="mt-2 font-display text-2xl text-parchment-800">
                Why bids feel bolder
              </p>

              <div className="mt-5 flex items-center gap-3">
                <BidPill quantity={5} face={4} size="md" variant="highlight" />
                <span className="text-sm text-parchment-700/85">
                  Player bids
                </span>
              </div>

              <p className="mt-5 text-sm text-parchment-800/90">
                On reveal:
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <DieIcon value={4} size={32} />
                <DieIcon value={4} size={32} />
                <DieIcon value={4} size={32} />
                <span className="px-1 font-heading text-sm text-parchment-700">+</span>
                <div className="relative">
                  <DieIcon value={1} size={32} />
                  <span
                    aria-hidden
                    className="absolute -top-1.5 -right-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-gold-500 text-[0.6rem] font-bold text-ocean-deep ring-2 ring-parchment-100"
                  >
                    ★
                  </span>
                </div>
                <div className="relative">
                  <DieIcon value={1} size={32} />
                  <span
                    aria-hidden
                    className="absolute -top-1.5 -right-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-gold-500 text-[0.6rem] font-bold text-ocean-deep ring-2 ring-parchment-100"
                  >
                    ★
                  </span>
                </div>
              </div>

              <p className="mt-4 rounded-xl border border-emerald-700/40 bg-emerald-100/60 px-3 py-2 text-sm text-emerald-900">
                Three 4s + two wild 1s ={' '}
                <strong>five 4s.</strong> The bid stands.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
