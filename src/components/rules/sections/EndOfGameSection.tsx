import { SkullIcon } from '../../icons/PirateIcons';
import { RuleSection } from '../RuleSection';
import { EliminationVisual } from '../visuals/EliminationVisual';

/** Elimination & end-of-game rule. */
export function EndOfGameSection() {
  return (
    <RuleSection
      id="end-game"
      index={11}
      eyebrow="End of game"
      title="Last pirate standing wins"
      icon={<SkullIcon className="h-3.5 w-3.5" />}
      body={
        <div className="space-y-3">
          <p>
            Every round ends with someone losing a die. As pirates run
            out of dice, they drop out of the game.
          </p>
          <ul className="space-y-1.5 text-[0.95rem]">
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                Lose your <strong>last die</strong> and you&rsquo;re
                out of the round and the game.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                The round&rsquo;s loser starts the next round.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                When only <strong>one</strong> pirate has dice left,
                that pirate wins the table.
              </span>
            </li>
          </ul>
        </div>
      }
      visual={<EliminationVisual />}
    />
  );
}
