import { BidPill } from '../../ui/BidPill';
import {
  CheckIcon,
  CloseIcon,
  LanternIcon,
} from '../../icons/PirateIcons';

interface Example {
  from: { quantity: number; face: 1 | 2 | 3 | 4 | 5 | 6 };
  to: { quantity: number; face: 1 | 2 | 3 | 4 | 5 | 6 };
  ok: boolean;
  reason: string;
}

interface RowProps {
  title: string;
  formula: string;
  examples: Example[];
}

function Row({ title, formula, examples }: RowProps) {
  return (
    <div className="rounded-2xl border border-gold-500/20 bg-ocean-deep/35 p-3 sm:p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-heading text-sm uppercase tracking-[0.18em] text-parchment-100">
          {title}
        </p>
        <p className="font-heading text-[0.65rem] uppercase tracking-[0.22em] text-gold-300">
          {formula}
        </p>
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {examples.map((ex, idx) => (
          <li
            key={idx}
            className={[
              'flex items-center justify-between gap-3 rounded-xl border px-3 py-2',
              ex.ok
                ? 'border-emerald-500/45 bg-emerald-500/10'
                : 'border-burgundy-500/45 bg-burgundy-700/15',
            ].join(' ')}
          >
            <div className="flex flex-wrap items-center gap-2">
              <BidPill
                quantity={ex.from.quantity}
                face={ex.from.face}
                size="sm"
                variant="parchment"
              />
              <span aria-hidden className="text-gold-300">
                →
              </span>
              <BidPill
                quantity={ex.to.quantity}
                face={ex.to.face}
                size="sm"
                variant={ex.ok ? 'valid' : 'invalid'}
              />
            </div>
            <span
              aria-hidden
              className={[
                'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-1',
                ex.ok
                  ? 'bg-emerald-500/20 text-emerald-300 ring-emerald-400/45'
                  : 'bg-burgundy-500/20 text-burgundy-200 ring-burgundy-400/45',
              ].join(' ')}
            >
              {ex.ok ? (
                <CheckIcon className="h-3.5 w-3.5" />
              ) : (
                <CloseIcon className="h-3.5 w-3.5" />
              )}
            </span>
            <span className="sr-only">{ex.reason}</span>
          </li>
        ))}
      </ul>
      <ul className="mt-2 space-y-1 text-xs text-parchment-200/80">
        {examples.map((ex, idx) => (
          <li key={idx}>
            <span
              className={ex.ok ? 'text-emerald-200/90' : 'text-burgundy-200/90'}
            >
              {ex.ok ? 'OK' : 'No'}
            </span>{' '}
            — {ex.reason}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Visual aid for the special raising rules around the 1s wildcard:
 *  - Raising onto 1s collapses the quantity to ceil(prev / 2).
 *  - Raising off 1s back to a regular face requires doubling the quantity.
 */
export function Special1sRaiseVisual() {
  return (
    <div className="flex w-full flex-col gap-3">
      <Row
        title="Switching to 1s"
        formula="ceil(qty ÷ 2)"
        examples={[
          {
            from: { quantity: 4, face: 3 },
            to: { quantity: 2, face: 1 },
            ok: true,
            reason: 'ceil(4 ÷ 2) = 2 — the smallest legal switch.',
          },
          {
            from: { quantity: 4, face: 3 },
            to: { quantity: 1, face: 1 },
            ok: false,
            reason: '1 is below ceil(4 ÷ 2) = 2.',
          },
          {
            from: { quantity: 5, face: 4 },
            to: { quantity: 3, face: 1 },
            ok: true,
            reason: 'ceil(5 ÷ 2) = 3.',
          },
          {
            from: { quantity: 5, face: 4 },
            to: { quantity: 2, face: 1 },
            ok: false,
            reason: '2 is below ceil(5 ÷ 2) = 3.',
          },
        ]}
      />

      <Row
        title="Switching off 1s"
        formula="qty × 2"
        examples={[
          {
            from: { quantity: 3, face: 1 },
            to: { quantity: 6, face: 5 },
            ok: true,
            reason: '3 × 2 = 6 — any face is fine once doubled.',
          },
          {
            from: { quantity: 3, face: 1 },
            to: { quantity: 5, face: 5 },
            ok: false,
            reason: '5 is below 3 × 2 = 6.',
          },
        ]}
      />

      <p className="flex items-start gap-2 rounded-xl border border-gold-500/25 bg-gold-500/5 px-3 py-2 text-xs text-parchment-200/90">
        <span
          aria-hidden
          className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-500/20 text-gold-300"
        >
          <LanternIcon className="h-3 w-3" />
        </span>
        Standard raise rules still apply for raising on 1s themselves
        (more 1s, just like any other face).
      </p>
    </div>
  );
}
