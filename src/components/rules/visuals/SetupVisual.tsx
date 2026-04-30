import { CupVisual } from '../../ui/CupVisual';

/**
 * 4 cups in a row with 5 dice tucked under each — the same illustration
 * the original step tour used, lifted out so the Setup section can reuse
 * it without pulling in the rest of the tour.
 */
export function SetupVisual() {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-3 py-2">
      <div className="flex items-end justify-center gap-3 sm:gap-5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col items-center">
            <CupVisual size={68} />
            <div className="mt-1.5 flex gap-0.5">
              {Array.from({ length: 5 }).map((_, j) => (
                <span
                  key={j}
                  className="block h-1.5 w-1.5 rounded-full bg-gold-500/80 shadow-[0_0_6px_rgba(212,175,55,0.6)]"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-center font-heading text-xs uppercase tracking-[0.2em] text-parchment-200/75">
        4 pirates × 5 dice = 20 dice on the table
      </p>
    </div>
  );
}
