import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { RulesPage } from './pages/RulesPage';
import { Router, useRouter } from './router';

/**
 * Pirate's Dice site shell.
 *
 * Two top-level pages:
 *   - "/"      → marketing landing page (HomePage)
 *   - "/rules" → interactive rules walkthrough (RulesPage)
 *
 * Anything we don't recognize falls back to HomePage so deep-links
 * never end up on a blank screen.
 */
function AppContent() {
  const { path } = useRouter();

  let page = <HomePage />;
  if (path === '/rules' || path.startsWith('/rules/')) {
    page = <RulesPage />;
  }

  return (
    <div className="relative min-h-screen text-parchment-100">
      <Navbar />
      <main>{page}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
