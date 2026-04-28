import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';

/**
 * Tiny home-grown router.
 *
 * The site only has two top-level pages (the marketing landing and the
 * dedicated rules page), so a context + popstate listener is plenty —
 * there's no need to pull in an external router dependency.
 *
 * Routes are matched on `window.location.pathname`. Hash navigation is
 * supported through `navigate(path, { hash })` so cross-page anchors
 * (e.g. clicking "Play Demo" while on /rules) scroll the right element
 * into view after the destination renders.
 */

interface NavigateOptions {
  /** Target element id to scroll into view after navigation. */
  hash?: string;
  /** Replace history entry instead of pushing a new one. */
  replace?: boolean;
}

interface RouterContextValue {
  path: string;
  navigate: (to: string, options?: NavigateOptions) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function scrollToHash(hash: string) {
  // Wait one frame so the new page has a chance to mount its sections.
  requestAnimationFrame(() => {
    const el = document.getElementById(hash);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

export function Router({ children }: { children: ReactNode }) {
  const [path, setPath] = useState<string>(() => window.location.pathname);

  useEffect(() => {
    const onPop = () => {
      setPath(window.location.pathname);
      const currentHash = window.location.hash.replace('#', '');
      if (currentHash) {
        scrollToHash(currentHash);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // On first load, honor any hash present in the URL (e.g. opening
  // /rules#wildcard directly).
  useEffect(() => {
    const initialHash = window.location.hash.replace('#', '');
    if (initialHash) scrollToHash(initialHash);
    // Run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigate = useCallback<RouterContextValue['navigate']>(
    (to, options) => {
      const url = options?.hash ? `${to}#${options.hash}` : to;
      const samePath = to === window.location.pathname;

      if (options?.replace) {
        window.history.replaceState(null, '', url);
      } else {
        window.history.pushState(null, '', url);
      }

      if (!samePath) {
        setPath(to);
      }

      if (options?.hash) {
        scrollToHash(options.hash);
      } else if (!samePath) {
        // Reset scroll on real page changes.
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [],
  );

  const value = useMemo(() => ({ path, navigate }), [path, navigate]);

  return (
    <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside a <Router>.');
  }
  return ctx;
}

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Path to navigate to (without hash). */
  to: string;
  /** Optional element id to scroll to after navigating. */
  hash?: string;
  children: ReactNode;
}

/**
 * In-app link. Falls back to a normal anchor for cmd/ctrl/shift clicks
 * (so opening links in new tabs still works).
 */
export function Link({
  to,
  hash,
  children,
  onClick,
  ...rest
}: LinkProps) {
  const { navigate } = useRouter();
  const href = hash ? `${to}#${hash}` : to;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.button !== 0) return;
    event.preventDefault();
    navigate(to, { hash });
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
