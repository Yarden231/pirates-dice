import type { ReactNode } from 'react';

interface SectionTitleProps {
  /** Small uppercase label rendered above the heading. */
  eyebrow?: string;
  /** The main heading text. */
  title: string;
  /** Optional supporting copy under the heading. */
  description?: string;
  /** Optional icon rendered next to the eyebrow / heading. */
  icon?: ReactNode;
  /** Centers the block when true (default). */
  align?: 'center' | 'left';
}

/**
 * Standardized section header used across the page so spacing, typography,
 * and decoration stay consistent.
 */
export function SectionTitle({
  eyebrow,
  title,
  description,
  icon,
  align = 'center',
}: SectionTitleProps) {
  const isCenter = align === 'center';

  return (
    <header
      className={[
        'flex flex-col gap-3 sm:gap-4',
        isCenter ? 'items-center text-center' : 'items-start text-left',
      ].join(' ')}
    >
      {eyebrow ? (
        <span className="eyebrow">
          {icon ? (
            <span className="text-gold-400" aria-hidden>
              {icon}
            </span>
          ) : null}
          {eyebrow}
        </span>
      ) : null}

      <h2
        className="font-display text-3xl leading-tight text-parchment-50 sm:text-5xl md:text-6xl"
        style={{ textShadow: '0 2px 24px rgba(0,0,0,0.45)' }}
      >
        {title}
      </h2>

      {description ? (
        <p
          className={[
            'max-w-2xl text-sm text-parchment-200/90 sm:text-lg',
            isCenter ? 'mx-auto' : '',
          ].join(' ')}
        >
          {description}
        </p>
      ) : null}

      {/* Decorative rope-like underline */}
      <span
        aria-hidden
        className={[
          'mt-1 inline-block h-[3px] w-28 rounded-full',
          'bg-[linear-gradient(90deg,transparent,var(--color-gold-500),transparent)]',
        ].join(' ')}
      />
    </header>
  );
}
