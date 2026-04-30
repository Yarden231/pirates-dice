import type { ReactNode } from 'react';

interface RuleSectionProps {
  /** Anchor id used by the table of contents (e.g. "goal", "blind"). */
  id: string;
  /** Step number rendered as a small chip (1..12). */
  index: number;
  /** Short uppercase label rendered above the title. */
  eyebrow: string;
  /** Main heading. */
  title: string;
  /** Optional icon rendered next to the title. */
  icon?: ReactNode;
  /** Body copy — typically a paragraph + bullet list. */
  body: ReactNode;
  /** Visual aid rendered in a side / under panel. */
  visual?: ReactNode;
  /**
   * Visual layout for the visual + body pair.
   *  - "side" (default): visual to the right on desktop, stacks on mobile.
   *  - "stacked": visual rendered full-width below the body.
   *  - "none": no visual block at all.
   */
  layout?: 'side' | 'stacked' | 'none';
  /**
   * Card accent. Defaults to ocean. "lantern" gives the highlighted
   * lantern-glow treatment (used by the Blind Round section).
   */
  accent?: 'ocean' | 'lantern';
  /** Optional additional content rendered below the body+visual block. */
  footer?: ReactNode;
}

/**
 * Shared wrapper for every rule on the rules page.
 *
 * Renders a consistent card with: anchor id, step badge, eyebrow, title,
 * body copy, and an optional visual aid. Anchor offsets are baked in so
 * deep links (e.g. /rules#blind) land below the fixed navbar.
 */
export function RuleSection({
  id,
  index,
  eyebrow,
  title,
  icon,
  body,
  visual,
  layout = 'side',
  accent = 'ocean',
  footer,
}: RuleSectionProps) {
  const cardClass =
    accent === 'lantern'
      ? 'lantern-glow border-lantern/40 bg-ocean-700/70'
      : 'border-gold-500/25 bg-ocean-700/55';

  const stepLabel = String(index).padStart(2, '0');

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-32 lg:scroll-mt-28"
    >
      <article
        className={[
          'rounded-3xl border p-5 backdrop-blur-sm shadow-[0_24px_60px_-30px_rgba(0,0,0,0.7)] sm:p-8',
          cardClass,
        ].join(' ')}
      >
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">
              <span aria-hidden className="text-gold-400">
                {icon}
              </span>
              {eyebrow}
            </p>
            <h2
              id={`${id}-title`}
              className="mt-3 font-display text-3xl leading-tight text-parchment-50 sm:text-4xl"
              style={{ textShadow: '0 2px 18px rgba(0,0,0,0.45)' }}
            >
              {title}
            </h2>
          </div>
          <span
            aria-hidden
            className="inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-gold-500/40 bg-ocean-deep/60 px-2.5 font-heading text-xs uppercase tracking-[0.18em] text-gold-300"
          >
            {stepLabel}
          </span>
        </header>

        <div
          className={[
            'mt-6 grid gap-6',
            layout === 'side' ? 'md:grid-cols-2 md:items-start' : '',
          ].join(' ')}
        >
          <div className="text-base leading-relaxed text-parchment-200/95 sm:text-lg">
            {body}
          </div>
          {visual && layout !== 'none' ? (
            <div
              className={[
                'rounded-2xl border border-gold-500/15 bg-ocean-deep/45 p-4 sm:p-5',
                layout === 'stacked' ? 'md:col-span-2' : '',
              ].join(' ')}
            >
              {visual}
            </div>
          ) : null}
        </div>

        {footer ? <div className="mt-6">{footer}</div> : null}
      </article>
    </section>
  );
}
