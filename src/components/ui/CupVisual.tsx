import type { CSSProperties } from 'react';

interface CupVisualProps {
  /** When true, the cup lifts to expose its contents. */
  lifted?: boolean;
  /**
   * Visual height in pixels. Width scales proportionally so the cup keeps
   * its tapered shape. Defaults to a comfortable medium size.
   */
  size?: number;
  /** Optional className applied to the outer wrapper. */
  className?: string;
  /** Toggle the warm lantern glow under/around the cup. */
  glow?: boolean;
  /** How dramatic the lift transform should be (0 = none, 1 = default). */
  liftAmount?: number;
}

/**
 * A stylized wooden dice cup, viewed from the side.
 *
 * Inverted on the table: wide rim at the bottom (sealed against the table)
 * and a narrower closed bottom at the top. When `lifted` is true, the cup
 * translates upward and tilts slightly to suggest the player flipping it.
 *
 * Implemented purely with stacked divs and gradients — no SVG, no images —
 * so it scales freely and inherits the rest of the theme.
 */
export function CupVisual({
  lifted = false,
  size = 120,
  className = '',
  glow = false,
  liftAmount = 1,
}: CupVisualProps) {
  const width = Math.round(size * 0.95);

  // Lift enough that the rim clears dice stacked below (two rows + gap at demo sizes).
  const liftPx = Math.round(size * 0.88 * liftAmount);
  const wrapperStyle: CSSProperties = {
    width,
    height: size,
    transform: lifted
      ? `translateY(-${liftPx}px) rotate(-6deg)`
      : 'translateY(0) rotate(0deg)',
    transition:
      'transform 700ms cubic-bezier(0.34, 1.4, 0.64, 1), filter 400ms ease',
  };

  // Trapezoid: narrow at TOP (closed bottom of the cup), wide at BOTTOM (rim).
  const cupClip = 'polygon(14% 0, 86% 0, 100% 100%, 0% 100%)';

  return (
    <div
      className={['relative will-change-transform', className].join(' ')}
      style={wrapperStyle}
      aria-hidden
    >
      {glow ? (
        <span
          className="pointer-events-none absolute -inset-6 -z-10 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(244,162,97,0.45), rgba(244,162,97,0) 70%)',
          }}
        />
      ) : null}

      {/* Cup body — wood-textured trapezoid */}
      <div
        className="absolute inset-0"
        style={{
          clipPath: cupClip,
          background:
            'repeating-linear-gradient(90deg, rgba(0,0,0,0.22) 0 2px, transparent 2px ' +
            Math.max(10, Math.round(width / 6)) +
            'px), linear-gradient(180deg, #7a4d27 0%, #5c3a1f 60%, #432711 100%)',
          boxShadow: '0 18px 28px -10px rgba(0,0,0,0.7)',
        }}
      />

      {/* Lit side: subtle highlight stripe down the left */}
      <span
        aria-hidden
        className="pointer-events-none absolute"
        style={{
          left: '14%',
          top: '4%',
          bottom: '8%',
          width: '10%',
          borderRadius: '999px',
          background:
            'linear-gradient(180deg, rgba(255,220,170,0.45), rgba(255,220,170,0) 80%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Closed top of the cup (a narrow oval) */}
      <div
        className="absolute"
        style={{
          left: '14%',
          right: '14%',
          top: 0,
          height: Math.max(6, Math.round(size * 0.08)),
          transform: 'translateY(-50%)',
          borderRadius: '999px',
          background:
            'linear-gradient(180deg, #8a5a2f 0%, #5c3a1f 60%, #2e1a0a 100%)',
          boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.45)',
          border: '1px solid #2e1a0a',
        }}
      />

      {/* Gold band partway down the body */}
      <div
        className="absolute"
        style={{
          left: '5%',
          right: '5%',
          top: Math.round(size * 0.62),
          height: Math.max(3, Math.round(size * 0.045)),
          borderRadius: '999px',
          background:
            'linear-gradient(180deg, #f4d27a 0%, #b8860b 60%, #6b4a1f 100%)',
          boxShadow: '0 1px 0 rgba(0,0,0,0.4)',
        }}
      />

      {/* Rim shadow at the bottom (the open mouth resting on the table) */}
      <div
        className="absolute bottom-0 left-0 right-0"
        style={{
          height: Math.max(4, Math.round(size * 0.06)),
          background:
            'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 100%)',
        }}
      />

      {/* Faint base shadow under the cup (only visible when not lifted) */}
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-2 left-1/2 h-2 w-[110%] -translate-x-1/2 rounded-full bg-black/55 blur-sm transition-opacity"
        style={{ opacity: lifted ? 0 : 0.7 }}
      />
    </div>
  );
}
