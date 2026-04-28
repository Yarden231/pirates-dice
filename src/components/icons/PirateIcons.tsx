import type { SVGProps } from 'react';

/**
 * Inline SVG icons used across the landing page.
 * Each icon inherits color via `currentColor` so callers can recolor them
 * with Tailwind's text-* utilities.
 */

type IconProps = SVGProps<SVGSVGElement>;

const baseProps = {
  xmlns: 'http://www.w3.org/2000/svg',
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  strokeWidth: 1.6,
  viewBox: '0 0 24 24',
  'aria-hidden': true,
};

export function SkullIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M5 11.5C5 7.36 8.13 4 12 4s7 3.36 7 7.5c0 2.07-.86 3.93-2.25 5.25V19a1 1 0 0 1-1 1h-1.25v-2h-1v2h-3v-2h-1v2H8.25a1 1 0 0 1-1-1v-2.25C5.86 15.43 5 13.57 5 11.5Z" />
      <circle cx="9" cy="11.5" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="15" cy="11.5" r="1.6" fill="currentColor" stroke="none" />
      <path d="M11 15.5h2" />
    </svg>
  );
}

export function CompassIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <path d="m12 4 1.6 6L12 12 10.4 10Z" fill="currentColor" />
      <path d="m12 20-1.6-6L12 12l1.6 2Z" />
      <path d="M3 12h2M19 12h2M12 3v2M12 19v2" />
    </svg>
  );
}

export function ShipWheelIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="12" r="3.2" />
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5v5M12 15.5v5M3.5 12h5M15.5 12h5M6 6l3.5 3.5M14.5 14.5 18 18M6 18l3.5-3.5M14.5 9.5 18 6" />
    </svg>
  );
}

export function MapIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M3 6.5 9 4l6 2 6-2v13.5l-6 2-6-2-6 2.5z" />
      <path d="M9 4v15.5M15 6v15.5" />
      <path d="M6 14.5c1.5-1 2.5-1 4 0" />
      <path d="m17 11 1 1-1 1-1-1z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CoinIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <ellipse cx="12" cy="12" rx="8" ry="3.5" />
      <path d="M4 12v3c0 1.93 3.58 3.5 8 3.5s8-1.57 8-3.5v-3" />
      <path d="M9.5 11.7c.6.5 1.5.8 2.5.8s1.9-.3 2.5-.8" />
    </svg>
  );
}

export function LanternIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M12 3v2" />
      <path d="M8 5h8" />
      <path d="M9 5v2c-1 0-2 1-2 2v8c0 1 1 2 2 2h6c1 0 2-1 2-2V9c0-1-1-2-2-2V5" />
      <path d="M9 11h6M9 15h6" />
      <path d="M11 19v2h2v-2" />
      <circle cx="12" cy="11" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WaveIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M3 12c2 0 2-2 4.5-2S10 12 12 12s2-2 4.5-2S19 12 21 12" />
      <path d="M3 17c2 0 2-2 4.5-2S10 17 12 17s2-2 4.5-2S19 17 21 17" />
    </svg>
  );
}

export function AnchorIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <circle cx="12" cy="5.5" r="1.8" />
      <path d="M12 7.3v13.2" />
      <path d="M9 10.5h6" />
      <path d="M5 14c0 4 3 6.5 7 6.5s7-2.5 7-6.5" />
    </svg>
  );
}

export function ScrollIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M5 5h11a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5Z" />
      <path d="M5 5a2 2 0 1 0 0 4h2" />
      <path d="M19 17a2 2 0 1 1 0 4h-2" />
      <path d="M9 9h7M9 13h7M9 17h5" />
    </svg>
  );
}

export function CrossedSwordsIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="m4 4 9 9" />
      <path d="m20 4-9 9" />
      <path d="M3 14h3l-1 6h-2z" />
      <path d="M21 14h-3l1 6h2z" />
      <path d="m11 13 2 2" />
    </svg>
  );
}

export function CupIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M6 6h12l-1 12a2 2 0 0 1-2 1.8H9A2 2 0 0 1 7 18Z" />
      <path d="M5 5.5h14" />
      <path d="M9 10v4M12 10v4M15 10v4" />
    </svg>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7S2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function FlagIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M5 21V4" />
      <path d="M5 4h11l-2 4 2 4H5" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="m4 12 5 5L20 6" strokeWidth="2.2" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...baseProps} {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

/**
 * A single die face. `value` (1-6) renders the matching pip pattern.
 */
export function DieIcon({
  value = 5,
  size = 64,
  className = '',
}: {
  value?: 1 | 2 | 3 | 4 | 5 | 6;
  size?: number;
  className?: string;
}) {
  // Pip positions on a 3x3 grid (indices 0..8, left-to-right, top-to-bottom).
  const patterns: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };

  const pips = patterns[value];
  const pipCoords = pips.map((i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    // Map grid (0,1,2) to coordinates (20, 32, 44) inside a 64-wide square
    return { x: 20 + col * 12, y: 20 + row * 12 };
  });

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`die-face-${value}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fbf2d8" />
          <stop offset="55%" stopColor="#f5e6c4" />
          <stop offset="100%" stopColor="#d4b87a" />
        </linearGradient>
        <linearGradient id={`die-edge-${value}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b8860b" />
          <stop offset="100%" stopColor="#6b4a1f" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="12"
        fill={`url(#die-face-${value})`}
        stroke={`url(#die-edge-${value})`}
        strokeWidth="2"
      />
      {/* Subtle highlight */}
      <path
        d="M10 10 Q14 6 30 8"
        stroke="rgba(255,255,255,0.6)"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {pipCoords.map((p, idx) => (
        <circle key={idx} cx={p.x} cy={p.y} r="3.4" fill="#1a1208" />
      ))}
    </svg>
  );
}
