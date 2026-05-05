import { SectionTitle } from '../ui/SectionTitle';
import { InfoCard } from '../ui/InfoCard';
import {
  CompassIcon,
  CrossedSwordsIcon,
  CupIcon,
  EyeIcon,
  LanternIcon,
  MapIcon,
  ScrollIcon,
  ShipWheelIcon,
  SkullIcon,
} from '../icons/PirateIcons';

const TIPS = [
  {
    icon: <CupIcon className="h-6 w-6" />,
    title: 'Count your own dice first',
    body: 'Your hidden roll is the one fact you have. Anchor every estimate to it before factoring in what others might be hiding.',
  },
  {
    icon: <LanternIcon className="h-6 w-6" />,
    title: 'Remember 1s are wild',
    body: 'Wild ones strengthen most bids. A bid that looks risky may actually be well within reach.',
  },
  {
    icon: <MapIcon className="h-6 w-6" />,
    title: 'Track the dice in play',
    body: 'As pirates lose dice, the total shrinks. Bids that were safe early can become reckless late.',
  },
  {
    icon: <EyeIcon className="h-6 w-6" />,
    title: 'Read your friends',
    body: 'Against people you know, watch for habits — quick raises, hesitations, the way confident bluffs sound.',
  },
  {
    icon: <SkullIcon className="h-6 w-6" />,
    title: 'Expect calculated pressure from the agent',
    body: 'The AI agent plays consistently and tends to apply steady pressure. Reading its logic is your edge.',
  },
  {
    icon: <ScrollIcon className="h-6 w-6" />,
    title: 'Sell believable bluffs',
    body: 'A strong bluff is anchored close to what could realistically be on the table — not a wild guess.',
  },
  {
    icon: <CrossedSwordsIcon className="h-6 w-6" />,
    title: 'Don’t call too early',
    body: 'Low bids are usually safe. Save your “Liar!” for the moment a bid stops feeling possible — even with wilds.',
  },
  {
    icon: <ShipWheelIcon className="h-6 w-6" />,
    title: 'Mix truth and deception',
    body: 'Honest pirates lose. Sprinkle small bluffs into truthful bids so opponents can’t read you.',
  },
];

export function StrategyTipsSection() {
  return (
    <section
      id="strategy"
      className="relative py-12 sm:py-24"
      aria-labelledby="strategy-title"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Strategy Tips"
          title="Sail smarter, not louder"
          icon={<CompassIcon className="h-3.5 w-3.5" />}
          description="A handful of habits that separate the seasoned pirates — whether you’re bluffing friends or matching wits with the agent."
        />
        <h2 id="strategy-title" className="sr-only">
          Strategy tips
        </h2>

        <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TIPS.map((tip) => (
            <InfoCard key={tip.title} icon={tip.icon} title={tip.title}>
              {tip.body}
            </InfoCard>
          ))}
        </div>
      </div>
    </section>
  );
}
