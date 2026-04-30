import { CompassIcon } from '../../icons/PirateIcons';
import { RuleSection } from '../RuleSection';
import { ActionFlowDiagram } from '../visuals/ActionFlowDiagram';

/** Four legal actions on your turn: Raise, Liar, Exact/Bull, Check. */
export function PlayerActionsSection() {
  return (
    <RuleSection
      id="actions"
      index={5}
      eyebrow="Player actions"
      title="Four moves on your turn"
      icon={<CompassIcon className="h-3.5 w-3.5" />}
      body={
        <div className="space-y-3">
          <p>
            When the action reaches you, you must do{' '}
            <strong>exactly one</strong> of these four things — never
            pass.
          </p>
          <ul className="space-y-2 text-[0.95rem]">
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                <strong>Raise</strong> — make a higher bid. Turn passes
                clockwise.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-burgundy-300">•</span>
              <span>
                <strong>Liar</strong> — challenge the previous bid.
                Cups lift; somebody loses a die.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-300">•</span>
              <span>
                <strong>Exact</strong> (a.k.a. <em>Bull</em>) — call
                the bid <em>exactly</em> right. Cups lift.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-lantern">•</span>
              <span>
                <strong>Check</strong> — declare a special hand and
                pass without bidding. Conditions apply (see below).
              </span>
            </li>
          </ul>
        </div>
      }
      visual={<ActionFlowDiagram />}
    />
  );
}
