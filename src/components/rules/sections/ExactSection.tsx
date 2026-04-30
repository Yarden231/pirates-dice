import { EyeIcon } from '../../icons/PirateIcons';
import { RuleSection } from '../RuleSection';
import { ExactOutcomesVisual } from '../visuals/ExactOutcomesVisual';

/**
 * Exact / Bull rule: claim the bid is exactly right.
 *  - Right + you have <5 dice → +1 die back.
 *  - Right + already at 5 dice → no change (cap).
 *  - Wrong → −1 die.
 */
export function ExactSection() {
  return (
    <RuleSection
      id="exact"
      index={8}
      eyebrow="Exact / Bull"
      title="Call the bid exactly right"
      icon={<EyeIcon className="h-3.5 w-3.5" />}
      body={
        <div className="space-y-3">
          <p>
            Instead of calling Liar, you can call <strong>Exact</strong>{' '}
            (sometimes called <em>Bull</em>) — claiming the bid is{' '}
            <em>precisely</em> the right count, no more, no less.
          </p>
          <ul className="space-y-1.5 text-[0.95rem]">
            <li className="flex gap-2">
              <span className="text-emerald-300">•</span>
              <span>
                <strong>Exactly right</strong> &amp; caller has{' '}
                <strong>fewer than 5 dice</strong> → caller{' '}
                <strong className="text-emerald-200">gains 1 die</strong>{' '}
                back.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-300">•</span>
              <span>
                <strong>Exactly right</strong> &amp; caller already has{' '}
                <strong>5 dice</strong> → no die to gain (cap).
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-burgundy-300">•</span>
              <span>
                <strong>Off by any amount</strong> → caller{' '}
                <strong className="text-burgundy-200">loses 1 die</strong>.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                Like Liar, an Exact call ends the round and triggers a
                reveal.
              </span>
            </li>
          </ul>
        </div>
      }
      visual={<ExactOutcomesVisual />}
    />
  );
}
