import { ShipWheelIcon } from '../../icons/PirateIcons';
import { RuleSection } from '../RuleSection';
import { SetupVisual } from '../visuals/SetupVisual';

/** Each pirate: 1 cup, 5 dice. Roll in secret. */
export function SetupSection() {
  return (
    <RuleSection
      id="setup"
      index={2}
      eyebrow="Setup"
      title="Take a seat. Five dice each."
      icon={<ShipWheelIcon className="h-3.5 w-3.5" />}
      body={
        <div className="space-y-3">
          <p>
            Every pirate starts with a <strong>cup</strong> and{' '}
            <strong>5 dice</strong>. At the start of each round you roll
            your own dice in secret and lift only your edge of the cup
            so <em>only you</em> see the roll.
          </p>
          <ul className="space-y-1.5 text-[0.95rem]">
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                Standard table is 4 pirates → <strong>20 dice</strong>{' '}
                in play.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                The total dice in play <em>shrinks</em> as players lose
                dice — every bid is judged against the live table total.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                You only ever see your own dice. Everyone else is
                bluffing on body language and probability.
              </span>
            </li>
          </ul>
        </div>
      }
      visual={<SetupVisual />}
    />
  );
}
