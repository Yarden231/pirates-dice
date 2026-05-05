import { Link } from '../../router';
import {
  CompassIcon,
  DieIcon,
  LanternIcon,
  ScrollIcon,
} from '../icons/PirateIcons';

const PILLS = [
  { label: 'Last pirate with dice wins' },
  { label: '1s are jokers' },
  { label: '4 calls: Raise · Liar · Exact · Check' },
];

export function RulesHero() {
  return (
    <section
      id="rules-top"
      className="relative isolate overflow-hidden pt-20 pb-10 sm:pt-36 sm:pb-20"
    >
      {/* Backdrop */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 25% 0%, rgba(31,90,125,0.45), transparent 55%), radial-gradient(ellipse at 80% 30%, rgba(212,175,55,0.18), transparent 55%), linear-gradient(180deg, #07182a 0%, #0b2235 60%, #07182a 100%)',
          }}
        />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          <p className="eyebrow animate-rise">
            <ScrollIcon className="h-3.5 w-3.5" />
            Game Rules
          </p>

          <h1
            className="mt-4 font-display text-4xl leading-[1.05] text-parchment-50 animate-rise sm:mt-6 sm:text-6xl md:text-7xl"
            style={{
              animationDelay: '0.05s',
              textShadow:
                '0 2px 0 rgba(0,0,0,0.35), 0 18px 40px rgba(0,0,0,0.55)',
            }}
          >
            How to play{' '}
            <span
              className="bg-linear-to-b from-gold-300 via-gold-500 to-gold-700 bg-clip-text text-transparent"
              style={{ WebkitTextFillColor: 'transparent' }}
            >
              Pirate&rsquo;s Dice
            </span>
          </h1>

          <p
            className="mt-3 max-w-xl text-sm leading-relaxed text-parchment-200/85 animate-rise sm:mt-5 sm:text-lg"
            style={{ animationDelay: '0.2s' }}
          >
            A bluffing dice game where every bid covers the whole table,{' '}
            <strong>1s are jokers</strong>, and a single die in your cup
            can flip the round into a blind duel. The full rule book
            below is split into bite-sized sections — read straight
            through or jump to the part you need.
          </p>

          <ul
            className="mt-4 flex flex-wrap items-center gap-2 animate-rise sm:mt-7"
            style={{ animationDelay: '0.3s' }}
          >
            {PILLS.map((p) => (
              <li
                key={p.label}
                className="inline-flex items-center gap-2 rounded-full border border-gold-500/25 bg-ocean-700/60 px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-parchment-200/90 backdrop-blur-sm"
              >
                <span aria-hidden className="text-gold-400">
                  <CompassIcon className="h-3.5 w-3.5" />
                </span>
                {p.label}
              </li>
            ))}
          </ul>

          <div
            className="mt-5 flex flex-wrap items-center gap-2 animate-rise sm:mt-8 sm:gap-3"
            style={{ animationDelay: '0.4s' }}
          >
            <a
              href="#goal"
              className="btn-primary text-sm sm:text-base"
            >
              Start the rule book
              <span aria-hidden>↓</span>
            </a>
            <Link
              to="/"
              hash="round-demo"
              className="btn-secondary text-sm sm:text-base"
            >
              <LanternIcon className="h-4 w-4" />
              Try the live demo
            </Link>
            <Link
              to="/"
              className="font-heading text-sm uppercase tracking-[0.2em] text-parchment-200 underline-offset-4 transition-colors hover:text-gold-400 hover:underline"
            >
              ← Back home
            </Link>
          </div>
        </div>

        <div
          className="lg:col-span-5 animate-rise"
          style={{ animationDelay: '0.25s' }}
        >
          <RulesHeroIllustration />
        </div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-b from-transparent to-ocean-deep"
      />
    </section>
  );
}

function RulesHeroIllustration() {
  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[260px] sm:max-w-[420px]"
      aria-hidden
    >
      <div
        className="absolute inset-0 rounded-full opacity-80 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(244,162,97,0.4), rgba(244,162,97,0.05) 55%, transparent 70%)',
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center text-gold-500/15">
        <CompassIcon className="h-[110%] w-[110%] animate-spin-slow" />
      </div>

      {/* Six floating dice — one for each step */}
      {[
        { v: 5 as const, x: '8%', y: '12%', size: 76, delay: '0s' },
        { v: 3 as const, x: '60%', y: '6%', size: 64, delay: '-0.6s' },
        { v: 1 as const, x: '74%', y: '40%', size: 72, delay: '-1.4s' },
        { v: 4 as const, x: '14%', y: '52%', size: 64, delay: '-2.2s' },
        { v: 6 as const, x: '46%', y: '68%', size: 72, delay: '-3s' },
        { v: 2 as const, x: '24%', y: '84%', size: 56, delay: '-3.8s' },
      ].map((d, idx) => (
        <div
          key={idx}
          className="absolute animate-float"
          style={{
            left: d.x,
            top: d.y,
            animationDelay: d.delay,
          }}
        >
          <DieIcon value={d.v} size={d.size} className="drop-shadow-2xl" />
          {d.v === 1 ? (
            <span
              aria-hidden
              className="absolute -top-2 -right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-gold-500 text-xs font-bold text-ocean-deep ring-2 ring-ocean-deep"
            >
              ★
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}
