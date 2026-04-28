import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { BidPill } from '../ui/BidPill';
import { CupVisual } from '../ui/CupVisual';
import {
  CheckIcon,
  CompassIcon,
  CrossedSwordsIcon,
  CupIcon,
  DieIcon,
  LanternIcon,
  ScrollIcon,
  ShipWheelIcon,
  SkullIcon,
} from '../icons/PirateIcons';

type Face = 1 | 2 | 3 | 4 | 5 | 6;

interface Step {
  id: string;
  title: string;
  shortTitle: string;
  icon: ReactNode;
  body: ReactNode;
  visual: ReactNode;
  tip: ReactNode;
}

/* =========================================================================
 * Step visuals
 * ======================================================================= */

/** Setup: 4 cups in a row with 5 dice tucked under each. */
function SetupVisual() {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-3">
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
      <p className="mt-2 font-heading text-xs uppercase tracking-[0.2em] text-parchment-200/70">
        4 pirates × 5 dice = 20 dice on the table
      </p>
    </div>
  );
}

/** Roll: a lifted cup revealing a private roll only the player can see. */
function RollVisual() {
  const [lifted, setLifted] = useState(false);
  // Auto-toggle so the user sees the affordance immediately.
  useEffect(() => {
    const t1 = setTimeout(() => setLifted(true), 400);
    const t2 = setTimeout(() => setLifted(false), 2400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const roll: Face[] = [3, 5, 1, 4, 5];

  return (
    <button
      type="button"
      onClick={() => setLifted((v) => !v)}
      className="group relative flex w-full flex-col items-center justify-center gap-3 rounded-2xl py-4 outline-none transition-colors focus-visible:bg-ocean-700/40"
      aria-label={lifted ? 'Hide roll' : 'Reveal roll'}
    >
      <div className="relative flex h-32 items-end justify-center">
        <CupVisual lifted={lifted} liftAmount={0.85} size={120} glow={lifted} />
        <div
          aria-hidden
          className={[
            'absolute inset-x-0 bottom-2 flex items-center justify-center gap-1 transition-opacity',
            lifted ? 'opacity-100' : 'opacity-0',
          ].join(' ')}
        >
          {roll.map((face, idx) => (
            <DieIcon key={idx} value={face} size={32} />
          ))}
        </div>
      </div>
      <p className="font-heading text-xs uppercase tracking-[0.2em] text-parchment-200/70">
        {lifted ? 'Only you see this' : 'Tap the cup to peek'}
      </p>
    </button>
  );
}

/** Bid: a parchment "speech" of "Three 4s." with a BidPill. */
function BidVisual() {
  const [face, setFace] = useState<Face>(4);
  const [quantity, setQuantity] = useState(3);

  // Slowly cycle through a few sample bids so the user sees the shape.
  useEffect(() => {
    const samples: Array<[number, Face]> = [
      [3, 4],
      [4, 5],
      [5, 6],
      [2, 3],
    ];
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % samples.length;
      const [q, f] = samples[i];
      setQuantity(q);
      setFace(f);
    }, 2400);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex w-full flex-col items-center justify-center gap-4">
      <div className="parchment parchment-stained inline-flex items-center gap-3 rounded-full px-5 py-3 shadow-2xl">
        <span className="font-heading text-sm uppercase tracking-[0.18em] text-burgundy-700">
          Player A:
        </span>
        <span className="font-display text-2xl leading-none text-parchment-800 sm:text-3xl">
          “{quantity} {face}s”
        </span>
      </div>
      <BidPill quantity={quantity} face={face} size="lg" variant="highlight" />
      <p className="font-heading text-xs uppercase tracking-[0.2em] text-parchment-200/70">
        Bid = quantity × face — across the whole table
      </p>
    </div>
  );
}

/** Raise: previous bid + valid raises (gold) and invalid (red, dashed). */
function RaiseVisual() {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-5">
      <div className="flex flex-col items-center gap-2">
        <p className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-parchment-200/70">
          Previous bid
        </p>
        <BidPill quantity={3} face={5} size="lg" variant="parchment" />
      </div>

      <div className="flex flex-col items-center gap-1">
        <span aria-hidden className="text-2xl text-gold-400/80">
          ↓
        </span>
      </div>

      <div className="grid w-full grid-cols-2 gap-3 sm:gap-4">
        <div className="flex flex-col items-center gap-2 rounded-xl border border-emerald-700/35 bg-emerald-900/15 p-3">
          <p className="font-heading text-[0.62rem] uppercase tracking-[0.2em] text-emerald-300">
            Valid raises
          </p>
          <BidPill quantity={4} face={5} size="md" variant="valid" />
          <BidPill quantity={3} face={6} size="md" variant="valid" />
          <p className="text-[0.7rem] text-parchment-200/70">
            More dice <em>or</em> higher face
          </p>
        </div>
        <div className="flex flex-col items-center gap-2 rounded-xl border border-burgundy-500/35 bg-burgundy-900/15 p-3">
          <p className="font-heading text-[0.62rem] uppercase tracking-[0.2em] text-burgundy-300">
            Not allowed
          </p>
          <BidPill quantity={2} face={6} size="md" variant="invalid" />
          <BidPill quantity={3} face={4} size="md" variant="invalid" />
          <p className="text-[0.7rem] text-parchment-200/70">
            Fewer dice or lower face
          </p>
        </div>
      </div>
    </div>
  );
}

/** Wildcard: 3 fours + 2 ones lighting up as wilds. */
function WildcardVisual() {
  const [showWild, setShowWild] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setShowWild((v) => !v), 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex w-full flex-col items-center justify-center gap-4">
      <div className="flex items-center gap-2 sm:gap-3">
        <DieIcon value={4} size={48} />
        <DieIcon value={4} size={48} />
        <DieIcon value={4} size={48} />
        <span className="px-1 font-heading text-lg text-gold-400">+</span>
        <div className="relative">
          <DieIcon value={1} size={48} />
          <span
            aria-hidden
            className={[
              'absolute -top-2 -right-2 inline-flex h-5 w-5 items-center justify-center rounded-full text-[0.65rem] font-bold ring-2 ring-ocean-700 transition-colors',
              showWild
                ? 'bg-gold-500 text-ocean-deep'
                : 'bg-gold-500/30 text-gold-200',
            ].join(' ')}
          >
            ★
          </span>
        </div>
        <div className="relative">
          <DieIcon value={1} size={48} />
          <span
            aria-hidden
            className={[
              'absolute -top-2 -right-2 inline-flex h-5 w-5 items-center justify-center rounded-full text-[0.65rem] font-bold ring-2 ring-ocean-700 transition-colors',
              showWild
                ? 'bg-gold-500 text-ocean-deep'
                : 'bg-gold-500/30 text-gold-200',
            ].join(' ')}
          >
            ★
          </span>
        </div>
      </div>
      <p
        className={[
          'rounded-xl border px-3 py-1.5 font-heading text-sm uppercase tracking-[0.18em] transition-colors',
          showWild
            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
            : 'border-parchment-300/35 bg-ocean-deep/40 text-parchment-200/70',
        ].join(' ')}
      >
        {showWild ? 'Counts as five 4s' : 'Three 4s + two 1s…'}
      </p>
    </div>
  );
}

