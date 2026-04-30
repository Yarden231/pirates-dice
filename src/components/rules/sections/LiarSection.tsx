import { BidPill } from '../../ui/BidPill';
import {
  CheckIcon,
  CloseIcon,
  CrossedSwordsIcon,
  SkullIcon,
} from '../../icons/PirateIcons';
import { RuleSection } from '../RuleSection';

/**
 * Liar challenge: cups lift, count matching face + 1s wild, and somebody
 * loses a die based on whether the standing bid was met or not.
 */
export function LiarSection() {
  return (
    <RuleSection
      id="liar"
      index={7}
      eyebrow="Liar"
      title="Call the bluff"
      icon={<CrossedSwordsIcon className="h-3.5 w-3.5" />}
      body={
        <div className="space-y-3">
          <p>
            If you think the standing bid is too rich, call{' '}
            <strong>&ldquo;Liar!&rdquo;</strong> Every cup lifts and the
            table counts the face named in the bid plus all 1s on the
            table.
          </p>
          <ul className="space-y-1.5 text-[0.95rem]">
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                <strong>matching faces + 1s &ge; bid</strong> → the bid
                stands. The challenger loses 1 die.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                <strong>matching faces + 1s &lt; bid</strong> → the
                bidder was bluffing. The bidder loses 1 die.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                The round ends. Whoever lost a die starts the next
                round.
              </span>
            </li>
          </ul>
        </div>
      }
      visual={<LiarVerdictVisual />}
    />
  );
}

function LiarVerdictVisual() {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-parchment-300/15 bg-ocean-deep/40 px-3 py-2.5">
        <span className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-parchment-200/75">
          Standing bid
        </span>
        <BidPill quantity={5} face={4} size="sm" variant="highlight" />
      </div>

      <article className="rounded-2xl border border-emerald-500/45 bg-emerald-500/10 p-3 sm:p-4">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-heading text-[0.6rem] uppercase tracking-[0.22em] text-emerald-200 ring-1 ring-emerald-400/45">
          <CheckIcon className="h-3 w-3" />
          Bid stands
        </p>
        <p className="mt-2 font-heading text-sm text-parchment-50">
          3 actual 4s + 2 wild 1s = <strong>5</strong> &ge; 5
        </p>
        <p className="mt-1 text-xs text-parchment-200/85">
          The challenger gets it wrong and loses 1 die.
        </p>
      </article>

      <article className="rounded-2xl border border-burgundy-500/45 bg-burgundy-700/15 p-3 sm:p-4">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-burgundy-500/20 px-2.5 py-0.5 font-heading text-[0.6rem] uppercase tracking-[0.22em] text-burgundy-200 ring-1 ring-burgundy-400/45">
          <CloseIcon className="h-3 w-3" />
          Liar wins
        </p>
        <p className="mt-2 font-heading text-sm text-parchment-50">
          2 actual 4s + 1 wild 1 = <strong>3</strong> &lt; 5
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-parchment-200/85">
          <SkullIcon className="h-3.5 w-3.5 text-burgundy-300" />
          The bidder was bluffing and loses 1 die.
        </p>
      </article>
    </div>
  );
}
