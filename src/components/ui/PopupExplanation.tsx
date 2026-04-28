import type { ReactNode } from 'react';

interface PopupExplanationProps {
  /** Optional small uppercase label rendered above the title. */
  eyebrow?: string;
  /** Bold heading inside the popup. */
  title?: ReactNode;
  /** Body content. */
  children: ReactNode;
  /**
   * Where the "tail" / arrow points. Determines on which side the arrow is
   * drawn. The popup itself is positioned by the parent (typically with
   * `absolute` + offset utilities).
   */
  arrow?: 'top' | 'bottom' | 'left' | 'right' | 'none';
  /** Optional className for the outer popup, e.g. width or position. */
  className?: string;
  /** When true, the popup dims slightly to indicate it's not the active step. */
  muted?: boolean;
  /** Variant tweaks color treatment. */
  variant?: 'parchment' | 'speech';
}

const ARROW_BASE =
  'absolute h-3 w-3 rotate-45 border bg-parchment-100';

const ARROW_POSITION: Record<
  Exclude<PopupExplanationProps['arrow'], undefined>,
  string
> = {
  top: 'left-1/2 -top-2 -translate-x-1/2 border-t border-l border-r-0 border-b-0 border-parchment-300/80',
  bottom:
    'left-1/2 -bottom-2 -translate-x-1/2 border-b border-r border-t-0 border-l-0 border-parchment-300/80',
  left: 'top-1/2 -left-2 -translate-y-1/2 border-l border-b border-t-0 border-r-0 border-parchment-300/80',
  right:
    'top-1/2 -right-2 -translate-y-1/2 border-r border-t border-b-0 border-l-0 border-parchment-300/80',
  none: 'hidden',
};

/**
 * Parchment-style explanation popup used in the interactive demos.
 *
 * Renders a small parchment card with a directional arrow tail. Designed to
 * be positioned absolutely by the parent so it can attach itself to any
 * element on the table (a player, a cup, a pile of dice, etc.).
 */
export function PopupExplanation({
  eyebrow,
  title,
  children,
  arrow = 'bottom',
  className = '',
  muted = false,
  variant = 'parchment',
}: PopupExplanationProps) {
  return (
    <div
      role="note"
      className={[
        'parchment parchment-stained relative max-w-xs rounded-2xl px-4 py-3 text-parchment-800 shadow-2xl transition-opacity',
        muted ? 'opacity-50' : 'opacity-100',
        variant === 'speech' ? 'border border-parchment-300/80' : '',
        className,
      ].join(' ')}
    >
      {arrow !== 'none' ? (
        <span aria-hidden className={[ARROW_BASE, ARROW_POSITION[arrow]].join(' ')} />
      ) : null}

      {eyebrow ? (
        <p className="mb-1 font-heading text-[0.65rem] uppercase tracking-[0.22em] text-burgundy-700">
          {eyebrow}
        </p>
      ) : null}

      {title ? (
        <p className="font-heading text-[1.05rem] leading-snug text-parchment-800">
          {title}
        </p>
      ) : null}

      <div className="mt-1 font-parchment text-[0.95rem] leading-relaxed text-parchment-800/95">
        {children}
      </div>
    </div>
  );
}
