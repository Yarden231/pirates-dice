import { FinalCTA } from '../components/sections/FinalCTA';
import { HeroSection } from '../components/sections/HeroSection';
import { InteractiveRoundDemo } from '../components/sections/InteractiveRoundDemo';
import { PlayModesSection } from '../components/sections/PlayModesSection';
import { RulesTeaserSection } from '../components/sections/RulesTeaserSection';
import { StrategyTipsSection } from '../components/sections/StrategyTipsSection';
import { WhatIsGameSection } from '../components/sections/WhatIsGameSection';
import { WaveDivider } from '../components/ui/WaveDivider';

/**
 * Marketing landing page.
 *
 * The full rule book lives on its own dedicated `/rules` route now.
 * This page only keeps the high-level pitch (what is the game, where
 * can I play it, a hands-on demo, strategy tips) and points to the
 * rules page through `RulesTeaserSection`.
 */
export function HomePage() {
  return (
    <>
      <HeroSection />

      <WaveDivider />
      <WhatIsGameSection />

      <WaveDivider flip />
      <PlayModesSection />

      <WaveDivider />
      <RulesTeaserSection />

      <WaveDivider flip />
      <InteractiveRoundDemo />

      <WaveDivider />
      <StrategyTipsSection />

      <FinalCTA />
    </>
  );
}
