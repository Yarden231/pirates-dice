import { useEffect, useState } from 'react';
import { Link, useRouter } from '../router';
import {
  CloseIcon,
  MenuIcon,
  ShipWheelIcon,
} from './icons/PirateIcons';

interface NavLink {
  label: string;
  /** Target path. Use "/" for home + "hash" to scroll to a section. */
  to: string;
  hash?: string;
}

const NAV_LINKS: NavLink[] = [
  { label: 'How to Play', to: '/rules' },
  { label: 'Play Demo', to: '/', hash: 'round-demo' },
  { label: 'Play Modes', to: '/', hash: 'play-modes' },
  { label: 'Strategy', to: '/', hash: 'strategy' },
];

/**
 * Sticky navigation bar.
 *
 * - Stays transparent at the top of the page, then upgrades to a subtle
 *   blurred background once the user starts scrolling, so the hero stays
 *   cinematic but the nav remains readable later on.
 * - Mobile: collapses links into a slide-down menu behind a hamburger button.
 * - Knows about the in-app router so anchor links work whether you're
 *   already on the matching page or coming from another one.
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { path } = useRouter();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [path]);

  const handlePlay = () => {
    // Placeholder — wire up real navigation when the game route exists.
    // eslint-disable-next-line no-alert
    alert('Hoist the colors! Heading to the lobby…');
  };

  return (
    <header
      className={[
        'fixed inset-x-0 top-0 z-50 transition-colors duration-300',
        scrolled
          ? 'border-b border-gold-500/20 bg-ocean-deep/80 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent',
      ].join(' ')}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          className="group flex items-center gap-2 text-parchment-50"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold-500/60 bg-ocean-700/70 text-gold-400 transition-transform group-hover:rotate-12">
            <ShipWheelIcon className="h-5 w-5" />
          </span>
          <span className="font-display text-2xl tracking-wide">
            Pirate&rsquo;s Dice
          </span>
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <Link
                to={link.to}
                hash={link.hash}
                className="group relative font-heading text-sm uppercase tracking-[0.2em] text-parchment-200 transition-colors hover:text-gold-400"
              >
                {link.label}
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-0 h-px w-0 bg-gold-400 transition-all group-hover:w-full"
                />
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden md:block">
          <button type="button" onClick={handlePlay} className="btn-primary">
            Play Now
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gold-500/30 text-parchment-100 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? (
            <CloseIcon className="h-5 w-5" />
          ) : (
            <MenuIcon className="h-5 w-5" />
          )}
        </button>
      </nav>

      <div
        id="mobile-nav"
        className={[
          'overflow-hidden border-t border-gold-500/15 bg-ocean-deep/95 backdrop-blur-md transition-[max-height,opacity] duration-300 md:hidden',
          open ? 'max-h-72 opacity-100' : 'max-h-0 opacity-0',
        ].join(' ')}
      >
        <ul className="flex flex-col gap-1 px-4 py-3 sm:px-6">
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <Link
                to={link.to}
                hash={link.hash}
                onClick={() => setOpen(false)}
                className="block rounded-md px-3 py-3 font-heading text-sm uppercase tracking-[0.2em] text-parchment-100 hover:bg-ocean-600/60 hover:text-gold-400"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="px-1 pt-2 pb-3">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                handlePlay();
              }}
              className="btn-primary w-full justify-center"
            >
              Play Now
            </button>
          </li>
        </ul>
      </div>
    </header>
  );
}
