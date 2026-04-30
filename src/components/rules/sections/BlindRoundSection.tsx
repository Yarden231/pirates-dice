import { LanternIcon } from '../../icons/PirateIcons';
import { RuleSection } from '../RuleSection';
import { BlindRoundVisual } from '../visuals/BlindRoundVisual';

/**
 * Highlighted Blind Round section — the special round triggered when a
 * pirate is dropped to exactly one die. Cups stay closed, bids reference
 * the unseen face on the lone die, and Exact / Bull is disabled.
 */
export function BlindRoundSection() {
  return (
    <RuleSection
      id="blind"
      index={10}
      eyebrow="Blind Round"
      title="The blind round"
      icon={<LanternIcon className="h-3.5 w-3.5" />}
      accent="lantern"
      body={
        <div className="space-y-3">
          <p>
            The moment a pirate <strong>drops to exactly 1 die</strong>,
            the next round becomes a <strong>blind round</strong> — the
            game changes shape until that pirate either gains a die back
            or is eliminated.
          </p>
          <ul className="space-y-1.5 text-[0.95rem]">
            <li className="flex gap-2">
              <span className="text-lantern">•</span>
              <span>
                <strong>Nobody peeks</strong> at their dice. Cups stay
                closed for the entire round.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-lantern">•</span>
              <span>
                Bids only specify a <strong>quantity</strong> — the
                phrasing is &ldquo;how many of <em>these</em>.&rdquo;
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-lantern">•</span>
              <span>
                <em>These</em> = the face the 1-die pirate is hiding.
                Their die is revealed only at the end.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-lantern">•</span>
              <span>
                Only two actions: <strong>Raise</strong> the quantity
                or call <strong>Liar</strong>. No Exact / Bull, no
                Check.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-lantern">•</span>
              <span>
                On reveal, count every die showing that face (1s remain
                wild). Same loss rules as a regular Liar call.
              </span>
            </li>
          </ul>
        </div>
      }
      visual={<BlindRoundVisual />}
    />
  );
}
