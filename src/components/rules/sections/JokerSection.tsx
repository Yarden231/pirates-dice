import { LanternIcon } from '../../icons/PirateIcons';
import { RuleSection } from '../RuleSection';
import { WildcardInteractive } from '../WildcardInteractive';

/**
 * 1s are wild — they count as the bid face when revealed.
 *
 * Body explains the rule, the footer is the existing live wildcard
 * counter widget so readers can pick a face and watch the math update.
 * The visual slot is skipped (`layout="none"`) so the lantern card has
 * room to breathe at full width.
 */
export function JokerSection() {
  return (
    <RuleSection
      id="joker"
      index={4}
      eyebrow="Joker rule"
      title="1s are jokers"
      icon={<LanternIcon className="h-3.5 w-3.5" />}
      layout="none"
      body={
        <div className="space-y-3">
          <p>
            When cups lift, every <strong>1</strong> on the table acts
            as a wildcard. It counts as the face named in the bid.
          </p>
          <ul className="space-y-1.5 text-[0.95rem]">
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                Bid is &ldquo;Five 4s&rdquo; → on reveal, count{' '}
                <strong>actual 4s + every 1</strong>.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                Bidding on 1s themselves is allowed but obeys special
                quantity rules — see <em>Raising bids</em>.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                The wildcard makes most bids more believable than they
                sound. Don&rsquo;t call too early.
              </span>
            </li>
          </ul>
        </div>
      }
      footer={<WildcardInteractive embedded />}
    />
  );
}
