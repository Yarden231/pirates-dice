import { Link } from '../../router';
import {
  CompassIcon,
  DieIcon,
  ScrollIcon,
  ShipWheelIcon,
  SkullIcon,
} from '../icons/PirateIcons';

const handlePlayFriends = () => {
  // eslint-disable-next-line no-alert
  alert('Creating a private table — invite your crew!');
};

const handleAgent = () => {
  // eslint-disable-next-line no-alert
  alert('The AI agent is sharpening its bluffs…');
};

const FEATURE_BADGES = [
  { label: 'Online Multiplayer', icon: <ShipWheelIcon className="h-3.5 w-3.5" /> },
  { label: 'Play vs AI Agent', icon: <SkullIcon className="h-3.5 w-3.5" /> },
  { label: 'Interactive Rule Demo', icon: <ScrollIcon className="h-3.5 w-3.5" /> },
];

/**
 * Dice cup illustration: a wooden cup with three floating dice spilling out.
 * Built with layered divs + the DieIcon SVG so the whole thing is responsive
 * and recolors with the rest of the theme.
 */
function DiceCupIllustration() {
  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[280px] sm:max-w-[460px]"
      aria-hidden
    >
      {/* Soft lantern halo behind the cup */}
      <div
        className="absolute inset-0 rounded-full opacity-80 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 50% 55%, rgba(244,162,97,0.4), rgba(244,162,97,0.05) 55%, transparent 70%)',
        }}
      />

      {/* Compass watermark behind everything */}
      <div className="absolute inset-0 flex items-center justify-center text-gold-500/15">
        <CompassIcon className="h-[110%] w-[110%] animate-spin-slow" />
      </div>

      {/* Floating dice */}
      <div className="absolute left-[6%] top-[8%] animate-float">
        <DieIcon value={5} size={86} className="drop-shadow-2xl" />
      </div>
      <div
        className="absolute right-[8%] top-[18%] animate-float-slow"
        style={{ animationDelay: '-1.5s' }}
      >
        <DieIcon value={3} size={72} className="drop-shadow-2xl" />
      </div>
      <div
        className="absolute right-[18%] top-[44%] animate-float"
        style={{ animationDelay: '-3s' }}
      >
        <DieIcon value={1} size={64} className="drop-shadow-2xl" />
      </div>

      {/* Wooden dice cup */}
      <div className="absolute inset-x-[18%] bottom-[6%] top-[40%]">
        <div
          className="absolute inset-x-0 bottom-0 h-[80%] rounded-b-[42%] rounded-t-[18px] border border-wood-700 shadow-[0_30px_50px_-20px_rgba(0,0,0,0.7)]"
          style={{
            background:
              'repeating-linear-gradient(90deg, rgba(0,0,0,0.22) 0 2px, transparent 2px 38px), linear-gradient(180deg, #6b4421 0%, #432711 100%)',
          }}
        />
        {/* Cup rim */}
        <div
          className="absolute inset-x-[-3%] top-[14%] h-7 rounded-full border border-wood-700"
          style={{
            background: 'linear-gradient(180deg, #7a4d27, #432711)',
            boxShadow:
              'inset 0 4px 6px rgba(0,0,0,0.45), 0 4px 12px rgba(0,0,0,0.35)',
          }}
        />
        {/* Inner shadow */}
        <div
          className="absolute inset-x-[2%] top-[18%] h-3 rounded-full"
          style={{ background: 'rgba(0,0,0,0.55)' }}
        />
        {/* Gold band */}
        <div
          className="absolute inset-x-[-1%] top-[55%] h-2 rounded-full"
          style={{
            background:
              'linear-gradient(180deg, #f4d27a, #b8860b 60%, #6b4a1f)',
          }}
        />
      </div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative isolate overflow-hidden pt-20 pb-12 sm:pt-36 sm:pb-32"
    >
      {/* Animated ocean backdrop */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 25% 0%, rgba(31,90,125,0.45), transparent 55%), radial-gradient(ellipse at 80% 30%, rgba(139,30,46,0.18), transparent 55%), linear-gradient(180deg, #07182a 0%, #0b2235 60%, #07182a 100%)',
          }}
        />
        {/* Subtle wave streaks */}
        <svg
          viewBox="0 0 1440 700"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-30"
        >
          <defs>
            <linearGradient id="hero-wave" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(212,175,55,0)" />
              <stop offset="50%" stopColor="rgba(212,175,55,0.35)" />
              <stop offset="100%" stopColor="rgba(212,175,55,0)" />
            </linearGradient>
          </defs>
          {[180, 280, 380, 480, 580].map((y, i) => (
            <path
              key={y}
              d={`M0 ${y} Q 240 ${y - 30 + i * 4} 480 ${y} T 960 ${y} T 1440 ${y}`}
              stroke="url(#hero-wave)"
              strokeWidth={i === 2 ? 1.6 : 1}
              fill="none"
            />
          ))}
        </svg>
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Copy */}
        <div className="lg:col-span-7">
          <p className="eyebrow animate-rise">
            <span aria-hidden>☠</span>
            Bluff. Bid. Outwit your crew.
          </p>

          <h1
            className="mt-4 font-display text-4xl leading-[1.02] tracking-tight text-parchment-50 animate-rise sm:mt-6 sm:text-6xl md:text-7xl lg:text-[5.5rem]"
            style={{
              animationDelay: '0.05s',
              textShadow:
                '0 2px 0 rgba(0,0,0,0.35), 0 18px 40px rgba(0,0,0,0.55)',
            }}
          >
            Pirate&rsquo;s{' '}
            <span
              className="bg-linear-to-b from-gold-300 via-gold-500 to-gold-700 bg-clip-text text-transparent"
              style={{ WebkitTextFillColor: 'transparent' }}
            >
              Dice
            </span>
          </h1>

          <p
            className="mt-3 max-w-xl font-heading text-base text-parchment-100 animate-rise sm:mt-5 sm:text-xl"
            style={{ animationDelay: '0.15s' }}
          >
            Bluff, bid, and outwit your crew.
          </p>

          <p
            className="mt-3 max-w-xl text-sm leading-relaxed text-parchment-200/85 animate-rise sm:mt-4 sm:text-lg"
            style={{ animationDelay: '0.25s' }}
          >
            Play Liar&rsquo;s Dice online against friends or challenge a clever
            AI agent. Make bold bids, call bluffs, and master the art of
            deception.
          </p>

          <div
            className="mt-5 flex flex-wrap items-center gap-2 animate-rise sm:mt-8 sm:gap-4"
            style={{ animationDelay: '0.35s' }}
          >
            <button
              type="button"
              onClick={handlePlayFriends}
              className="btn-primary text-sm sm:text-base"
            >
              Play with Friends
              <span aria-hidden>→</span>
            </button>
            <button
              type="button"
              onClick={handleAgent}
              className="btn-secondary text-sm sm:text-base"
            >
              <SkullIcon className="h-4 w-4" />
              Challenge the Agent
            </button>
            <Link
              to="/rules"
              className="font-heading text-sm uppercase tracking-[0.2em] text-parchment-200 underline-offset-4 transition-colors hover:text-gold-400 hover:underline"
            >
              Learn the Rules
            </Link>
          </div>

          <ul
            className="mt-7 flex flex-wrap items-center gap-2 animate-rise"
            style={{ animationDelay: '0.45s' }}
          >
            {FEATURE_BADGES.map((badge) => (
              <li
                key={badge.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/25 bg-ocean-700/60 px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-parchment-200/90 backdrop-blur-sm"
              >
                <span className="text-gold-400" aria-hidden>
                  {badge.icon}
                </span>
                {badge.label}
              </li>
            ))}
          </ul>

          <p
            className="mt-5 flex items-center gap-2 text-xs text-parchment-200/70 animate-rise"
            style={{ animationDelay: '0.55s' }}
          >
            <span
              aria-hidden
              className="inline-block h-1.5 w-1.5 rounded-full bg-gold-500"
            />
            Based on the classic Liar&rsquo;s Dice game. 1s are wild.
          </p>
        </div>

        {/* Illustration */}
        <div
          className="lg:col-span-5 animate-rise"
          style={{ animationDelay: '0.2s' }}
        >
          <DiceCupIllustration />
        </div>
      </div>

      {/* Bottom edge: fading wave gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent to-ocean-deep"
      />
    </section>
  );
}
