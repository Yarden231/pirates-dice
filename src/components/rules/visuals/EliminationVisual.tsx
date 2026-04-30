import { DieIcon, FlagIcon, SkullIcon } from '../../icons/PirateIcons';

interface PirateRow {
  name: string;
  diceRemaining: number;
  status: 'safe' | 'last' | 'out' | 'low';
}

const PIRATES: PirateRow[] = [
  { name: 'Cap’n Reyes', diceRemaining: 3, status: 'safe' },
  { name: 'One-Eye Mira', diceRemaining: 1, status: 'low' },
  { name: 'Bones', diceRemaining: 0, status: 'out' },
  { name: 'You', diceRemaining: 4, status: 'last' },
];

/**
 * 4-pirate snapshot showing dice counts, an eliminated row (skull), and
 * the eventual "last pirate standing" (gold star). Conveys the loss /
 * elimination / win flow without animation.
 */
export function EliminationVisual() {
  return (
    <div className="flex w-full flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {PIRATES.map((pirate) => (
          <li
            key={pirate.name}
            className={[
              'flex items-center justify-between gap-3 rounded-2xl border px-3 py-2.5',
              pirate.status === 'out'
                ? 'border-burgundy-500/45 bg-burgundy-700/15'
                : pirate.status === 'last'
                  ? 'border-gold-500/55 bg-gold-500/10 shadow-[0_0_18px_-8px_rgba(212,175,55,0.55)]'
                  : pirate.status === 'low'
                    ? 'border-lantern/45 bg-lantern/10'
                    : 'border-parchment-300/20 bg-ocean-deep/35',
            ].join(' ')}
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden
                className={[
                  'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-1',
                  pirate.status === 'out'
                    ? 'bg-burgundy-500/20 text-burgundy-200 ring-burgundy-400/45'
                    : pirate.status === 'last'
                      ? 'bg-gold-500/25 text-gold-200 ring-gold-400/45'
                      : pirate.status === 'low'
                        ? 'bg-lantern/20 text-lantern ring-lantern/45'
                        : 'bg-parchment-300/15 text-parchment-100/85 ring-parchment-300/20',
                ].join(' ')}
              >
                {pirate.status === 'out' ? (
                  <SkullIcon className="h-4 w-4" />
                ) : pirate.status === 'last' ? (
                  <FlagIcon className="h-4 w-4" />
                ) : (
                  <DieIcon
                    value={Math.max(1, pirate.diceRemaining) as 1 | 2 | 3 | 4 | 5}
                    size={16}
                  />
                )}
              </span>
              <p className="truncate font-heading text-sm text-parchment-50">
                {pirate.name}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className={[
                      'block h-2 w-2 rounded-full transition-colors',
                      i < pirate.diceRemaining
                        ? pirate.status === 'last'
                          ? 'bg-gold-500'
                          : pirate.status === 'low'
                            ? 'bg-lantern'
                            : 'bg-parchment-200/85'
                        : 'bg-parchment-300/15',
                    ].join(' ')}
                  />
                ))}
              </div>
              <span className="font-heading text-[0.65rem] uppercase tracking-[0.22em] text-parchment-200/80">
                {pirate.status === 'out'
                  ? 'Out'
                  : pirate.status === 'last'
                    ? 'Last standing'
                    : pirate.status === 'low'
                      ? 'Blind round'
                      : `${pirate.diceRemaining} dice`}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <p className="rounded-xl border border-gold-500/25 bg-gold-500/5 px-3 py-2 text-xs text-parchment-200/90">
        Lose your last die and you&rsquo;re out. The final pirate with
        dice <strong className="text-gold-200">wins the table</strong>.
      </p>
    </div>
  );
}
