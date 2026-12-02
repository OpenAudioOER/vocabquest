import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  VOCAB_UNIT_4,
  GreekRootId,
  VocabEntry,
  RootGroup,
} from "../data/vocabPrep/vocabUnits";
import {
  WordBankSheet,
  BlankQuestion,
} from "../components/vocabPrep/WordBankSheet";
import {
  playSuccessChime,
  playMissTone,
  playVictoryFanfare,
} from "../utils/vocabPrep/sound";
import {
  Sparkles,
  Flame,
  Trophy,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  HelpCircle,
  BookOpen,
  Volume2,
  VolumeX,
  RotateCcw,
  Star,
  Flag,
  ClipboardCheck,
  Smile,
  Layers,
} from "lucide-react";
import confetti from "canvas-confetti";

type FlowStage =
  | "hub"
  | "study"
  | "practice"
  | "mini_bank"
  | "final_exam";

interface PracticeCard {
  uid: string;
  entry: VocabEntry;
  kind: "blank" | "goofy";
  sentence: string;
  wrongWord?: string;
  options: string[];
  isRetry?: boolean;
}

interface PersistedProgress {
  wordMastery: Record<string, number>; // 0 = new, 1 = practicing, 2 = mastered
  completedRoots: GreekRootId[];
  bestExamScore: number | null;
  bestStreak: number;
}

const STORAGE_KEY = `oer_vocab_lab_v1_${VOCAB_UNIT_4.id}`;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getRank(masteredCount: number, total: number): {
  label: string;
  nextAt: number | null;
} {
  const ratio = masteredCount / Math.max(1, total);
  if (ratio >= 1) return { label: "Vocab Champion", nextAt: null };
  if (ratio >= 0.7) return { label: "Context Detective", nextAt: total };
  if (ratio >= 0.35) return { label: "Root Sleuth", nextAt: Math.ceil(total * 0.7) };
  return { label: "Word Explorer", nextAt: Math.ceil(total * 0.35) };
}

function fireConfetti(particleCount = 85) {
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  confetti({
    particleCount,
    spread: 75,
    origin: { y: 0.6 },
    colors: ["#4f46e5", "#0ea5e9", "#f59e0b", "#10b981", "#ec4899"],
  });
}

