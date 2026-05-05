import { useMemo, useState } from 'react';
import { SectionTitle } from '../ui/SectionTitle';
import { BidPill } from '../ui/BidPill';
import {
  CheckIcon,
  CloseIcon,
  CrossedSwordsIcon,
  EyeIcon,
} from '../icons/PirateIcons';

type Face = 1 | 2 | 3 | 4 | 5 | 6;

interface QuizBid {
  quantity: number;
  face: Face;
}

interface QuizQuestion {
  id: string;
  previous: QuizBid;
  candidates: QuizBid[];
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    previous: { quantity: 3, face: 5 },
    candidates: [
      { quantity: 4, face: 5 }, // valid (more dice)
      { quantity: 3, face: 6 }, // valid (higher face)
      { quantity: 2, face: 6 }, // invalid (fewer dice)
      { quantity: 3, face: 4 }, // invalid (lower face)
    ],
  },
  {
    id: 'q2',
    previous: { quantity: 5, face: 2 },
    candidates: [
      { quantity: 5, face: 3 }, // valid (higher face)
      { quantity: 6, face: 2 }, // valid (more dice)
      { quantity: 4, face: 6 }, // invalid (fewer dice — even with higher face)
      { quantity: 5, face: 2 }, // invalid (no change)
    ],
  },
];

/**
 * Decides whether a candidate bid is a legal raise of `previous`.
 *
 * Rule: a raise must either increase the quantity, or keep the same
 * quantity and pick a strictly higher face. Anything else is illegal.
 */
function isValidRaise(previous: QuizBid, candidate: QuizBid): boolean {
  if (candidate.quantity > previous.quantity) return true;
  if (
    candidate.quantity === previous.quantity &&
    candidate.face > previous.face
  )
    return true;
  return false;
}

interface CandidateState {
  /** Has the user clicked this candidate yet? */
  picked: boolean;
}

interface QuestionState {
  candidates: Record<string, CandidateState>;
}

function emptyState(question: QuizQuestion): QuestionState {
  const candidates: QuestionState['candidates'] = {};
  question.candidates.forEach((c) => {
    candidates[`${c.quantity}-${c.face}`] = { picked: false };
  });
  return { candidates };
}

interface RaiseQuizProps {
  /**
   * When true, render only the inner card (no outer section padding,
   * no SectionTitle). Used by the rules page where the parent
   * RuleSection already provides the heading.
   */
  embedded?: boolean;
}

