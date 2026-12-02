import React, { useState, useMemo, useRef } from "react";
import { VocabEntry } from "../../data/vocabPrep/vocabUnits";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  RefreshCw,
  ArrowRight,
  Eye,
  Target,
} from "lucide-react";

export interface BlankQuestion {
  entry: VocabEntry;
  sentence: string;
}

interface WordBankSheetProps {
  title: string;
  subtitle: string;
  items: BlankQuestion[];
  /** "practice" allows clearing/retrying missed blanks without spoiling answers; "exam" grades all at once with full review */
  mode: "practice" | "exam";
  onComplete: (result: {
    correctIds: string[];
    missedEntries: VocabEntry[];
    percentage: number;
  }) => void;
  onPracticeMissed?: (missedEntries: VocabEntry[]) => void;
  onNextStep?: () => void;
  nextStepLabel?: string;
  onShuffleFresh?: () => void;
  onSuccessSound: () => void;
  onMissSound: () => void;
  onVictorySound: () => void;
}

/**
 * Paper-test style sticky Word Bank + Fill-in-the-Blank sentence sheet.
 * Accessible keyboard & touch interactions: click any blank (or auto-advance),
 * then click a word in the bank to slot it in; click a filled blank to return its word.
 */
export const WordBankSheet: React.FC<WordBankSheetProps> = ({
  title,
  subtitle,
  items,
  mode,
  onComplete,
  onPracticeMissed,
  onNextStep,
  nextStepLabel = "Continue",
  onShuffleFresh,
  onSuccessSound,
  onMissSound,
  onVictorySound,
}) => {
  // Map of item index -> placed word string
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [activeBlankIdx, setActiveBlankIdx] = useState<number | null>(0);
  const [graded, setGraded] = useState<boolean>(false);
  const [revealedMissed, setRevealedMissed] = useState<boolean>(false);
  const [liveStatus, setLiveStatus] = useState<string>("");

  const topRef = useRef<HTMLDivElement | null>(null);

  // Alphabetized word bank matching real paper exams
  const wordBank = useMemo(() => {
    return [...items.map((item) => item.entry.word)].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [items]);

  // Track which words are currently placed in blanks
  const placedWords = useMemo(() => {
    const set = new Set<string>();
    (Object.values(answers) as string[]).forEach((w) => {
      if (w) set.add(w);
    });
    return set;
  }, [answers]);

  const filledCount = Object.values(answers).filter(Boolean).length;
  const remainingCount = items.length - filledCount;

  const findNextEmptyBlank = (
    nextAnswers: Record<number, string>,
    afterIndex: number
  ): number | null => {
    for (let i = afterIndex + 1; i < items.length; i++) {
      if (!nextAnswers[i]) return i;
    }
    for (let i = 0; i < afterIndex; i++) {
      if (!nextAnswers[i]) return i;
    }
    return null;
  };

  const handleBlankClick = (index: number) => {
    if (graded && mode === "exam") return;

    // In practice retry state, lock already-correct blanks
    if (graded && mode === "practice") {
      const isCorrect =
        answers[index]?.toLowerCase() === items[index].entry.word.toLowerCase();
      if (isCorrect) return;
    }

    // If blank already has a word, return that word to the bank and keep blank selected
    if (answers[index]) {
      const removed = answers[index];
      const next = { ...answers };
      delete next[index];
      setAnswers(next);
      setActiveBlankIdx(index);
      setLiveStatus(`Returned ${removed} to the word bank.`);
      if (graded && mode === "practice") {
        setGraded(false);
        setRevealedMissed(false);
      }
      return;
    }

    setActiveBlankIdx(index);
  };

  const handleWordClick = (word: string) => {
    if (graded && mode === "exam") return;
    if (placedWords.has(word)) return;

    // Determine target blank: activeBlankIdx if open, else first empty blank
    let targetIdx = activeBlankIdx;
    if (
      targetIdx === null ||
      (answers[targetIdx] &&
        !(
          graded &&
          mode === "practice" &&
          answers[targetIdx].toLowerCase() !==
            items[targetIdx].entry.word.toLowerCase()
        ))
    ) {
      targetIdx = findNextEmptyBlank(answers, -1);
    }
    if (targetIdx === null) return;

    const nextAnswers = { ...answers, [targetIdx]: word };
    setAnswers(nextAnswers);
    setLiveStatus(`Placed ${word} in sentence ${targetIdx + 1}.`);

    if (graded && mode === "practice") {
      setGraded(false);
      setRevealedMissed(false);
    }

    const nextEmpty = findNextEmptyBlank(nextAnswers, targetIdx);
    setActiveBlankIdx(nextEmpty);
  };

  const handleClearAll = () => {
    setAnswers({});
    setActiveBlankIdx(0);
    setGraded(false);
    setRevealedMissed(false);
    setLiveStatus("Cleared all blanks.");
  };

  const handleGrade = () => {
    const correctIds: string[] = [];
    const missedEntries: VocabEntry[] = [];

    items.forEach((item, idx) => {
      const chosen = (answers[idx] || "").toLowerCase();
      if (chosen === item.entry.word.toLowerCase()) {
        correctIds.push(item.entry.id);
      } else {
        missedEntries.push(item.entry);
      }
    });

    const percentage = Math.round((correctIds.length / items.length) * 100);
    setGraded(true);
    setActiveBlankIdx(null);

    if (missedEntries.length === 0) {
      onVictorySound();
      setLiveStatus(`Perfect score! ${correctIds.length} out of ${items.length} correct!`);
    } else if (percentage >= 75) {
      onSuccessSound();
      setLiveStatus(`Graded: ${correctIds.length} out of ${items.length} correct.`);
    } else {
      onMissSound();
      setLiveStatus(`Graded: ${correctIds.length} out of ${items.length} correct.`);
    }

    onComplete({ correctIds, missedEntries, percentage });
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleRetryMissedOnly = () => {
    const kept: Record<number, string> = {};
    let firstMissed: number | null = null;

    items.forEach((item, idx) => {
      const chosen = (answers[idx] || "").toLowerCase();
      if (chosen === item.entry.word.toLowerCase()) {
        kept[idx] = answers[idx];
      } else if (firstMissed === null) {
        firstMissed = idx;
      }
    });

    setAnswers(kept);
    setGraded(false);
    setRevealedMissed(false);
    setActiveBlankIdx(firstMissed);
    setLiveStatus("Cleared missed blanks. Take another look and try again!");
  };

  const correctCount = graded
    ? items.filter(
        (item, idx) =>
          (answers[idx] || "").toLowerCase() === item.entry.word.toLowerCase()
      ).length
    : 0;
  const missedList = graded
    ? items
        .filter(
          (item, idx) =>
            (answers[idx] || "").toLowerCase() !== item.entry.word.toLowerCase()
        )
        .map((item) => item.entry)
    : [];
  const allCorrect = graded && correctCount === items.length;
  const percentage = graded ? Math.round((correctCount / items.length) * 100) : 0;

  return (
    <div ref={topRef} className="w-full max-w-4xl mx-auto">
      {/* Screen reader polite announcer */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveStatus}
      </div>

      {/* Sheet Header */}
      <div className="bg-white rounded-3xl p-5 md:p-6 shadow-md border-2 border-indigo-100 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xl md:text-2xl font-black text-slate-900">{title}</h3>
          <p className="text-sm text-slate-600 font-medium mt-0.5">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!graded && filledCount > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-bold flex items-center gap-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
          {onShuffleFresh && (
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setActiveBlankIdx(0);
                setGraded(false);
                setRevealedMissed(false);
                onShuffleFresh();
              }}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center gap-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Fresh Sentences</span>
            </button>
          )}
        </div>
      </div>

      {/* Graded Summary Banner */}
      {graded && (
        <div
          className={`rounded-3xl p-5 md:p-6 mb-5 border-2 shadow-lg animate-fade-in ${
            allCorrect
              ? "bg-emerald-50 border-emerald-400"
              : "bg-amber-50 border-amber-300"
          }`}
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-white shadow-md ${
                  allCorrect ? "bg-emerald-500" : "bg-amber-500"
                }`}
              >
                {allCorrect ? (
                  <Trophy className="w-6 h-6" aria-hidden="true" />
                ) : (
                  <Target className="w-6 h-6" aria-hidden="true" />
                )}
              </div>
              <div>
                <h4 className="text-lg md:text-xl font-black text-slate-900">
                  {allCorrect
                    ? `100% — Every Blank Nailed! (${correctCount}/${items.length})`
                    : `Score: ${correctCount} / ${items.length} (${percentage}%)`}
                </h4>
                <p className="text-sm text-slate-700 font-medium">
                  {allCorrect
                    ? "Outstanding context detective work—you're ready for test day!"
                    : mode === "practice"
                    ? "Your correct answers are locked in green. Clear the missed blanks to try again!"
                    : "Review the highlighted corrections below, then drill just the words you missed!"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {!allCorrect && mode === "practice" && (
                <>
                  <button
                    type="button"
                    onClick={handleRetryMissedOnly}
                    className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm shadow-md flex items-center gap-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Retry Missed Blanks</span>
                  </button>
                  {!revealedMissed && (
                    <button
                      type="button"
                      onClick={() => setRevealedMissed(true)}
                      className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-white hover:bg-amber-100 border-2 border-amber-300 text-amber-900 font-bold text-sm flex items-center gap-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                      <span>Show Answers</span>
                    </button>
                  )}
                </>
              )}

              {!allCorrect && mode === "exam" && onPracticeMissed && missedList.length > 0 && (
                <button
                  type="button"
                  onClick={() => onPracticeMissed(missedList)}
                  className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm shadow-md flex items-center gap-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Practice Just My {missedList.length} Missed Words</span>
                </button>
              )}

              {(allCorrect || mode === "exam" || revealedMissed) && onNextStep && (
                <button
                  type="button"
                  onClick={onNextStep}
                  className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md flex items-center gap-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                >
                  <span>{nextStepLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sticky Word Bank */}
      {!(graded && mode === "exam") && (
        <div
          className="sticky top-14 z-30 bg-white/95 backdrop-blur-md rounded-3xl p-4 md:p-5 shadow-lg border-2 border-indigo-200 mb-5"
          aria-label="Word Bank"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-black uppercase tracking-wider text-indigo-700">
              Word Bank — Tap a word to fill Blank{" "}
              {activeBlankIdx !== null ? `#${activeBlankIdx + 1}` : ""}
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
              {remainingCount} left
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {wordBank.map((word) => {
              const isUsed = placedWords.has(word);
              return (
                <button
                  key={word}
                  type="button"
                  onClick={() => handleWordClick(word)}
                  disabled={isUsed}
                  aria-pressed={isUsed}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl font-bold text-sm md:text-base border-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    isUsed
                      ? "bg-slate-100 border-slate-200 text-slate-400 line-through opacity-55 cursor-default"
                      : "bg-indigo-50/70 border-indigo-200 text-indigo-950 hover:bg-indigo-600 hover:border-indigo-600 hover:text-white shadow-xs active:scale-95 cursor-pointer"
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Numbered Fill-in-the-Blank Sentences */}
      <ol className="space-y-3 mb-6">
        {items.map((item, idx) => {
          const placed = answers[idx] || "";
          const isSelected = activeBlankIdx === idx;
          const isCorrect =
            graded && placed.toLowerCase() === item.entry.word.toLowerCase();
          const isWrong = graded && !isCorrect;
          const parts = item.sentence.split("_____");

          return (
            <li
              key={`${item.entry.id}-${idx}`}
              className={`bg-white rounded-2xl p-4 md:p-5 border-2 transition-all shadow-xs ${
                isCorrect
                  ? "border-emerald-300 bg-emerald-50/40"
                  : isWrong
                  ? "border-rose-300 bg-rose-50/40"
                  : isSelected
                  ? "border-indigo-500 ring-2 ring-indigo-200/70 shadow-md"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                    isCorrect
                      ? "bg-emerald-500 text-white"
                      : isWrong
                      ? "bg-rose-500 text-white"
                      : isSelected
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {idx + 1}
                </span>

                <div className="flex-1 text-base md:text-lg font-medium text-slate-800 leading-relaxed">
                  <span>{parts[0]}</span>
                  <button
                    type="button"
                    onClick={() => handleBlankClick(idx)}
                    aria-pressed={isSelected}
                    aria-label={
                      placed
                        ? `Sentence ${idx + 1} blank filled with ${placed}. Click to remove.`
                        : `Select sentence ${idx + 1} blank`
                    }
                    className={`inline-flex items-center justify-center min-w-[125px] min-h-[36px] mx-1.5 px-3 py-0.5 rounded-xl border-2 font-extrabold align-baseline transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                      isCorrect
                        ? "bg-emerald-100 border-emerald-500 text-emerald-900 cursor-default"
                        : isWrong
                        ? "bg-rose-100 border-rose-400 text-rose-800 line-through"
                        : placed
                        ? "bg-indigo-100 border-indigo-400 text-indigo-950 hover:bg-rose-50 hover:border-rose-300 cursor-pointer"
                        : isSelected
                        ? "bg-amber-100 border-amber-500 text-amber-900 shadow-xs cursor-pointer"
                        : "bg-slate-100 border-dashed border-slate-400 text-slate-500 hover:border-indigo-400 cursor-pointer"
                    }`}
                  >
                    {placed || (isSelected ? "tap word ↑" : "_________")}
                  </button>
                  <span>{parts[1] || ""}</span>

                  {/* Show right/wrong details after grading */}
                  {isWrong && (mode === "exam" || revealedMissed) && (
                    <div className="mt-2.5 p-3 rounded-xl bg-white border border-rose-200 text-sm flex flex-col gap-1">
                      <div className="flex items-center gap-2 font-extrabold text-emerald-800">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                        <span>
                          Correct word: <span className="underline">{item.entry.word}</span>{" "}
                          <span className="text-xs font-bold text-slate-500">
                            ({item.entry.partOfSpeech})
                          </span>
                        </span>
                      </div>
                      <p className="text-slate-600 font-medium">
                        Definition: {item.entry.definition}
                      </p>
                    </div>
                  )}

                  {isWrong && mode === "practice" && !revealedMissed && (
                    <div className="mt-2 text-xs font-bold text-rose-700 flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" aria-hidden="true" />
                      <span>Not quite—tap the blank to return this word and try another!</span>
                    </div>
                  )}
                </div>

                {isCorrect && (
                  <CheckCircle2
                    className="w-6 h-6 text-emerald-600 shrink-0 mt-1"
                    aria-hidden="true"
                  />
                )}
                {isWrong && (
                  <XCircle
                    className="w-6 h-6 text-rose-500 shrink-0 mt-1"
                    aria-hidden="true"
                  />
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Bottom Submit Action */}
      {!graded && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-3xl p-5 border-2 border-indigo-100 shadow-md">
          <div className="text-sm font-bold text-slate-600">
            {remainingCount === 0
              ? "All blanks filled! Ready to check your work?"
              : `Fill in ${remainingCount} more ${remainingCount === 1 ? "blank" : "blanks"} to complete the sheet.`}
          </div>

          <button
            type="button"
            onClick={handleGrade}
            disabled={filledCount === 0}
            className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-black text-base shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            <span>
              {mode === "exam"
                ? remainingCount === 0
                  ? "Grade My Exam"
                  : `Grade Now (${filledCount}/${items.length})`
                : "Check My Answers"}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
