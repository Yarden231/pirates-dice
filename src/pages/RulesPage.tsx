import { RulesHero } from '../components/rules/RulesHero';
import { RulesNav } from '../components/rules/RulesNav';
import { BettingSection } from '../components/rules/sections/BettingSection';
import { BlindRoundSection } from '../components/rules/sections/BlindRoundSection';
import { CheckSection } from '../components/rules/sections/CheckSection';
import { EndOfGameSection } from '../components/rules/sections/EndOfGameSection';
import { ExactSection } from '../components/rules/sections/ExactSection';
import { GoalSection } from '../components/rules/sections/GoalSection';
import { JokerSection } from '../components/rules/sections/JokerSection';
import { LiarSection } from '../components/rules/sections/LiarSection';
import { PlayerActionsSection } from '../components/rules/sections/PlayerActionsSection';
import { QuickSummarySection } from '../components/rules/sections/QuickSummarySection';
import { RaisingBidsSection } from '../components/rules/sections/RaisingBidsSection';
import { SetupSection } from '../components/rules/sections/SetupSection';
import { WaveDivider } from '../components/ui/WaveDivider';

/**
 * Dedicated rules page.
 *
 * Twelve anchored sections matching the official rule book, paired with a
 * sticky in-page navigator. The navigator renders as a vertical sidebar
 * on desktop and as a horizontally scrollable chip strip on mobile. Each
 * section is its own component that owns its visual aid, so copy edits
 * stay isolated.
 */
export function RulesPage() {
  return (
    <>
      <RulesHero />

      <WaveDivider />

      <section className="relative pb-12 sm:pb-24" aria-label="Rule book">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <div className="grid items-start gap-5 sm:gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[18rem_minmax(0,1fr)]">
            <RulesNav />

            <div className="flex flex-col gap-4 sm:gap-8">
              <GoalSection />
              <SetupSection />
              <BettingSection />
              <JokerSection />
              <PlayerActionsSection />
              <RaisingBidsSection />
              <LiarSection />
              <ExactSection />
              <CheckSection />
              <BlindRoundSection />
              <EndOfGameSection />
              <QuickSummarySection />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
