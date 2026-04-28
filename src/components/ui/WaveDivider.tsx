/**
 * Decorative wave divider rendered between sections.
 * Pure SVG so it stays crisp at any size and degrades cleanly without JS.
 */
export function WaveDivider({
  flip = false,
  className = '',
}: {
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      className={[
        'relative my-2 flex items-center justify-center',
        flip ? 'rotate-180' : '',
        className,
      ].join(' ')}
      aria-hidden
    >
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className="h-10 w-full sm:h-14"
      >
        <defs>
          <linearGradient id="waveStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(212,175,55,0)" />
            <stop offset="50%" stopColor="rgba(212,175,55,0.55)" />
            <stop offset="100%" stopColor="rgba(212,175,55,0)" />
          </linearGradient>
        </defs>
        <path
          d="M0 40 Q 120 0 240 40 T 480 40 T 720 40 T 960 40 T 1200 40 T 1440 40"
          fill="none"
          stroke="url(#waveStroke)"
          strokeWidth="2"
        />
        <path
          d="M0 55 Q 120 20 240 55 T 480 55 T 720 55 T 960 55 T 1200 55 T 1440 55"
          fill="none"
          stroke="url(#waveStroke)"
          strokeWidth="1.5"
          opacity="0.55"
        />
      </svg>
    </div>
  );
}
