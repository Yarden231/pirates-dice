import type { ReactNode } from 'react';
import { BidPill } from '../../ui/BidPill';
import {
  CheckIcon,
  CloseIcon,
  DieIcon,
  EyeIcon,
  SkullIcon,
} from '../../icons/PirateIcons';

interface OutcomeProps {
  tone: 'emerald' | 'gold' | 'burgundy';
  badge: string;
  title: string;
  description: ReactNode;
  delta: '+1' | '0' | '−1';
}

const TONE_CARD: Record<OutcomeProps['tone'], string> = {
  emerald: 'border-emerald-500/45 bg-emerald-500/10',
  gold: 'border-gold-500/45 bg-gold-500/10',
  burgundy: 'border-burgundy-500/45 bg-burgundy-700/15',
};

const TONE_BADGE: Record<OutcomeProps['tone'], string> = {
  emerald: 'bg-emerald-500/25 text-emerald-200 ring-emerald-400/45',
  gold: 'bg-gold-500/25 text-gold-200 ring-gold-400/45',
  burgundy: 'bg-burgundy-500/25 text-burgundy-200 ring-burgundy-400/45',
};

function Outcome({ tone, badge, title, description, delta }: OutcomeProps) {
  return (
    <article
      className={[
        'flex flex-col gap-2 rounded-2xl border p-3 sm:p-4',
        TONE_CARD[tone],
      ].join(' ')}
    >
      <p
        className={[
          'inline-flex w-fit items-center gap-2 rounded-full px-2.5 py-0.5 font-heading text-[0.6rem] uppercase tracking-[0.22em] ring-1',
          TONE_BADGE[tone],
        ].join(' ')}
      >
        {tone === 'emerald' ? (
          <CheckIcon className="h-3 w-3" />
        ) : tone === 'burgundy' ? (
          <CloseIcon className="h-3 w-3" />
        ) : (
          <EyeIcon className="h-3 w-3" />
        )}
        {badge}
      </p>
      <p className="font-heading text-sm text-parchment-50">{title}</p>
      <p className="text-xs leading-relaxed text-parchment-200/90">
        {description}
      </p>
      <p
        className={[
          'mt-auto inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 font-heading text-[0.7rem] uppercase tracking-[0.18em]',
          tone === 'emerald'
            ? 'bg-emerald-500/15 text-emerald-200'
            : tone === 'burgundy'
              ? 'bg-burgundy-500/15 text-burgundy-200'
              : 'bg-gold-500/15 text-gold-200',
        ].join(' ')}
      >
        {tone === 'emerald' ? (
          <DieIcon value={4} size={14} />
        ) : tone === 'burgundy' ? (
          <SkullIcon className="h-3.5 w-3.5" />
        ) : (
          <DieIcon value={5} size={14} />
        )}
        {delta} die
      </p>
    </article>
  );
}

/**
 * Three outcome cards covering every Exact / Bull resolution:
 *  - Exactly correct, caller had < 5 dice → +1 die.
 *  - Exactly correct, caller had 5 dice already → no change.
 *  - Wrong → caller loses 1 die.
 */
export function ExactOutcomesVisual() {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-parchment-300/15 bg-ocean-deep/40 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-parchment-200/75">
            Standing bid
          </span>
          <BidPill quantity={4} face={4} size="sm" variant="highlight" />
        </div>
        <p className="text-xs text-parchment-200/85">
          You call <strong>Exact</strong> — the table reveals.
        </p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-3">
        <Outcome
          tone="emerald"
          badge="Exactly right · <5 dice"
          title="Bull lands · gain a die"
          description={
            <>
              The total is exactly the bid. You had 3 dice → reroll with{' '}
              <strong>4</strong> next round.
            </>
          }
          delta="+1"
        />
        <Outcome
          tone="gold"
          badge="Exactly right · already 5"
          title="No die to gain"
          description={
            <>
              Pirates are capped at 5 dice. The call still lands — nobody
              loses anything.
            </>
          }
          delta="0"
        />
        <Outcome
          tone="burgundy"
          badge="Off by any amount"
          title="Caller loses a die"
          description={
            <>
              Total is higher or lower than the bid. You set aside one of
              your own dice.
            </>
          }
          delta="−1"
        />
      </div>
    </div>
  );
}