export const VocabLab: React.FC = () => {
  const unit = VOCAB_UNIT_4;

  // Persistent student progress
  const [progress, setProgress] = useState<PersistedProgress>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            wordMastery: parsed.wordMastery || {},
            completedRoots: parsed.completedRoots || [],
            bestExamScore:
              typeof parsed.bestExamScore === "number" ? parsed.bestExamScore : null,
            bestStreak: parsed.bestStreak || 0,
          };
        }
      } catch {}
    }
    return {
      wordMastery: {},
      completedRoots: [],
      bestExamScore: null,
      bestStreak: 0,
    };
  });

  const [stage, setStage] = useState<FlowStage>("hub");
  const [activeRootId, setActiveRootId] = useState<GreekRootId>("tele");
  const [isMissedDrill, setIsMissedDrill] = useState<boolean>(false);
  const [streak, setStreak] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);

  // Study step state (Phase 1)
  const [studyIndex, setStudyIndex] = useState<number>(0);
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);

  // Context Practice state (Phase 2)
  const [practiceQueue, setPracticeQueue] = useState<PracticeCard[]>([]);
  const [practiceIndex, setPracticeIndex] = useState<number>(0);
  const [wrongChoices, setWrongChoices] = useState<string[]>([]);
  const [solvedChoice, setSolvedChoice] = useState<string | null>(null);
  const [clueLevel, setClueLevel] = useState<0 | 1 | 2>(0);
  const [isShaking, setIsShaking] = useState<boolean>(false);

  // Word-Bank sheets state (Phase 3 Mini Check & Final Exam)
  const [miniBankItems, setMiniBankItems] = useState<BlankQuestion[]>([]);
  const [miniBankKey, setMiniBankKey] = useState<number>(0);
  const [examSize, setExamSize] = useState<14 | 28>(28);
  const [examItems, setExamItems] = useState<BlankQuestion[]>([]);
  const [examKey, setExamKey] = useState<number>(0);

  // Rotates through each word's 4 sentences so students always see fresh contexts
  const sentenceCursorRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Word Lab — 5th Grade Vocabulary | OER Tools";
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {}
  }, [progress]);

  const getNextSentence = (entry: VocabEntry): string => {
    const current = sentenceCursorRef.current[entry.id] ?? Math.floor(Math.random() * entry.sentences.length);
    const chosen = entry.sentences[current % entry.sentences.length];
    sentenceCursorRef.current[entry.id] = (current + 1) % entry.sentences.length;
    return chosen;
  };

  const buildDistractorOptions = (entry: VocabEntry): string[] => {
    const sameRoot = shuffle(
      unit.words.filter((w) => w.root === entry.root && w.id !== entry.id)
    ).slice(0, 2);
    const otherRoot = shuffle(
      unit.words.filter((w) => w.root !== entry.root)
    ).slice(0, 1);
    return shuffle([entry.word, ...sameRoot.map((w) => w.word), ...otherRoot.map((w) => w.word)]);
  };

  const activeRootGroup: RootGroup = useMemo(
    () => unit.roots.find((r) => r.id === activeRootId) || unit.roots[0],
    [unit.roots, activeRootId]
  );

  const activeRootWords: VocabEntry[] = useMemo(
    () => unit.words.filter((w) => w.root === activeRootId),
    [unit.words, activeRootId]
  );

  const masteredCount = useMemo(
    () => unit.words.filter((w) => (progress.wordMastery[w.id] || 0) >= 2).length,
    [unit.words, progress.wordMastery]
  );

  const rank = getRank(masteredCount, unit.words.length);

  // Determine the next recommended step for the primary Mission CTA
  const nextRecommendedRoot = useMemo(() => {
    return unit.roots.find((r) => !progress.completedRoots.includes(r.id)) || null;
  }, [unit.roots, progress.completedRoots]);

  const bumpWordMastery = (wordId: string, amount = 1) => {
    setProgress((prev) => {
      const current = prev.wordMastery[wordId] || 0;
      const nextVal = Math.min(2, current + amount);
      return {
        ...prev,
        wordMastery: {
          ...prev.wordMastery,
          [wordId]: nextVal,
        },
      };
    });
  };

  const recordStreakWin = () => {
    setStreak((prev) => {
      const next = prev + 1;
      setProgress((p) =>
        next > p.bestStreak ? { ...p, bestStreak: next } : p
      );
      return next;
    });
  };

  // --- Launchers ---

  const startRootMission = (rootId: GreekRootId) => {
    setActiveRootId(rootId);
    setIsMissedDrill(false);
    setStudyIndex(0);
    setFlaggedIds([]);
    setStage("study");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startContextPractice = (
    targetWords: VocabEntry[],
    extraFlaggedIds: string[] = [],
    missedMode = false
  ) => {
    setIsMissedDrill(missedMode);
    const shuffledWords = shuffle(targetWords);

    // Pick up to 2 words to also get a fun "Fix the Goofy Sentence!" card
    const goofyPool = shuffle(targetWords).slice(0, targetWords.length >= 4 ? 2 : 1);
    const cards: PracticeCard[] = [];

    shuffledWords.forEach((entry, idx) => {
      cards.push({
        uid: `${entry.id}-blank-${idx}-${Date.now()}`,
        entry,
        kind: "blank",
        sentence: getNextSentence(entry),
        options: buildDistractorOptions(entry),
      });
    });

    // Add one extra fresh-sentence rep for flagged words
    extraFlaggedIds.forEach((fid, idx) => {
      const entry = targetWords.find((w) => w.id === fid);
      if (entry) {
        cards.push({
          uid: `${entry.id}-flagged-${idx}-${Date.now()}`,
          entry,
          kind: "blank",
          sentence: getNextSentence(entry),
          options: buildDistractorOptions(entry),
        });
      }
    });

    // Mix goofy cards in naturally after the first few blanks
    goofyPool.forEach((entry, idx) => {
      const goofyCard: PracticeCard = {
        uid: `${entry.id}-goofy-${idx}-${Date.now()}`,
        entry,
        kind: "goofy",
        sentence: entry.goofyMixUp.sentenceWithWrongWord,
        wrongWord: entry.goofyMixUp.wrongWord,
        options: buildDistractorOptions(entry),
      };
      const insertAt = Math.min(cards.length, 2 + idx * 3);
      cards.splice(insertAt, 0, goofyCard);
    });

    setPracticeQueue(cards);
    setPracticeIndex(0);
    setWrongChoices([]);
    setSolvedChoice(null);
    setClueLevel(0);
    setStage("practice");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startMiniWordBank = (rootId: GreekRootId) => {
    const words = shuffle(unit.words.filter((w) => w.root === rootId));
    setMiniBankItems(
      words.map((entry) => ({
        entry,
        sentence: getNextSentence(entry),
      }))
    );
    setMiniBankKey((k) => k + 1);
    setStage("mini_bank");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startFinalExam = (size: 14 | 28 = examSize) => {
    setExamSize(size);
    const chosen = shuffle(unit.words).slice(0, size);
    setExamItems(
      chosen.map((entry) => ({
        entry,
        sentence: getNextSentence(entry),
      }))
    );
    setExamKey((k) => k + 1);
    setStage("final_exam");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetProgress = () => {
    setProgress({
      wordMastery: {},
      completedRoots: [],
      bestExamScore: null,
      bestStreak: 0,
    });
    setStreak(0);
    setStage("hub");
  };

  // --- Phase 1: Study Step Handlers ---

  const handleStudyDecision = (flagForExtra: boolean) => {
    const current = activeRootWords[studyIndex];
    const nextFlags = flagForExtra
      ? [...flaggedIds, current.id]
      : flaggedIds;

    if (flagForExtra) {
      setFlaggedIds(nextFlags);
    }

    if (studyIndex + 1 < activeRootWords.length) {
      setStudyIndex(studyIndex + 1);
    } else {
      startContextPractice(activeRootWords, nextFlags, false);
    }
  };

  // --- Phase 2: Practice Handlers ---

  const currentPracticeCard = practiceQueue[practiceIndex];

  const handlePracticeChoice = (choice: string) => {
    if (!currentPracticeCard || solvedChoice !== null || wrongChoices.includes(choice)) {
      return;
    }

    const isCorrect =
      choice.toLowerCase() === currentPracticeCard.entry.word.toLowerCase();

    if (isCorrect) {
      setSolvedChoice(choice);
      const firstTry = wrongChoices.length === 0;
      if (firstTry) {
        recordStreakWin();
        bumpWordMastery(currentPracticeCard.entry.id, 1);
      }
      playSuccessChime(muted);
    } else {
      const nextWrongs = [...wrongChoices, choice];
      setWrongChoices(nextWrongs);
      setStreak(0);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 420);
      playMissTone(muted);

      // Schedule a spaced-repetition retry with a fresh sentence (once per missed card)
      if (nextWrongs.length === 1 && !currentPracticeCard.isRetry) {
        setPracticeQueue((prev) => {
          const retryCard: PracticeCard = {
            uid: `${currentPracticeCard.entry.id}-retry-${Date.now()}`,
            entry: currentPracticeCard.entry,
            kind: "blank",
            sentence: getNextSentence(currentPracticeCard.entry),
            options: buildDistractorOptions(currentPracticeCard.entry),
            isRetry: true,
          };
          const insertPos = Math.min(prev.length, practiceIndex + 3);
          const updated = [...prev];
          updated.splice(insertPos, 0, retryCard);
          return updated;
        });
      }
    }
  };

  const handleNextPracticeCard = () => {
    if (practiceIndex + 1 < practiceQueue.length) {
      setPracticeIndex(practiceIndex + 1);
      setWrongChoices([]);
      setSolvedChoice(null);
      setClueLevel(0);
    } else if (isMissedDrill) {
      // Finished drilling missed exam words -> return to fresh Final Exam!
      fireConfetti(90);
      playVictoryFanfare(muted);
      startFinalExam(examSize);
    } else {
      // Advance seamlessly to Phase 3: Mini Word-Bank Check for this root!
      startMiniWordBank(activeRootId);
    }
  };

  // --- Phase 3 & Final Exam Completion ---

  const handleMiniBankComplete = ({
    correctIds,
    missedEntries,
  }: {
    correctIds: string[];
    missedEntries: VocabEntry[];
    percentage: number;
  }) => {
    setProgress((prev) => {
      const nextMastery = { ...prev.wordMastery };
      correctIds.forEach((id) => {
        nextMastery[id] = 2; // Solved in unseen word-bank context = Mastered!
      });
      const nextCompleted =
        missedEntries.length === 0 && !prev.completedRoots.includes(activeRootId)
          ? [...prev.completedRoots, activeRootId]
          : prev.completedRoots;
      return {
        ...prev,
        wordMastery: nextMastery,
        completedRoots: nextCompleted,
      };
    });

    if (missedEntries.length === 0) {
      fireConfetti(120);
    }
  };

  const handleFinalExamComplete = ({
    correctIds,
    percentage,
  }: {
    correctIds: string[];
    missedEntries: VocabEntry[];
    percentage: number;
  }) => {
    setProgress((prev) => {
      const nextMastery = { ...prev.wordMastery };
      correctIds.forEach((id) => {
        nextMastery[id] = 2;
      });
      return {
        ...prev,
        wordMastery: nextMastery,
        bestExamScore:
          prev.bestExamScore === null
            ? percentage
            : Math.max(prev.bestExamScore, percentage),
      };
    });

    if (percentage >= 80) {
      fireConfetti(150);
    }
  };

  const getNextRootAfter = (rootId: GreekRootId): RootGroup | null => {
    const idx = unit.roots.findIndex((r) => r.id === rootId);
    if (idx === -1 || idx + 1 >= unit.roots.length) return null;
    return unit.roots[idx + 1];
  };

  // Render helper for goofy sentence with crossed-out silly word
  const renderGoofySentence = (sentence: string, wrongWord: string) => {
    const regex = new RegExp(`(${wrongWord})`, "i");
    const parts = sentence.split(regex);
    return parts.map((part, i) =>
      part.toLowerCase() === wrongWord.toLowerCase() ? (
        <span
          key={i}
          className="inline-block mx-1 px-2.5 py-0.5 rounded-xl bg-rose-100 border-2 border-rose-300 text-rose-700 line-through font-black"
        >
          {part}
        </span>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  };

  // Render helper for fill-in-the-blank sentence in Phase 2
  const renderBlankSentence = (sentence: string, filledWord: string | null) => {
    const parts = sentence.split("_____");
    return (
      <>
        <span>{parts[0]}</span>
        <span
          className={`inline-block mx-1.5 px-3 py-0.5 rounded-xl border-2 font-black transition-all ${
            filledWord
              ? "bg-emerald-100 border-emerald-500 text-emerald-900"
              : "bg-amber-50 border-dashed border-amber-400 text-amber-700"
          }`}
        >
          {filledWord || "__________"}
        </span>
        <span>{parts[1] || ""}</span>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/60 via-white to-sky-50/40 pb-16">
      {/* Top Integrated Header */}
      <header className="w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 text-white px-4 py-4 md:py-5 shadow-lg rounded-b-3xl mb-6">
        <div className="max-w-5xl mx-auto flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white text-indigo-600 flex items-center justify-center shadow-md shrink-0">
                <BookOpen className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
                  <span>Word Lab</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-white/20 text-white">
                    {unit.dateRange}
                  </span>
                </h2>
                <p className="text-xs md:text-sm text-indigo-100 font-medium">
                  {unit.title} — {unit.subtitle}
                </p>
              </div>
            </div>

            {/* Live Progress & Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/25 text-xs md:text-sm font-bold">
                <Trophy className="w-4 h-4 text-yellow-300" aria-hidden="true" />
                <span>
                  {masteredCount}/{unit.words.length} Mastered
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/25 text-xs md:text-sm font-bold">
                <Flame className="w-4 h-4 text-amber-300" aria-hidden="true" />
                <span>{streak} Streak</span>
              </div>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-pressed={muted}
                aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
                className="min-h-[36px] min-w-[36px] p-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 transition flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              {stage !== "hub" && (
                <button
                  type="button"
                  onClick={() => setStage("hub")}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-xs font-extrabold flex items-center gap-1 shadow-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Mission Map</span>
                </button>
              )}
            </div>
          </div>

          {/* Overall Mastery Progress Bar */}
          <div className="w-full bg-black/20 rounded-full h-2.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 transition-all duration-500 rounded-full"
              style={{
                width: `${Math.round((masteredCount / unit.words.length) * 100)}%`,
              }}
            />
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4">
        {/* ============================================================
            STAGE 0: INTEGRATED MISSION HUB
           ============================================================ */}
        {stage === "hub" && (
          <section className="space-y-6">
            {/* Primary Guided Next-Step Banner */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border-2 border-indigo-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-black uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  <span>Rank: {rank.label}</span>
                  {progress.bestExamScore !== null && (
                    <span className="text-emerald-700">
                      • Best Exam: {progress.bestExamScore}%
                    </span>
                  )}
                </div>
                <h3 className="text-2xl md:text-3xl font-black text-slate-900">
                  {nextRecommendedRoot
                    ? `Up Next: Master "${nextRecommendedRoot.rootLabel}" (${nextRecommendedRoot.meaning})`
                    : "All 4 Greek Roots Complete — Ready for Test Day!"}
                </h3>
                <p className="text-slate-600 font-medium text-sm md:text-base max-w-2xl leading-relaxed">
                  {nextRecommendedRoot
                    ? "Each quick mission walks you through 7 words: learn the root, solve unseen fill-in-the-blank sentences, and beat a mini Word-Bank check."
                    : "Take the Full Word-Bank Practice Exam with brand-new sentences every run to make sure you're 100% ready for the in-class test!"}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    nextRecommendedRoot
                      ? startRootMission(nextRecommendedRoot.id)
                      : startFinalExam(28)
                  }
                  className="min-h-[52px] px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  <span>
                    {nextRecommendedRoot
                      ? `Start ${nextRecommendedRoot.rootLabel} Mission`
                      : "Start Final Exam"}
                  </span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 5-Step Guided Journey Path */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                  <span>Your Study Path</span>
                </h3>
                {(masteredCount > 0 || progress.completedRoots.length > 0) && (
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    className="text-xs font-bold text-slate-500 hover:text-rose-600 flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Progress</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {unit.roots.map((root, idx) => {
                  const rootWords = unit.words.filter((w) => w.root === root.id);
                  const rootMastered = rootWords.filter(
                    (w) => (progress.wordMastery[w.id] || 0) >= 2
                  ).length;
                  const isDone = progress.completedRoots.includes(root.id);
                  const isNext = nextRecommendedRoot?.id === root.id;

                  return (
                    <button
                      key={root.id}
                      type="button"
                      onClick={() => startRootMission(root.id)}
                      className={`text-left bg-white rounded-3xl p-5 border-2 transition-all flex flex-col justify-between gap-4 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                        isDone
                          ? "border-emerald-300 bg-emerald-50/30"
                          : isNext
                          ? "border-indigo-400 ring-2 ring-indigo-200/70 shadow-md"
                          : "border-slate-200"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                            Mission {idx + 1}
                          </span>
                          {isDone ? (
                            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Complete
                            </span>
                          ) : (
                            <span
                              className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${root.badgeBg} ${root.badgeText}`}
                            >
                              7 words
                            </span>
                          )}
                        </div>

                        <div className="text-2xl font-black text-slate-900">
                          {root.rootLabel}
                        </div>
                        <div className="text-sm font-bold text-indigo-700 mb-1.5">
                          means &ldquo;{root.meaning}&rdquo;
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {root.tagline}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1.5">
                          <span>
                            {rootMastered}/{rootWords.length} mastered
                          </span>
                          <span className="text-indigo-600 flex items-center gap-0.5">
                            {isDone ? "Review" : "Play"}{" "}
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 bg-gradient-to-r ${root.accentColor}`}
                            style={{
                              width: `${Math.round(
                                (rootMastered / rootWords.length) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Step 5: Final In-Class Word Bank Exam Card */}
              <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 md:p-7 shadow-xl border-2 border-indigo-400/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-13 h-13 p-3 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-md shrink-0">
                    <ClipboardCheck className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider text-amber-300 mb-1">
                      Step 5 • Exact In-Class Test Format
                    </div>
                    <h4 className="text-xl md:text-2xl font-black">
                      Final Word-Bank Practice Exam
                    </h4>
                    <p className="text-sm text-indigo-100/90 mt-1 max-w-xl">
                      No definitions, no hints—just a Word Bank and unseen fill-in-the-blank
                      sentences, fresh every time you take it.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 w-full md:w-auto flex-wrap">
                  <button
                    type="button"
                    onClick={() => startFinalExam(14)}
                    className="flex-1 md:flex-none min-h-[46px] px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-extrabold text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    Quick Mix (14 Words)
                  </button>
                  <button
                    type="button"
                    onClick={() => startFinalExam(28)}
                    className="flex-1 md:flex-none min-h-[46px] px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-md flex items-center justify-center gap-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <span>Full Test (All 28)</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ============================================================
            MISSION STEPPER BAR (Shown during Study / Practice / Mini Bank)
           ============================================================ */}
        {(stage === "study" || stage === "practice" || stage === "mini_bank") && (
          <div className="max-w-3xl mx-auto mb-5">
            <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                {isMissedDrill ? (
                  <span className="text-xs font-black px-3 py-1 rounded-full bg-rose-100 text-rose-800">
                    Targeted Missed-Words Repair
                  </span>
                ) : (
                  <span
                    className={`text-xs font-black px-3 py-1 rounded-full ${activeRootGroup.badgeBg} ${activeRootGroup.badgeText}`}
                  >
                    Root: {activeRootGroup.rootLabel} ({activeRootGroup.meaning})
                  </span>
                )}
              </div>

              {!isMissedDrill && (
                <ol className="flex items-center gap-1.5 text-xs font-bold">
                  <li
                    className={`px-2.5 py-1 rounded-full ${
                      stage === "study"
                        ? "bg-indigo-600 text-white"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    1. Meet Words
                  </li>
                  <li aria-hidden="true" className="text-slate-300">
                    →
                  </li>
                  <li
                    className={`px-2.5 py-1 rounded-full ${
                      stage === "practice"
                        ? "bg-indigo-600 text-white"
                        : stage === "mini_bank"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    2. Context Training
                  </li>
                  <li aria-hidden="true" className="text-slate-300">
                    →
                  </li>
                  <li
                    className={`px-2.5 py-1 rounded-full ${
                      stage === "mini_bank"
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    3. Word-Bank Check
                  </li>
                </ol>
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            PHASE 1: QUICK WORD BRIEF (ROOT SPOTLIGHT + 7 CARDS)
           ============================================================ */}
        {stage === "study" && activeRootWords[studyIndex] && (
          <section className="max-w-3xl mx-auto">
            {(() => {
              const entry = activeRootWords[studyIndex];
              const [before, rootPart, after] = entry.rootParts;
              return (
                <div className="bg-white rounded-3xl p-6 md:p-9 shadow-xl border-2 border-indigo-100">
                  <div className="flex items-center justify-between gap-2 mb-6">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                      Word {studyIndex + 1} of {activeRootWords.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        startContextPractice(activeRootWords, flaggedIds, false)
                      }
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 rounded"
                    >
                      Already studied these? Skip to Practice →
                    </button>
                  </div>

                  {/* Word + Highlighted Root */}
                  <div className="text-center mb-6">
                    <div className="inline-flex items-center gap-2 mb-3">
                      <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        {entry.partOfSpeech}
                      </span>
                      <span
                        className={`text-xs font-extrabold px-3 py-1 rounded-full ${activeRootGroup.badgeBg} ${activeRootGroup.badgeText}`}
                      >
                        {activeRootGroup.rootLabel} = {activeRootGroup.meaning}
                      </span>
                    </div>

                    <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
                      <span>{before}</span>
                      <span className="text-indigo-600 underline decoration-amber-400 decoration-4 underline-offset-4">
                        {rootPart}
                      </span>
                      <span>{after}</span>
                    </h3>
                  </div>

                  {/* Definition & Example */}
                  <div className="space-y-4 mb-8">
                    <div className="bg-indigo-50/70 border-2 border-indigo-100 rounded-2xl p-5">
                      <div className="text-xs font-black uppercase tracking-wider text-indigo-700 mb-1">
                        Definition
                      </div>
                      <p className="text-lg md:text-xl font-bold text-slate-800 leading-relaxed">
                        {entry.definition}
                      </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                      <div className="text-xs font-black uppercase tracking-wider text-slate-500 mb-1">
                        In a Sentence
                      </div>
                      <p className="text-base md:text-lg font-medium text-slate-700 italic">
                        &ldquo;{entry.studyExample}&rdquo;
                      </p>
                    </div>
                  </div>

                  {/* Self-Check Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleStudyDecision(true)}
                      className="min-h-[52px] px-5 py-3.5 rounded-2xl border-2 border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 font-extrabold text-base flex items-center justify-center gap-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      <Flag className="w-5 h-5 text-amber-600" aria-hidden="true" />
                      <span>Need Extra Practice</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStudyDecision(false)}
                      className="min-h-[52px] px-5 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base shadow-md flex items-center justify-center gap-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      <span>
                        {studyIndex + 1 === activeRootWords.length
                          ? "Got It! Start Practice"
                          : "Got It! Next Word"}
                      </span>
                      <ArrowRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })()}
          </section>
        )}

        {/* ============================================================
            PHASE 2: ADAPTIVE CONTEXT TRAINING (BLANKS + GOOFY MIX-UPS)
           ============================================================ */}
        {stage === "practice" && currentPracticeCard && (
          <section className="max-w-3xl mx-auto">
            <div
              className={`bg-white rounded-3xl p-6 md:p-9 shadow-xl border-2 ${
                currentPracticeCard.kind === "goofy"
                  ? "border-amber-300"
                  : "border-indigo-100"
              } ${isShaking ? "animate-shake" : ""}`}
            >
              {/* Card Top Meta */}
              <div className="flex items-center justify-between gap-2 mb-5">
                <div className="flex items-center gap-2 flex-wrap">
                  {currentPracticeCard.kind === "goofy" ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                      <Smile className="w-4 h-4 text-amber-600" aria-hidden="true" />
                      Fix the Goofy Sentence!
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      Fill in the Blank
                    </span>
                  )}

                  {currentPracticeCard.isRetry && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
                      Fresh Sentence Review
                    </span>
                  )}
                </div>

                <span className="text-xs font-extrabold text-slate-500">
                  Card {practiceIndex + 1} of {practiceQueue.length}
                </span>
              </div>

              {/* Prompt Sentence */}
              <h3 className="text-xl md:text-2xl font-bold text-slate-900 leading-relaxed mb-6">
                {currentPracticeCard.kind === "goofy"
                  ? renderGoofySentence(
                      currentPracticeCard.sentence,
                      currentPracticeCard.wrongWord || ""
                    )
                  : renderBlankSentence(currentPracticeCard.sentence, solvedChoice)}
              </h3>

              {/* 2-Step Strategy Clue Disclosure (Before Solved) */}
              {solvedChoice === null && (
                <div className="mb-6">
                  {clueLevel < 2 && (
                    <button
                      type="button"
                      onClick={() =>
                        setClueLevel((prev) => (prev === 0 ? 1 : 2))
                      }
                      aria-expanded={clueLevel > 0}
                      className="min-h-[38px] inline-flex items-center gap-1.5 text-xs md:text-sm font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3.5 py-1.5 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      <HelpCircle className="w-4 h-4 text-amber-600" aria-hidden="true" />
                      <span>
                        {clueLevel === 0
                          ? "Need a Test Strategy Clue?"
                          : "Show Meaning Nudge"}
                      </span>
                    </button>
                  )}

                  {clueLevel >= 1 && (
                    <div className="mt-3 space-y-2 animate-fade-in">
                      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-sm text-amber-950 font-medium">
                        <span className="font-extrabold text-amber-800">
                          Clue 1 (Grammar &amp; Root):{" "}
                        </span>
                        Look for a{" "}
                        <strong className="underline">
                          {currentPracticeCard.entry.partOfSpeech}
                        </strong>{" "}
                        from the{" "}
                        <strong>
                          {
                            unit.roots.find(
                              (r) => r.id === currentPracticeCard.entry.root
                            )?.rootLabel
                          }
                        </strong>{" "}
                        (
                        {
                          unit.roots.find(
                            (r) => r.id === currentPracticeCard.entry.root
                          )?.meaning
                        }
                        ) family.
                      </div>

                      {clueLevel >= 2 && (
                        <div className="bg-sky-50 border border-sky-200 rounded-2xl px-4 py-3 text-sm text-sky-950 font-medium">
                          <span className="font-extrabold text-sky-800">
                            Clue 2 (Context Nudge):{" "}
                          </span>
                          {currentPracticeCard.entry.clue}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 4 Word Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                {currentPracticeCard.options.map((opt) => {
                  const isSolvedTarget =
                    solvedChoice !== null &&
                    opt.toLowerCase() ===
                      currentPracticeCard.entry.word.toLowerCase();
                  const isWrong = wrongChoices.includes(opt);
                  const isDisabled = solvedChoice !== null || isWrong;

                  let style =
                    "bg-slate-50 border-slate-200 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/70 cursor-pointer";
                  if (isSolvedTarget) {
                    style =
                      "bg-emerald-50 border-emerald-500 text-emerald-950 shadow-sm cursor-default";
                  } else if (isWrong) {
                    style =
                      "bg-rose-50/80 border-rose-200 text-rose-400 line-through opacity-65 cursor-not-allowed";
                  } else if (solvedChoice !== null) {
                    style =
                      "bg-slate-50 border-slate-200 text-slate-400 opacity-50 cursor-default";
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handlePracticeChoice(opt)}
                      className={`min-h-[56px] w-full text-left px-5 py-3.5 rounded-2xl border-2 font-extrabold text-lg flex items-center justify-between transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${style}`}
                    >
                      <span>{opt}</span>
                      {isSolvedTarget && (
                        <CheckCircle2
                          className="w-6 h-6 text-emerald-600 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {isWrong && (
                        <XCircle
                          className="w-5 h-5 text-rose-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Polite Live Feedback Region */}
              <div aria-live="polite" aria-atomic="true">
                {wrongChoices.length > 0 && solvedChoice === null && (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-bold flex items-center gap-2">
                    <XCircle
                      className="w-4 h-4 text-amber-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Not quite! Eliminate that word and try another choice (or tap a clue above).
                    </span>
                  </div>
                )}

                {solvedChoice !== null && (
                  <div className="animate-fade-in">
                    <div className="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 mb-5">
                      <div className="flex items-center gap-2 font-black text-emerald-800 text-base mb-1">
                        <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                        <span>
                          {wrongChoices.length === 0
                            ? `Spot on! "${currentPracticeCard.entry.word}"`
                            : `Got it! "${currentPracticeCard.entry.word}" — we'll revisit it with a fresh sentence soon!`}
                        </span>
                      </div>
                      <p className="text-sm md:text-base text-slate-700 font-medium">
                        <strong className="text-slate-900">
                          {currentPracticeCard.entry.word}
                        </strong>{" "}
                        ({currentPracticeCard.entry.partOfSpeech}):{" "}
                        {currentPracticeCard.entry.definition}
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleNextPracticeCard}
                        className="min-h-[48px] px-7 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base shadow-md flex items-center gap-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                      >
                        <span>
                          {practiceIndex + 1 === practiceQueue.length
                            ? isMissedDrill
                              ? "Retake Practice Exam"
                              : "Step 3: Mini Word-Bank Check"
                            : "Next Sentence"}
                        </span>
                        <ArrowRight className="w-5 h-5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ============================================================
            PHASE 3: MINI WORD-BANK CHECK (7 UNSEEN SENTENCES FOR ROOT)
           ============================================================ */}
        {stage === "mini_bank" && (
          <section>
            {(() => {
              const nextRoot = getNextRootAfter(activeRootId);
              return (
                <WordBankSheet
                  key={`mini-${activeRootId}-${miniBankKey}`}
                  title={`Word-Bank Check: "${activeRootGroup.rootLabel}" (${activeRootGroup.meaning})`}
                  subtitle="Just like the paper test! Match all 7 words to these unseen sentences."
                  items={miniBankItems}
                  mode="practice"
                  onComplete={handleMiniBankComplete}
                  onShuffleFresh={() => startMiniWordBank(activeRootId)}
                  onNextStep={() => {
                    if (nextRoot) {
                      startRootMission(nextRoot.id);
                    } else {
                      startFinalExam(28);
                    }
                  }}
                  nextStepLabel={
                    nextRoot
                      ? `Next Mission: ${nextRoot.rootLabel} (${nextRoot.meaning})`
                      : "Start Final Word-Bank Exam!"
                  }
                  onSuccessSound={() => playSuccessChime(muted)}
                  onMissSound={() => playMissTone(muted)}
                  onVictorySound={() => playVictoryFanfare(muted)}
                />
              );
            })()}
          </section>
        )}

        {/* ============================================================
            FINAL BOSS: FULL IN-CLASS WORD-BANK EXAM SIMULATOR
           ============================================================ */}
        {stage === "final_exam" && (
          <section>
            {/* Quick Length Switcher (14 vs 28 words) */}
            <div className="max-w-4xl mx-auto mb-4 flex items-center justify-between gap-3 flex-wrap">
              <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 p-1 rounded-2xl shadow-xs">
                <button
                  type="button"
                  onClick={() => startFinalExam(14)}
                  aria-pressed={examSize === 14}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    examSize === 14
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Quick Mix (14 Words)
                </button>
                <button
                  type="button"
                  onClick={() => startFinalExam(28)}
                  aria-pressed={examSize === 28}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    examSize === 28
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Full Unit Exam (All 28)
                </button>
              </div>

              <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" aria-hidden="true" />
                <span>
                  4 unseen sentences per word — hit &ldquo;Fresh Sentences&rdquo; anytime!
                </span>
              </div>
            </div>

            <WordBankSheet
              key={`exam-${examSize}-${examKey}`}
              title={`Final Word-Bank Practice Exam (${examSize} Words)`}
              subtitle="No definitions or hints—match every word from the bank to the sentence where it fits best."
              items={examItems}
              mode="exam"
              onComplete={handleFinalExamComplete}
              onPracticeMissed={(missed) =>
                startContextPractice(missed, [], true)
              }
              onShuffleFresh={() => startFinalExam(examSize)}
              onNextStep={() => startFinalExam(examSize)}
              nextStepLabel="Take Another Exam (Fresh Sentences)"
              onSuccessSound={() => playSuccessChime(muted)}
              onMissSound={() => playMissTone(muted)}
              onVictorySound={() => playVictoryFanfare(muted)}
            />
          </section>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-14 text-center text-xs md:text-sm text-slate-400 px-4">
        <p className="font-semibold text-slate-500">
          {unit.title} • 28 Words • 112 Original Fill-in-the-Blank Sentences
        </p>
      </footer>
    </div>
  );
};

export default VocabLab;
