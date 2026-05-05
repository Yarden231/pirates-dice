import type { ReactNode } from 'react';
import { SectionTitle } from '../ui/SectionTitle';
import {
  CompassIcon,
  CrossedSwordsIcon,
  DieIcon,
  ShipWheelIcon,
  SkullIcon,
} from '../icons/PirateIcons';

interface ModeCardProps {
  eyebrow: string;
  title: string;
  body: string;
  bullets: string[];
  cta: { label: string; onClick: () => void };
  visual: ReactNode;
  /** Switches the accent color used for trim, dot bullets, and CTA emphasis. */
  accent: 'gold' | 'burgundy';
}

const ACCENT_CLASSES = {
  gold: {
    border: 'border-gold-500/30',
    halo: 'from-gold-500/20 to-transparent',
    dot: 'bg-gold-500',
    eyebrowText: 'text-gold-400',
    eyebrowBg: 'bg-gold-500/10 ring-gold-500/40',
  },
  burgundy: {
    border: 'border-burgundy-500/40',
    halo: 'from-burgundy-500/25 to-transparent',
    dot: 'bg-burgundy-500',
    eyebrowText: 'text-burgundy-400',
    eyebrowBg: 'bg-burgundy-500/10 ring-burgundy-500/40',
  },
} as const;

function ModeCard({
  eyebrow,
  title,
  body,
  bullets,
  cta,
  visual,
  accent,
}: ModeCardProps) {
  const a = ACCENT_CLASSES[accent];

  return (
    <article
      className={[
        'card-hover relative flex flex-col overflow-hidden rounded-3xl border bg-ocean-700/60 p-5 backdrop-blur-sm sm:p-9',
        a.border,
      ].join(' ')}
    >
      {/* Accent halo */}
      <div
        aria-hidden
        className={[
          'pointer-events-none absolute -top-24 right-[-15%] h-64 w-64 rounded-full blur-3xl opacity-70',
          'bg-radial',
          a.halo,
        ].join(' ')}
      />

      {/* Visual */}
      <div className="relative mb-4 flex h-24 items-center justify-center sm:mb-6 sm:h-32">
        {visual}
      </div>

      <span
        className={[
          'inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.22em] ring-1',
          a.eyebrowText,
          a.eyebrowBg,
        ].join(' ')}
      >
        {eyebrow}
      </span>

      <h3 className="mt-2 font-display text-2xl text-parchment-50 sm:mt-3 sm:text-4xl">
        {title}
      </h3>

      <p className="mt-2 text-sm text-parchment-200/90 sm:mt-3 sm:text-base">{body}</p>

      <ul className="mt-3 space-y-1.5 sm:mt-5 sm:space-y-2">
        {bullets.map((b) => (
          <li key={b} className="flex items-start gap-2 text-parchment-200/85 sm:gap-2.5">
            <span className={['mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full sm:mt-2', a.dot].join(' ')} />
            <span className="text-sm sm:text-[0.95rem]">{b}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 sm:mt-7">
        <button
          type="button"
          onClick={cta.onClick}
          className={accent === 'gold' ? 'btn-primary' : 'btn-secondary'}
        >
          {cta.label}
          <span aria-hidden>→</span>
        </button>
      </div>
    </article>
  );
}

/** Crew icon used in the "Play with Friends" card. */
function CrewVisual() {
  return (
    <div className="relative flex items-end gap-2">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="relative flex h-16 w-12 items-end justify-center"
          style={{ animationDelay: `${i * 0.12}s` }}
        >
          <div
            className="absolute inset-x-0 bottom-0 h-12 rounded-t-full border border-wood-700"
            style={{
              background:
                'repeating-linear-gradient(90deg, rgba(0,0,0,0.22) 0 2px, transparent 2px 14px), linear-gradient(180deg, #6b4421 0%, #432711 100%)',
            }}
          />
          <div
            className="absolute inset-x-[-6%] top-3 h-2 rounded-full"
            style={{
              background: 'linear-gradient(180deg, #f4d27a, #b8860b 60%, #6b4a1f)',
            }}
          />
          <span
            className="absolute -top-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-gold-500/40 bg-ocean-deep text-gold-400"
            aria-hidden
          >
            <SkullIcon className="h-4 w-4" />
          </span>
        </div>
      ))}
      <ShipWheelIcon className="absolute -right-6 -top-2 h-7 w-7 text-gold-500/40 animate-spin-slow" />
    </div>
  );
}

/** AI agent visual: lone glowing skull "captain" facing a die. */
function AgentVisual() {
  return (
    <div className="relative flex items-center gap-6">
      <div
        className="relative inline-flex h-20 w-20 items-center justify-center rounded-2xl border border-burgundy-500/40 bg-ocean-700/80 text-burgundy-400 lantern-glow"
        aria-hidden
      >
        <SkullIcon className="h-10 w-10" />
        {/* Pulsing ring */}
        <span className="absolute inset-0 rounded-2xl ring-1 ring-burgundy-400/40 animate-flicker" />
      </div>
      <CrossedSwordsIcon className="h-7 w-7 text-gold-500/70" />
      <div className="rotate-6 drop-shadow-2xl">
        <DieIcon value={6} size={64} />
      </div>
    </div>
  );
}

const handleFriends = () => {
  // eslint-disable-next-line no-alert
  alert('Spinning up a private table for your crew…');
};

const handleAgent = () => {
  // eslint-disable-next-line no-alert
  alert('Loading the AI captain — sharpening its bluffs…');
};

export function PlayModesSection() {
  return (
    <section
      id="play-modes"
      className="relative py-12 sm:py-24"
      aria-labelledby="play-modes-title"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Play Modes"
          title="Choose how you want to play"
          icon={<CompassIcon className="h-3.5 w-3.5" />}
          description="Whether you want a social game night or a solo strategy challenge, Pirate’s Dice lets you play your way."
        />
        <h2 id="play-modes-title" className="sr-only">
          Choose how you want to play
        </h2>

        <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 lg:grid-cols-2">
          <ModeCard
            accent="gold"
            eyebrow="With Friends"
            title="Play with Friends"
            body="Create a private game table, invite your friends, and compete in real time."
            bullets={[
              'Share a link to gather your crew online.',
              'See bids, raises, and challenges as they happen.',
              'Built for game nights — and rivalries that last.',
            ]}
            cta={{ label: 'Create a Table', onClick: handleFriends }}
            visual={<CrewVisual />}
          />

          <ModeCard
            accent="burgundy"
            eyebrow="Solo vs AI"
            title="Play Against the Agent"
            body="Challenge an LLM-powered pirate opponent that can bluff, react, and pressure you like a real player."
            bullets={[
              'Strategic, readable, and consistent — perfect for practice.',
              'Tries to bluff you, and to call yours.',
              'Sharpen your reads before you face real crew.',
            ]}
            cta={{ label: 'Play vs Agent', onClick: handleAgent }}
            visual={<AgentVisual />}
          />
        </div>

        <p className="mx-auto mt-6 max-w-3xl text-center text-sm text-parchment-200/85 sm:mt-10 sm:text-base">
          Whether you want a social game night or a solo strategy challenge,
          Pirate&rsquo;s Dice lets you play your way.
        </p>
      </div>
    </section>
  );
}
