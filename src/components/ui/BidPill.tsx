import { DieIcon } from '../icons/PirateIcons';

type Face = 1 | 2 | 3 | 4 | 5 | 6;

interface BidPillProps {
  quantity: number;
  face: Face;
  /** Visual size of the pill. */
  size?: 'sm' | 'md' | 'lg';
  /**
   * Visual treatment:
   *  - "parchment" (default): standard parchment chip
   *  - "valid":     same as parchment with subtle gold accent (a "good" raise)
   *  - "invalid":   muted + dashed border (an example that wouldn't be allowed)
   *  - "highlight": gold accent (use to emphasize the latest bid)
   */
  variant?: 'parchment' | 'valid' | 'invalid' | 'highlight';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BidPillProps['size']>, string> = {
  sm: 'px-2.5 py-1 text-sm gap-1.5',
  md: 'px-3 py-1.5 text-base gap-2',
  lg: 'px-4 py-2 text-lg gap-2.5',
};

const SIZE_DIE: Record<NonNullable<BidPillProps['size']>, number> = {
  sm: 18,
  md: 22,
  lg: 28,
};

const VARIANT_CLASSES: Record<NonNullable<BidPillProps['variant']>, string> = {
  parchment: 'parchment border-parchment-300/80',
  valid: 'parchment border-emerald-700/40 ring-1 ring-emerald-600/30',
  invalid:
    'parchment opacity-65 border-burgundy-500/60 border-dashed grayscale-[0.2]',
  highlight:
    'parchment border-gold-500/70 ring-2 ring-gold-400/60 shadow-[0_0_22px_-4px_rgba(212,175,55,0.7)]',
};

/**
 * Compact parchment-styled chip showing a bid as
 * `quantity × <die face>` — e.g. "3 × ⚃".
 *
 * The quantity and the face are intentionally rendered side by side so a
 * first-time reader can see exactly which part changes when a bid is
 * raised.
 */
export function BidPill({
  quantity,
  face,
  size = 'md',
  variant = 'parchment',
  className = '',
}: BidPillProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-full font-heading text-parchment-800 shadow-md',
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        className,
      ].join(' ')}
    >
      <span
        className={[
          'inline-flex items-baseline gap-1',
          size === 'lg' ? 'font-display' : 'font-heading',
        ].join(' ')}
      >
        <span
          className={[
            'leading-none',
            size === 'sm' ? 'text-base' : size === 'md' ? 'text-lg' : 'text-2xl',
          ].join(' ')}
        >
          {quantity}
        </span>
        <span className="text-parchment-700/60 text-xs leading-none">×</span>
      </span>
      <DieIcon value={face} size={SIZE_DIE[size]} />
    </span>
  );
}