/** Resolution: 5 dice, one struck out, with a skull. */
function ResolveVisual() {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-4">
      <div className="flex items-center gap-1.5 sm:gap-2">
        {([6, 3, 4, 2, 5] as Face[]).map((v, i) => (
          <div key={i} className="relative">
            <DieIcon value={v} size={42} />
            {i === 4 ? (
              <>
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-md bg-burgundy-700/60"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 flex items-center justify-center text-burgundy-100"
                >
                  <SkullIcon className="h-6 w-6" />
                </span>
              </>
            ) : null}
          </div>
        ))}
      </div>
      <p className="font-heading text-xs uppercase tracking-[0.2em] text-parchment-200/70">
        Lose one die — keep playing with the rest
      </p>
      <p className="rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-xs text-gold-300">
        Last pirate with dice wins the table
      </p>
    </div>
  );
}

/* =========================================================================
 * Steps
 * ======================================================================= */

const STEPS: Step[] = [
  {
    id: 'setup',
    title: 'Take a seat',
    shortTitle: 'Setup',
    icon: <ShipWheelIcon className="h-5 w-5" />,
    visual: <SetupVisual />,
    body: (
      <p>
        Each pirate starts with a <strong>cup</strong> and{' '}
        <strong>5 dice</strong>. With 4 players that&rsquo;s 20 dice across
        the whole table — and that total matters for every bid.
      </p>
    ),
    tip: (
      <>
        Tip: the table&rsquo;s total <em>shrinks</em> as players lose
        dice. Bids that were safe early get reckless late.
      </>
    ),
  },
  {
    id: 'roll',
    title: 'Roll in secret',
    shortTitle: 'Roll',
    icon: <CupIcon className="h-5 w-5" />,
    visual: <RollVisual />,
    body: (
      <p>
        Roll your dice <strong>under the cup</strong> and peek. Only you
        see your roll — everyone else is reading body language.
      </p>
    ),
    tip: (
      <>
        Your 5 dice are the <em>only facts</em> you have. Anchor every
        estimate to them.
      </>
    ),
  },
  {
    id: 'bid',
    title: 'Make a bid',
    shortTitle: 'Bid',
    icon: <ScrollIcon className="h-5 w-5" />,
    visual: <BidVisual />,
    body: (
      <p>
        On your turn, claim a <strong>quantity</strong> of a{' '}
        <strong>face</strong> across the <em>entire table</em>. Saying
        “three 4s” means there are <em>at least</em> three 4s in play.
      </p>
    ),
    tip: <>Bigger crews → bids climb fast.</>,
  },
  {
    id: 'raise-or-call',
    title: 'Raise or call “Liar”',
    shortTitle: 'Raise / Call',
    icon: <CrossedSwordsIcon className="h-5 w-5" />,
    visual: <RaiseVisual />,
    body: (
      <>
        <p>
          The next pirate must either <strong>raise</strong> the bid or
          call <strong>“Liar.”</strong> A legal raise:
        </p>
        <ul className="mt-2 space-y-1.5 text-[0.95rem]">
          <li className="flex gap-2">
            <span className="text-gold-400">•</span>
            <span>
              Increases the <strong>quantity</strong> (any face), <em>or</em>
            </span>
          </li>
          <li className="flex gap-2">
            <span className="text-gold-400">•</span>
            <span>
              Keeps the quantity and picks a <strong>higher face</strong>.
            </span>
          </li>
        </ul>
      </>
    ),
    tip: (
      <>
        Calling “Liar” ends the round and forces a reveal — make sure
        you mean it.
      </>
    ),
  },
  {
    id: 'wildcard',
    title: 'Ones are wild',
    shortTitle: 'Wildcards',
    icon: <LanternIcon className="h-5 w-5" />,
    visual: <WildcardVisual />,
    body: (
      <p>
        When dice are revealed, count the matching face <em>plus</em>{' '}
        every <strong>1</strong> on the table — 1s are{' '}
        <strong>wildcards</strong> and stand in for any face.
      </p>
    ),
    tip: (
      <>
        Most bids are more believable than they sound. Don&rsquo;t call
        too early.
      </>
    ),
  },
  {
    id: 'resolve',
    title: 'Lose a die, sail on',
    shortTitle: 'Resolve',
    icon: <SkullIcon className="h-5 w-5" />,
    visual: <ResolveVisual />,
    body: (
      <p>
        The loser of the call sets aside <strong>one die</strong>.
        Surviving pirates reroll, and a new round begins. The last
        pirate with dice <strong>wins the table</strong>.
      </p>
    ),
    tip: (
      <>
        Out of dice = out of the game. Play smart with your last few.
      </>
    ),
  },
];

