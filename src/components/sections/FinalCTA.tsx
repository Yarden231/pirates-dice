import {
  CoinIcon,
  DieIcon,
  ShipWheelIcon,
  SkullIcon,
} from '../icons/PirateIcons';

const handleFriends = () => {
  // eslint-disable-next-line no-alert
  alert('Yo ho ho! Spinning up a private table for your crew…');
};

const handleAgent = () => {
  // eslint-disable-next-line no-alert
  alert('The AI captain is sharpening its bluffs — game on!');
};

export function FinalCTA() {
  return (
    <section
      id="play"
      className="relative overflow-hidden py-24 sm:py-32"
      aria-labelledby="final-cta-title"
    >
      {/* Backdrop layered gradient + subtle waves */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(244,162,97,0.18), transparent 55%), radial-gradient(ellipse at 20% 100%, rgba(139,30,46,0.25), transparent 55%), radial-gradient(ellipse at 80% 100%, rgba(31,90,125,0.4), transparent 55%), linear-gradient(180deg, #07182a 0%, #0b2235 100%)',
          }}
        />
      </div>

      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        {/* Floating dice trio */}
        <div
          aria-hidden
          className="mx-auto mb-8 flex w-fit items-end gap-3"
        >
          <div className="animate-float">
            <DieIcon value={6} size={52} />
          </div>
          <div
            className="animate-float-slow"
            style={{ animationDelay: '-1.2s' }}
          >
            <DieIcon value={1} size={64} />
          </div>
          <div className="animate-float" style={{ animationDelay: '-2.4s' }}>
            <DieIcon value={4} size={52} />
          </div>
        </div>

        <span className="eyebrow">
          <SkullIcon className="h-3.5 w-3.5" />
          The Final Round
        </span>

        <h2
          id="final-cta-title"
          className="mt-5 font-display text-4xl leading-tight text-parchment-50 sm:text-5xl md:text-6xl"
          style={{ textShadow: '0 2px 24px rgba(0,0,0,0.55)' }}
        >
          Ready to{' '}
          <span className="bg-linear-to-b from-gold-300 via-gold-500 to-gold-700 bg-clip-text text-transparent">
            outsmart
          </span>{' '}
          your crew?
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-parchment-200/90">
          Start a table with friends or face the AI agent and see if your
          bluff can survive the storm.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-3 sm:gap-4">
          <button type="button" onClick={handleFriends} className="btn-primary">
            <ShipWheelIcon className="h-5 w-5" />
            Play with Friends
          </button>
          <button type="button" onClick={handleAgent} className="btn-secondary">
            <SkullIcon className="h-5 w-5" />
            Challenge the Agent
          </button>
        </div>

        <p className="mt-6 inline-flex items-center gap-2 text-xs text-parchment-200/60">
          <CoinIcon className="h-3.5 w-3.5 text-gold-500" />
          No download. No backend. Just bluffs and bravery.
        </p>
      </div>
    </section>
  );
}
