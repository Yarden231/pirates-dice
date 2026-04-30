import { CrossedSwordsIcon } from '../../icons/PirateIcons';
import { BidPill } from '../../ui/BidPill';
import { RuleSection } from '../RuleSection';
import { RaiseQuiz } from '../RaiseQuiz';
import { Special1sRaiseVisual } from '../visuals/Special1sRaiseVisual';

/**
 * Standard raise rules + the special quantity rules around 1s.
 * Section is stacked so the legal-raise quiz sits below the rule body
 * with full width, and the 1s special card sits beside the body.
 */
export function RaisingBidsSection() {
  return (
    <RuleSection
      id="raising"
      index={6}
      eyebrow="Raising bids"
      title="A raise must be strictly higher"
      icon={<CrossedSwordsIcon className="h-3.5 w-3.5" />}
      body={
        <div className="space-y-3">
          <p>
            On your turn — if you don&rsquo;t challenge — you have to{' '}
            <strong>raise</strong> the bid. A legal raise either grows
            the quantity, or keeps the quantity and picks a higher
            face.
          </p>
          <ul className="space-y-1.5 text-[0.95rem]">
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                Increase the <strong>quantity</strong> (any face), <em>or</em>
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                Keep the quantity and pick a <strong>higher face</strong>.
              </span>
            </li>
          </ul>
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-parchment-300/15 bg-ocean-deep/40 px-3 py-2.5 text-xs text-parchment-200/85">
            <span>Example —</span>
            <BidPill quantity={3} face={5} size="sm" variant="parchment" />
            <span aria-hidden className="text-gold-300">
              →
            </span>
            <BidPill quantity={4} face={5} size="sm" variant="valid" />
            <span aria-hidden className="text-parchment-200/40">
              ·
            </span>
            <BidPill quantity={3} face={6} size="sm" variant="valid" />
            <span aria-hidden className="text-parchment-200/40">
              ·
            </span>
            <BidPill quantity={2} face={6} size="sm" variant="invalid" />
          </div>
        </div>
      }
      visual={<Special1sRaiseVisual />}
      footer={
        <div className="rounded-2xl border border-gold-500/25 bg-ocean-deep/40 p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-heading text-sm uppercase tracking-[0.18em] text-parchment-100">
              Practice — pick the legal raises
            </p>
            <p className="text-xs text-parchment-200/70">
              Tap every option to lock the rule in.
            </p>
          </div>
          <RaiseQuiz embedded />
        </div>
      }
    />
  );
}
