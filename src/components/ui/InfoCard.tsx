import type { ReactNode } from 'react';

interface InfoCardProps {
  icon?: ReactNode;
  title: string;
  children: ReactNode;
  /** Optional accent class applied to the icon halo. */
  accent?: 'gold' | 'burgundy' | 'ocean';
}

const accentMap: Record<NonNullable<InfoCardProps['accent']>, string> = {
  gold: 'from-gold-300/30 to-gold-600/10 ring-gold-400/40 text-gold-500',
  burgundy:
    'from-burgundy-400/30 to-burgundy-700/10 ring-burgundy-400/40 text-burgundy-500',
  ocean:
    'from-ocean-400/40 to-ocean-700/10 ring-ocean-400/40 text-ocean-400',
};

/**
 * Generic dark card used for "Strategy Tips", "What you need", etc.
 * Sits on the dark ocean background with subtle gold trim.
 */
export function InfoCard({
  icon,
  title,
  children,
  accent = 'gold',
}: InfoCardProps) {
  return (
    <article
      className={[
        'card-hover relative overflow-hidden rounded-2xl',
        'border border-gold-500/25 bg-ocean-700/60 p-6 backdrop-blur-sm',
        'shadow-[0_24px_60px_-30px_rgba(0,0,0,0.75)]',
      ].join(' ')}
    >
      {/* Top inner highlight */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold-400/60 to-transparent"
      />

      {icon ? (
        <div
          className={[
            'mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl',
            'bg-linear-to-br ring-1',
            accentMap[accent],
          ].join(' ')}
        >
          <span className="h-6 w-6">{icon}</span>
        </div>
      ) : null}

      <h3 className="font-heading text-xl text-parchment-50">
        {title}
      </h3>
      <div className="mt-2 text-[0.95rem] leading-relaxed text-parchment-200/90">
        {children}
      </div>
    </article>
  );
}
