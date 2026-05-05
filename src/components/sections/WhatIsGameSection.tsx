import { SectionTitle } from '../ui/SectionTitle';
import {
  CompassIcon,
  CupIcon,
  EyeIcon,
  ShipWheelIcon,
  SkullIcon,
} from '../icons/PirateIcons';

const PILLARS = [
  {
    icon: <ShipWheelIcon className="h-6 w-6" />,
    title: 'Online tables with friends',
    body: 'Spin up a private game in seconds, share the link, and bluff your way through a round together — wherever your crew is sailing.',
  },
  {
    icon: <SkullIcon className="h-6 w-6" />,
    title: 'A real opponent in the AI agent',
    body: 'Challenge an LLM-powered pirate that bluffs, reacts, and applies pressure like a real player. Strategic, readable, and fun to test yourself against.',
  },
  {
    icon: <EyeIcon className="h-6 w-6" />,
    title: 'Probability meets bluffing',
    body: 'Combine math, misdirection, and reading the table. You won’t see the dice — you have to weigh what’s likely against what’s being said.',
  },
];

export function WhatIsGameSection() {
  return (
    <section
      id="what-is-game"
      className="relative py-12 sm:py-24"
      aria-labelledby="what-is-game-title"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="The Game"
          title="What is Pirate’s Dice?"
          icon={<CompassIcon className="h-3.5 w-3.5" />}
          description="An online bluffing game built for pirates of every kind. Gather your crew at a private table, or sail solo against a clever AI agent — same rules, same thrill."
        />
        <h2 id="what-is-game-title" className="sr-only">
          What is Pirate’s Dice?
        </h2>

        <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((p) => (
            <article
              key={p.title}
              className="card-hover relative overflow-hidden rounded-2xl border border-gold-500/20 bg-ocean-700/55 p-5 backdrop-blur-sm sm:p-7"
            >
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-gold-300/25 to-gold-700/10 text-gold-400 ring-1 ring-gold-400/40 sm:mb-4 sm:h-12 sm:w-12">
                {p.icon}
              </div>
              <h3 className="font-heading text-lg text-parchment-50 sm:text-xl">
                {p.title}
              </h3>
              <p className="mt-2 text-sm text-parchment-200/85 sm:text-base">{p.body}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center gap-3 text-xs text-parchment-200/85 sm:mt-12 sm:gap-4 sm:text-sm">
          <span className="inline-flex items-center gap-2">
            <CupIcon className="h-4 w-4 text-gold-400" />
            Roll secretly
          </span>
          <span className="text-gold-500/40">•</span>
          <span>Bid boldly</span>
          <span className="text-gold-500/40">•</span>
          <span className="inline-flex items-center gap-2">
            Call “Liar!”
          </span>
        </div>

        <p className="mx-auto mt-6 max-w-3xl text-center font-parchment text-base italic text-parchment-200/80 sm:mt-8 sm:text-lg">
          “The cleverest pirate isn&rsquo;t the one with the best roll &mdash; it&rsquo;s
          the one who can sell the worst.”
        </p>
      </div>
    </section>
  );
}
