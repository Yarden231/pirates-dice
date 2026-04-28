import type { ReactNode } from 'react';

interface RuleStepCardProps {
  step: number;
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}

/**
 * Numbered parchment card used for the "How to Play" steps.
 * Designed to be stacked in a responsive grid (1 / 2 / 3 columns).
 */
export function RuleStepCard({
  step,
  title,
  icon,
  children,
}: RuleStepCardProps) {
  const stepLabel = String(step).padStart(2, '0');

  return (
    <article
      className={[
        'parchment parchment-stained card-hover',
        'relative overflow-hidden rounded-[22px] p-6 sm:p-7',
      ].join(' ')}
    >
      {/* Step badge */}
      <div className="flex items-start gap-4">
        <div
          className={[
            'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl',
            'bg-linear-to-br from-burgundy-500 to-burgundy-700 text-parchment-50',
            'border border-burgundy-700 shadow-[0_8px_18px_-8px_rgba(139,30,46,0.7)]',
          ].join(' ')}
          aria-hidden
        >
          <span className="font-display text-2xl leading-none">
            {stepLabel}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.25em] text-parchment-700/80">
            Step {step}
          </p>
          <h3 className="mt-1 flex items-center gap-2 font-heading text-2xl text-parchment-800">
            {icon ? (
              <span className="text-burgundy-500" aria-hidden>
                {icon}
              </span>
            ) : null}
            {title}
          </h3>
        </div>
      </div>

      <div className="mt-4 font-parchment text-[1.02rem] leading-relaxed text-parchment-800/95">
        {children}
      </div>

      {/* Decorative torn-edge bottom */}
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-px left-0 right-0 h-3 bg-[linear-gradient(180deg,transparent,rgba(0,0,0,0.18))]"
      />
    </article>
  );
}
