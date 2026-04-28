import { CheatSheet } from '../components/rules/CheatSheet';
import { InteractiveStepTour } from '../components/rules/InteractiveStepTour';
import { RaiseQuiz } from '../components/rules/RaiseQuiz';
import { RulesHero } from '../components/rules/RulesHero';
import { WildcardInteractive } from '../components/rules/WildcardInteractive';
import { WaveDivider } from '../components/ui/WaveDivider';

/**
 * Dedicated rules page.
 *
 * Designed for fast learning: short copy, lots of visual aids, and a
 * couple of small interactions (a stepper, a face picker, a quiz) so
 * the rules stick on first read.
 */
export function RulesPage() {
  return (
    <>
      <RulesHero />

      <WaveDivider />
      <InteractiveStepTour />

      <WaveDivider flip />
      <WildcardInteractive />

      <WaveDivider />
      <RaiseQuiz />

      <WaveDivider flip />
      <CheatSheet />
    </>
  );
}
