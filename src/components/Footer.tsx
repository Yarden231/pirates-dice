import { ShipWheelIcon } from './icons/PirateIcons';

export function Footer() {
  return (
    <footer className="relative border-t border-gold-500/15 bg-ocean-deep/80 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-parchment-200/70 sm:px-6 md:flex-row lg:px-8">
        <div className="flex items-center gap-2">
          <ShipWheelIcon className="h-5 w-5 text-gold-500" />
          <span className="font-display text-lg text-parchment-50">
            Pirate&rsquo;s Dice
          </span>
        </div>

        <p className="text-center">
          Online Liar&rsquo;s Dice — play with friends or challenge the AI
          agent. 1s are wild.
        </p>

        <p className="text-xs uppercase tracking-[0.22em] text-parchment-200/50">
          © {new Date().getFullYear()} — Hoist the colors.
        </p>
      </div>
    </footer>
  );
}
