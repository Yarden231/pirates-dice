import { Link } from '../../router';
import { SectionTitle } from '../ui/SectionTitle';
import { ScrollIcon } from '../icons/PirateIcons';

/**
 * Compact teaser for the rules page.
 *
 * The landing page intentionally only hints at the rules. The full
 * rule book lives at `/rules` — this section is the funnel.
 */
export function RulesTeaserSection() {
  return (
    <section
      id="rules-teaser"
      className="relative py-12 sm:py-24"
      aria-labelledby="rules-teaser-title"
    >
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="The Rules"
          title="A bluffing game with a few twists"
          icon={<ScrollIcon className="h-3.5 w-3.5" />}
          description="1s are jokers, calls include Liar, Exact, and Check, and a single-die pirate triggers a Blind Round. The full rule book lives one click away."
        />
        <h2 id="rules-teaser-title" className="sr-only">
          A bluffing game with a few twists
        </h2>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-10">
          <Link to="/rules" className="btn-primary text-sm sm:text-base">
            <ScrollIcon className="h-4 w-4" />
            Read the rule book
            <span aria-hidden>→</span>
          </Link>
          <Link
            to="/rules"
            hash="blind"
            className="font-heading text-sm uppercase tracking-[0.2em] text-parchment-200 underline-offset-4 transition-colors hover:text-gold-400 hover:underline"
          >
            Jump to Blind Round
          </Link>
        </div>
      </div>
    </section>
  );
}
