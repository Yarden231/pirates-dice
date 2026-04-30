import { CupIcon } from '../../icons/PirateIcons';
import { RuleSection } from '../RuleSection';
import { CheckEligibilityVisual } from '../visuals/CheckEligibilityVisual';

/**
 * Check rule — once per round, only with 5 dice, hand must be all-different
 * or exactly 2+3. After Check the next pirate continues from the previous
 * bid; calling Liar after a Check challenges the eligibility, not the bid.
 */
export function CheckSection() {
  return (
    <RuleSection
      id="check"
      index={9}
      eyebrow="Check"
      title="Skip the bid with a special hand"
      icon={<CupIcon className="h-3.5 w-3.5" />}
      body={
        <div className="space-y-3">
          <p>
            <strong>Check</strong> lets you pass the action without
            raising — but only if your dice qualify and the option
            hasn&rsquo;t already been used this round.
          </p>
          <ul className="space-y-1.5 text-[0.95rem]">
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                Available <strong>once per round</strong>, table-wide.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                Only legal when you still have <strong>all 5 dice</strong>.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                Hand must be either{' '}
                <strong>all five faces different</strong>, or{' '}
                <strong>exactly two of one face plus three of another</strong>.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                After Check, the <strong>next pirate</strong> continues
                from the previous bid — the bid doesn&rsquo;t reset.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-burgundy-300">•</span>
              <span>
                Calling <strong>Liar</strong> after a Check challenges
                whether the Check was legal — <em>not</em> the bid. If
                the Check player wasn&rsquo;t eligible, they lose a
                die; otherwise the challenger does.
              </span>
            </li>
          </ul>
        </div>
      }
      visual={<CheckEligibilityVisual />}
    />
  );
}