/* =========================================================================
 * Tour shell
 * ======================================================================= */

export function InteractiveStepTour() {
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const total = STEPS.length;

  const goTo = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(i, total - 1));
      setIndex(next);
    },
    [total],
  );

  const isFirst = index === 0;
  const isLast = index === total - 1;

  // Keyboard navigation: ←/→ when the tour panel is focused.
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(index + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(index - 1);
      }
    },
    [goTo, index],
  );

  const progress = useMemo(() => ((index + 1) / total) * 100, [index, total]);

  return (
    <section
      id="step-tour"
      className="relative py-20 sm:py-24"
      aria-labelledby="step-tour-title"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="flex flex-col items-center gap-4 text-center">
          <span className="eyebrow">
            <span className="text-gold-400">
              <CompassIcon className="h-3.5 w-3.5" />
            </span>
            Interactive Walkthrough
          </span>
          <h2
            id="step-tour-title"
            className="font-display text-4xl leading-tight text-parchment-50 sm:text-5xl md:text-6xl"
            style={{ textShadow: '0 2px 24px rgba(0,0,0,0.45)' }}
          >
            Six steps to play like a captain
          </h2>
          <p className="max-w-2xl text-base text-parchment-200/90 sm:text-lg">
            Click through the steps below — each one shows the rule, a
            visual aid, and a quick example so it sticks.
          </p>
          <span
            aria-hidden
            className="mt-1 inline-block h-[3px] w-28 rounded-full bg-[linear-gradient(90deg,transparent,var(--color-gold-500),transparent)]"
          />
        </header>

        {/* Step pills */}
        <ol
          role="tablist"
          aria-label="Rule steps"
          className="mt-12 flex flex-wrap justify-center gap-2 sm:gap-3"
        >
          {STEPS.map((s, i) => {
            const active = i === index;
            const done = i < index;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`step-panel-${s.id}`}
                  id={`step-tab-${s.id}`}
                  onClick={() => goTo(i)}
                  className={[
                    'group inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-heading uppercase tracking-[0.18em] transition-all',
                    active
                      ? 'border-gold-400 bg-gold-500/15 text-gold-200 shadow-[0_0_18px_-4px_rgba(212,175,55,0.6)]'
                      : done
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200/90 hover:border-emerald-400'
                        : 'border-parchment-300/25 bg-ocean-700/40 text-parchment-200/75 hover:border-gold-500/50 hover:text-parchment-50',
                  ].join(' ')}
                >
                  <span
                    aria-hidden
                    className={[
                      'inline-flex h-5 w-5 items-center justify-center rounded-full text-[0.65rem] font-bold',
                      active
                        ? 'bg-gold-500 text-ocean-deep'
                        : done
                          ? 'bg-emerald-500 text-ocean-deep'
                          : 'bg-parchment-300/15 text-parchment-200/85',
                    ].join(' ')}
                  >
                    {done ? <CheckIcon className="h-3 w-3" /> : i + 1}
                  </span>
                  <span className="hidden sm:inline">{s.shortTitle}</span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Progress bar */}
        <div className="mx-auto mt-5 h-1 max-w-md overflow-hidden rounded-full bg-ocean-700/60">
          <div
            className="h-full rounded-full bg-linear-to-r from-gold-500/50 via-gold-400 to-gold-500/50 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Active step panel */}
        <div
          role="tabpanel"
          id={`step-panel-${step.id}`}
          aria-labelledby={`step-tab-${step.id}`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="mt-8 rounded-3xl border border-gold-500/25 bg-ocean-700/60 p-6 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.75)] backdrop-blur-sm outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 sm:p-10"
        >
          <div className="grid gap-8 md:grid-cols-5 md:items-center">
            {/* Visual */}
            <div className="md:col-span-2">
              <div
                key={step.id}
                className="flex min-h-[14rem] items-center justify-center rounded-2xl border border-gold-500/15 bg-ocean-deep/40 p-4 animate-rise sm:min-h-[16rem]"
              >
                {step.visual}
              </div>
            </div>

            {/* Copy */}
            <div className="md:col-span-3">
              <p className="font-heading text-[0.7rem] uppercase tracking-[0.25em] text-parchment-200/70">
                Step {index + 1} of {total}
              </p>
              <h3 className="mt-2 flex items-center gap-3 font-display text-3xl text-parchment-50 sm:text-4xl">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-burgundy-500/20 text-burgundy-300 ring-1 ring-burgundy-400/40">
                  {step.icon}
                </span>
                {step.title}
              </h3>
              <div className="mt-3 text-base leading-relaxed text-parchment-200/95 sm:text-lg">
                {step.body}
              </div>
              <div className="mt-5 inline-flex max-w-full items-start gap-2 rounded-xl border border-gold-500/25 bg-gold-500/5 px-3.5 py-2.5 text-sm text-parchment-200/95">
                <span
                  aria-hidden
                  className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-500/20 text-gold-300"
                >
                  <LanternIcon className="h-3.5 w-3.5" />
                </span>
                <span>{step.tip}</span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-gold-500/15 pt-5">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              disabled={isFirst}
              className="inline-flex items-center gap-2 rounded-full border border-parchment-300/30 px-4 py-2 font-heading text-xs uppercase tracking-[0.2em] text-parchment-100 transition-all hover:border-gold-400 hover:text-gold-300 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-parchment-300/30 disabled:hover:text-parchment-100"
            >
              <span aria-hidden>←</span>
              Previous
            </button>

            <p className="font-heading text-[0.7rem] uppercase tracking-[0.22em] text-parchment-200/60">
              Use ← / → to navigate
            </p>

            <button
              type="button"
              onClick={() => goTo(index + 1)}
              disabled={isLast}
              className="btn-primary text-xs sm:text-sm"
            >
              {isLast ? 'Finished' : 'Next step'}
              {isLast ? null : <span aria-hidden>→</span>}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
