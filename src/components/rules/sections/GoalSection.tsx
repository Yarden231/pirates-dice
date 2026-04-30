import {
  DieIcon,
  FlagIcon,
  SkullIcon,
} from '../../icons/PirateIcons';
import { RuleSection } from '../RuleSection';

/** "Be the last pirate with dice" + a row showing dice counts shrinking. */
export function GoalSection() {
  return (
    <RuleSection
      id="goal"
      index={1}
      eyebrow="Goal"
      title="Be the last pirate with dice"
      icon={<FlagIcon className="h-3.5 w-3.5" />}
      body={
        <div className="space-y-3">
          <p>
            Pirate&rsquo;s Dice is a bluffing game. The objective is
            simple: be the <strong>last pirate</strong> still holding
            dice when the dust settles.
          </p>
          <ul className="space-y-1.5 text-[0.95rem]">
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>Lose a duel, lose a die.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>Run out of dice and you&rsquo;re out.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>The crew that survives every round wins.</span>
            </li>
          </ul>
        </div>
      }
      visual={<GoalVisual />}
    />
  );
}

function GoalVisual() {
  const counts = [5, 4, 3, 2, 1, 0] as const;
  return (
    <div className="flex w-full flex-col items-center gap-3 py-1">
      <p className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-parchment-200/75">
        Round by round, the crew thins out
      </p>
      <ol className="flex flex-wrap items-end justify-center gap-2 sm:gap-3">
        {counts.map((c, idx) => {
          const last = idx === counts.length - 1;
          return (
            <li
              key={idx}
              className={[
                'flex flex-col items-center gap-1 rounded-xl border px-2.5 py-2 transition-colors',
                last
                  ? 'border-burgundy-500/45 bg-burgundy-700/15'
                  : c === 1
                    ? 'border-lantern/45 bg-lantern/10'
                    : 'border-parchment-300/20 bg-ocean-deep/35',
              ].join(' ')}
            >
              <div className="flex items-center justify-center">
                {last ? (
                  <SkullIcon className="h-7 w-7 text-burgundy-200" />
                ) : (
                  <DieIcon
                    value={(c as 1 | 2 | 3 | 4 | 5)}
                    size={28}
                  />
                )}
              </div>
              <span className="font-heading text-[0.6rem] uppercase tracking-[0.22em] text-parchment-200/85">
                {last ? 'Out' : `${c} dice`}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="text-center text-xs text-parchment-200/85">
        Last pirate with at least one die{' '}
        <span className="text-gold-200">wins the table</span>.
      </p>
    </div>
  );
}
