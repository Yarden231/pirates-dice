import { useEffect, useState, type ReactNode } from 'react';
import {
  CompassIcon,
  CrossedSwordsIcon,
  CupIcon,
  DieIcon,
  EyeIcon,
  FlagIcon,
  LanternIcon,
  ScrollIcon,
  ShipWheelIcon,
  SkullIcon,
} from '../icons/PirateIcons';

export interface RuleNavItem {
  id: string;
  label: string;
  shortLabel: string;
  icon: ReactNode;
}

/**
 * Canonical ordered list of section anchors for the rules page.
 *
 * Exported so the page and the navigator stay in sync; if the order ever
 * changes both surfaces update at once.
 */
export const RULE_NAV_ITEMS: RuleNavItem[] = [
  {
    id: 'goal',
    label: 'Goal',
    shortLabel: 'Goal',
    icon: <FlagIcon className="h-4 w-4" />,
  },
  {
    id: 'setup',
    label: 'Setup',
    shortLabel: 'Setup',
    icon: <ShipWheelIcon className="h-4 w-4" />,
  },
  {
    id: 'betting',
    label: 'How betting works',
    shortLabel: 'Betting',
    icon: <ScrollIcon className="h-4 w-4" />,
  },
  {
    id: 'joker',
    label: 'Joker rule',
    shortLabel: 'Joker',
    icon: <LanternIcon className="h-4 w-4" />,
  },
  {
    id: 'actions',
    label: 'Player actions',
    shortLabel: 'Actions',
    icon: <CompassIcon className="h-4 w-4" />,
  },
  {
    id: 'raising',
    label: 'Raising bids',
    shortLabel: 'Raising',
    icon: <DieIcon value={5} size={18} />,
  },
  {
    id: 'liar',
    label: 'Liar',
    shortLabel: 'Liar',
    icon: <CrossedSwordsIcon className="h-4 w-4" />,
  },
  {
    id: 'exact',
    label: 'Exact / Bull',
    shortLabel: 'Exact',
    icon: <EyeIcon className="h-4 w-4" />,
  },
  {
    id: 'check',
    label: 'Check',
    shortLabel: 'Check',
    icon: <CupIcon className="h-4 w-4" />,
  },
  {
    id: 'blind',
    label: 'Blind Round',
    shortLabel: 'Blind',
    icon: <LanternIcon className="h-4 w-4" />,
  },
  {
    id: 'end-game',
    label: 'End of game',
    shortLabel: 'End',
    icon: <SkullIcon className="h-4 w-4" />,
  },
  {
    id: 'summary',
    label: 'Quick summary',
    shortLabel: 'Summary',
    icon: <ScrollIcon className="h-4 w-4" />,
  },
];

/**
 * Sticky in-page navigator for the rules.
 *
 * Renders as a vertical sidebar on `lg+` viewports and as a horizontally
 * scrollable chip strip on smaller screens. The active section is tracked
 * with `IntersectionObserver` so the highlighted item follows the user's
 * scroll position even when they jump between anchors.
 */
export function RulesNav() {
  const [activeId, setActiveId] = useState<string>(RULE_NAV_ITEMS[0].id);

  useEffect(() => {
    const ids = RULE_NAV_ITEMS.map((it) => it.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);

    if (elements.length === 0) return;

    // Track which sections are currently in the viewport. We pick the
    // first one whose top is past the navbar offset, which matches the
    // user's intuition of "the section I'm reading".
    const visibility = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibility.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibility.delete(entry.target.id);
          }
        }
        if (visibility.size === 0) return;
        // Pick the section in DOM order so the highlight moves naturally
        // as the user scrolls down.
        for (const id of ids) {
          if (visibility.has(id)) {
            setActiveId(id);
            break;
          }
        }
      },
      {
        // Trigger when a section's top crosses ~30% from the top of the
        // viewport — under the fixed navbar but above the fold.
        rootMargin: '-30% 0px -55% 0px',
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    // Use native anchor behavior but smooth-scroll manually so the URL
    // hash stays in sync without React Router intercepting it.
    event.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (window.history.replaceState) {
      window.history.replaceState(null, '', `#${id}`);
    }
    setActiveId(id);
  };

  return (
    <>
      {/* Mobile: sticky chip strip pinned below the global navbar */}
      <nav
        aria-label="Rule sections"
        className="sticky top-16 z-30 -mx-4 mb-6 border-y border-gold-500/15 bg-ocean-deep/85 backdrop-blur-md sm:-mx-6 lg:hidden"
      >
        <ul className="flex gap-2 overflow-x-auto px-4 py-3 sm:px-6">
          {RULE_NAV_ITEMS.map((item, idx) => {
            const active = item.id === activeId;
            return (
              <li key={item.id} className="shrink-0">
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleClick(e, item.id)}
                  aria-current={active ? 'true' : undefined}
                  className={[
                    'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-heading text-[0.7rem] uppercase tracking-[0.18em] transition-colors',
                    active
                      ? 'border-gold-400 bg-gold-500/15 text-gold-200'
                      : 'border-parchment-300/25 bg-ocean-700/40 text-parchment-200/85 hover:border-gold-500/50 hover:text-parchment-50',
                  ].join(' ')}
                >
                  <span
                    aria-hidden
                    className={[
                      'inline-flex h-5 w-5 items-center justify-center rounded-full text-[0.6rem] font-bold',
                      active
                        ? 'bg-gold-500 text-ocean-deep'
                        : 'bg-parchment-300/15 text-parchment-100/85',
                    ].join(' ')}
                  >
                    {idx + 1}
                  </span>
                  {item.shortLabel}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Desktop: vertical sticky sidebar */}
      <nav
        aria-label="Rule sections"
        className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
      >
        <p className="font-heading text-[0.7rem] uppercase tracking-[0.25em] text-parchment-200/70">
          Rule book
        </p>
        <ol className="mt-3 space-y-1">
          {RULE_NAV_ITEMS.map((item, idx) => {
            const active = item.id === activeId;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleClick(e, item.id)}
                  aria-current={active ? 'true' : undefined}
                  className={[
                    'group flex items-center gap-3 rounded-xl border px-3 py-2 font-heading text-sm tracking-[0.06em] transition-colors',
                    active
                      ? 'border-gold-400/60 bg-gold-500/10 text-gold-200 shadow-[0_0_18px_-8px_rgba(212,175,55,0.55)]'
                      : 'border-transparent text-parchment-200/85 hover:border-gold-500/40 hover:bg-ocean-700/40 hover:text-parchment-50',
                  ].join(' ')}
                >
                  <span
                    aria-hidden
                    className={[
                      'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.65rem] font-bold transition-colors',
                      active
                        ? 'bg-gold-500 text-ocean-deep'
                        : 'bg-parchment-300/15 text-parchment-100/85 group-hover:bg-gold-500/30',
                    ].join(' ')}
                  >
                    {idx + 1}
                  </span>
                  <span
                    aria-hidden
                    className={[
                      'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1 transition-colors',
                      active
                        ? 'bg-gold-500/15 text-gold-300 ring-gold-400/40'
                        : 'bg-ocean-700/40 text-parchment-200/85 ring-parchment-300/15 group-hover:text-gold-300',
                    ].join(' ')}
                  >
                    {item.icon}
                  </span>
                  <span className="min-w-0 truncate">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