export function RaiseQuiz({ embedded = false }: RaiseQuizProps = {}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [stateById, setStateById] = useState<Record<string, QuestionState>>(
    () => {
      const initial: Record<string, QuestionState> = {};
      QUESTIONS.forEach((q) => {
        initial[q.id] = emptyState(q);
      });
      return initial;
    },
  );

  const question = QUESTIONS[activeIndex];
  const qState = stateById[question.id];

  const summary = useMemo(() => {
    const picks = question.candidates.map((c) => {
      const key = `${c.quantity}-${c.face}`;
      const picked = qState.candidates[key]?.picked ?? false;
      return { ...c, picked, valid: isValidRaise(question.previous, c) };
    });
    const allPicked = picks.every((p) => p.picked);
    const correct = picks.filter((p) => p.picked && p.valid).length;
    const wrong = picks.filter((p) => p.picked && !p.valid).length;
    return { picks, allPicked, correct, wrong };
  }, [qState, question]);

  const togglePick = (candidateKey: string) => {
    setStateById((prev) => {
      const current = prev[question.id];
      const candidate = current.candidates[candidateKey];
      if (candidate.picked) return prev;
      return {
        ...prev,
        [question.id]: {
          candidates: {
            ...current.candidates,
            [candidateKey]: { picked: true },
          },
        },
      };
    });
  };

  const resetQuestion = () => {
    setStateById((prev) => ({
      ...prev,
      [question.id]: emptyState(question),
    }));
  };

  const inner = (
    <>
      {/* Question selector */}
      <div
        className={[
          'flex justify-center gap-2',
          embedded ? 'mt-2' : 'mt-12',
        ].join(' ')}
      >
          {QUESTIONS.map((q, i) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setActiveIndex(i)}
              className={[
                'rounded-full border px-4 py-1.5 font-heading text-xs uppercase tracking-[0.2em] transition-colors',
                i === activeIndex
                  ? 'border-gold-400 bg-gold-500/15 text-gold-200'
                  : 'border-parchment-300/25 bg-ocean-700/40 text-parchment-200/75 hover:border-gold-500/50 hover:text-parchment-50',
              ].join(' ')}
            >
              Round {i + 1}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-3xl border border-gold-500/25 bg-ocean-700/60 p-4 backdrop-blur-sm sm:mt-8 sm:p-10">
          {/* Previous bid */}
          <div className="flex flex-col items-center gap-2 sm:gap-3">
            <p className="font-heading text-[0.65rem] uppercase tracking-[0.18em] text-parchment-200/70 sm:text-[0.7rem] sm:tracking-[0.22em]">
              The pirate before you bid
            </p>
            <BidPill
              quantity={question.previous.quantity}
              face={question.previous.face}
              size="lg"
              variant="highlight"
            />
            <p className="text-xs text-parchment-200/85 sm:text-sm">
              Now it&rsquo;s your turn. Which of these would the table
              accept?
            </p>
          </div>

          {/* Candidates */}
          <ul className="mt-5 grid gap-2 sm:mt-8 sm:gap-3 sm:grid-cols-2">
            {summary.picks.map((c) => {
              const key = `${c.quantity}-${c.face}`;
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => togglePick(key)}
                    disabled={c.picked}
                    aria-pressed={c.picked}
                    className={[
                      'group flex w-full items-center justify-between rounded-2xl border px-3 py-2.5 text-left transition-all sm:px-4 sm:py-3',
                      c.picked
                        ? c.valid
                          ? 'border-emerald-500/55 bg-emerald-500/10 shadow-[0_0_18px_-6px_rgba(52,211,153,0.45)]'
                          : 'border-burgundy-500/55 bg-burgundy-700/15'
                        : 'border-parchment-300/25 bg-ocean-deep/40 hover:border-gold-400/60 hover:bg-ocean-deep/60',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-3">
                      <BidPill
                        quantity={c.quantity}
                        face={c.face}
                        size="md"
                        variant={
                          c.picked
                            ? c.valid
                              ? 'valid'
                              : 'invalid'
                            : 'parchment'
                        }
                      />
                      <span
                        className={[
                          'text-sm transition-opacity',
                          c.picked
                            ? 'opacity-100'
                            : 'opacity-60 group-hover:opacity-90',
                        ].join(' ')}
                      >
                        {c.picked ? (
                          c.valid ? (
                            <span className="text-emerald-300">
                              Legal raise
                            </span>
                          ) : (
                            <span className="text-burgundy-200">
                              Not allowed
                            </span>
                          )
                        ) : (
                          <span className="text-parchment-200/75">
                            Tap to check
                          </span>
                        )}
                      </span>
                    </div>
                    <span
                      aria-hidden
                      className={[
                        'inline-flex h-7 w-7 items-center justify-center rounded-full ring-1',
                        c.picked
                          ? c.valid
                            ? 'bg-emerald-500/20 text-emerald-300 ring-emerald-400/50'
                            : 'bg-burgundy-500/20 text-burgundy-200 ring-burgundy-400/40'
                          : 'bg-ocean-700/60 text-parchment-200/60 ring-parchment-300/25',
                      ].join(' ')}
                    >
                      {c.picked ? (
                        c.valid ? (
                          <CheckIcon className="h-4 w-4" />
                        ) : (
                          <CloseIcon className="h-4 w-4" />
                        )
                      ) : (
                        <EyeIcon className="h-4 w-4" />
                      )}
                    </span>
                  </button>
                  {c.picked ? (
                    <p
                      className={[
                        'mt-1.5 px-2 text-xs',
                        c.valid ? 'text-emerald-200/85' : 'text-burgundy-200/85',
                      ].join(' ')}
                    >
                      {explainOutcome(question.previous, c)}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {/* Reveal banner */}
          {summary.allPicked ? (
            <div className="mt-5 rounded-2xl border border-gold-500/30 bg-gold-500/10 p-3 text-parchment-100 sm:mt-8 sm:p-5">
              <p className="font-heading text-sm uppercase tracking-[0.2em] text-gold-300">
                Round complete
              </p>
              <p className="mt-1 text-base">
                You spotted{' '}
                <strong className="text-emerald-300">
                  {summary.correct} legal raises
                </strong>{' '}
                and{' '}
                <strong className="text-burgundy-200">
                  {summary.wrong} bad bids
                </strong>
                . The rule sticks: <em>more dice, or higher face.</em>
              </p>
              <button
                type="button"
                onClick={resetQuestion}
                className="mt-3 inline-flex items-center gap-2 rounded-full border border-parchment-300/30 px-3 py-1 font-heading text-[0.65rem] uppercase tracking-[0.22em] text-parchment-100 transition-colors hover:border-gold-400 hover:text-gold-300"
              >
                Try again
              </button>
            </div>
          ) : (
            <p className="mt-6 text-center text-xs text-parchment-200/60">
              Pick all {question.candidates.length} bids to finish the
              round.
            </p>
          )}
        </div>
    </>
  );

  if (embedded) {
    return <div>{inner}</div>;
  }

  return (
    <section
      id="raise-quiz"
      className="relative py-20 sm:py-24"
      aria-labelledby="raise-quiz-title"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Quick Quiz"
          title="Which raises are legal?"
          icon={<CrossedSwordsIcon className="h-3.5 w-3.5" />}
          description="Tap each bid to see if it's a legal raise. The rule is in the verdict — read it twice and you'll have it for life."
        />
        <h2 id="raise-quiz-title" className="sr-only">
          Which raises are legal
        </h2>
        {inner}
      </div>
    </section>
  );
}

function explainOutcome(prev: QuizBid, candidate: QuizBid): string {
  if (candidate.quantity > prev.quantity) {
    return `More dice than ${prev.quantity} — a legal raise on any face.`;
  }
  if (
    candidate.quantity === prev.quantity &&
    candidate.face > prev.face
  ) {
    return `Same quantity, higher face (${candidate.face} > ${prev.face}) — legal.`;
  }
  if (candidate.quantity < prev.quantity) {
    return `Fewer than ${prev.quantity} dice — never a legal raise.`;
  }
  if (candidate.face === prev.face) {
    return 'Same bid — you have to actually raise.';
  }
  return `Same quantity but a lower face (${candidate.face} < ${prev.face}) — not allowed.`;
}
