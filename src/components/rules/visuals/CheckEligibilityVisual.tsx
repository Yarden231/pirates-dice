import {
  CheckIcon,
  CloseIcon,
  DieIcon,
} from '../../icons/PirateIcons';

type Face = 1 | 2 | 3 | 4 | 5 | 6;

interface Hand {
  dice: Face[];
  badge: string;
  reason: string;
  ok: boolean;
}

const HANDS: Hand[] = [
  {
    dice: [1, 2, 3, 4, 5],
    badge: 'All different',
    reason: 'Five unique faces — eligible to call Check.',
    ok: true,
  },
  {
    dice: [4, 4, 6, 6, 6],
    badge: '2 + 3',
    reason: 'Exactly two of one face and three of another — eligible.',
    ok: true,
  },
  {
    dice: [3, 3, 3, 5, 6],
    badge: '3 + 1 + 1',
    reason: 'A trio with leftovers — not eligible to Check.',
    ok: false,
  },
];

/**
 * Three sample hands showing the only two valid Check shapes (all-different
 * and 2+3) plus a typical hand that fails the rule.
 */
export function CheckEligibilityVisual() {
  return (
    <div className="flex w-full flex-col gap-3">
      <ul className="grid gap-2.5">
        {HANDS.map((hand, idx) => (
          <li
            key={idx}
            className={[
              'flex flex-col gap-2 rounded-2xl border px-3 py-3 sm:flex-row sm:items-center sm:gap-4',
              hand.ok
                ? 'border-emerald-500/45 bg-emerald-500/10'
                : 'border-burgundy-500/45 bg-burgundy-700/15',
            ].join(' ')}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {hand.dice.map((value, i) => (
                <DieIcon key={i} value={value} size={32} />
              ))}
            </div>
            <div className="flex-1">
              <p
                className={[
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-heading text-[0.6rem] uppercase tracking-[0.22em] ring-1',
                  hand.ok
                    ? 'bg-emerald-500/20 text-emerald-200 ring-emerald-400/40'
                    : 'bg-burgundy-500/20 text-burgundy-200 ring-burgundy-400/40',
                ].join(' ')}
              >
                {hand.ok ? (
                  <CheckIcon className="h-3 w-3" />
                ) : (
                  <CloseIcon className="h-3 w-3" />
                )}
                {hand.badge}
              </p>
              <p className="mt-1 text-xs text-parchment-200/90">
                {hand.reason}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <p className="rounded-xl border border-gold-500/25 bg-gold-500/5 px-3 py-2 text-xs text-parchment-200/90">
        <span className="font-heading text-[0.65rem] uppercase tracking-[0.22em] text-gold-300">
          After a Check
        </span>{' '}
        — the next pirate continues from the previous bid. If anyone
        calls <strong>Liar</strong>, they&rsquo;re challenging the
        check&rsquo;s eligibility, not the bid.
      </p>
    </div>
  );
}
