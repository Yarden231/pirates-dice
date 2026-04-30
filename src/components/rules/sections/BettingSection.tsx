import { BidPill } from '../../ui/BidPill';
import { ScrollIcon } from '../../icons/PirateIcons';
import { RuleSection } from '../RuleSection';

/** A bid claims quantity × face across the entire table. */
export function BettingSection() {
  return (
    <RuleSection
      id="betting"
      index={3}
      eyebrow="How betting works"
      title="A bid covers every die on the table"
      icon={<ScrollIcon className="h-3.5 w-3.5" />}
      body={
        <div className="space-y-3">
          <p>
            A bid is a claim about the <strong>total</strong> dice in
            play, not just your own cup. Saying &ldquo;three 4s&rdquo;
            means you believe there are <em>at least</em> three 4s
            across <strong>every pirate&rsquo;s</strong> dice combined.
          </p>
          <ul className="space-y-1.5 text-[0.95rem]">
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                A bid has two parts: a <strong>quantity</strong> (how
                many) and a <strong>face</strong> (which number).
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                You don&rsquo;t need to actually <em>have</em> the dice
                you bid on — bluffing is the whole point.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="text-gold-400">•</span>
              <span>
                The first bid in a round opens the auction; every later
                pirate must <strong>raise</strong> or challenge.
              </span>
            </li>
          </ul>
        </div>
      }
      visual={<BettingVisual />}
    />
  );
}

function BettingVisual() {
  return (
    <div className="flex w-full flex-col items-center gap-4 py-1">
      <div className="parchment parchment-stained inline-flex items-center gap-3 rounded-full px-4 py-2.5 shadow-2xl">
        <span className="font-heading text-xs uppercase tracking-[0.18em] text-burgundy-700">
          Player A:
        </span>
        <span className="font-display text-2xl leading-none text-parchment-800 sm:text-3xl">
          &ldquo;Three 4s&rdquo;
        </span>
      </div>

      <span aria-hidden className="text-2xl text-gold-400/70">
        ↓
      </span>

      <BidPill quantity={3} face={4} size="lg" variant="highlight" />

      <p className="text-center text-xs text-parchment-200/85">
        Read as: <strong className="text-gold-200">at least</strong>{' '}
        three 4s exist somewhere across all the cups.
      </p>
    </div>
  );
}
