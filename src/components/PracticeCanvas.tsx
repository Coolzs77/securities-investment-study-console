import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  CheckCircle2,
  XCircle,
  Check,
  X,
  RotateCcw,
  Lightbulb,
  Calculator,
  Compass,
  Trash2,
  BookOpenText,
} from 'lucide-react';
import {
  ChapterMeta,
  SingleChoiceQuestion,
  TrueFalseQuestion,
  ShortAnswerQuestion,
  CalculationQuestion,
  ComprehensiveAnalysisQuestion,
} from '../data/types';
import { chaptersMeta } from '../data/chapters';
import { mapConsoleChapterToHandbookSection } from '../data/handbookSections';
import { MarkdownViewer, MathText } from './common/MarkdownViewer';
import { ClayQuestionNav } from './common/ClayQuestionNav';
import { ChapterSelect } from './common/ChapterSelect';
import { useBookPageTurn } from '../hooks/useBookPageTurn';

export type PracticeTab = 'choice' | 'tf' | 'short' | 'calc' | 'comp';
export type StatusFilter = 'all' | 'unmemorized' | 'memorized' | 'wrong' | 'starred';

function matchesCompChapter(q: ComprehensiveAnalysisQuestion, chId: number): boolean {
  if (q.chapterId === chId) return true;
  if (q.chapterRange) {
    return (
      new RegExp(`第\\s*0?${chId}\\s*章|[^\\d]${chId}[^\\d]`).test(q.chapterRange) ||
      q.chapterRange.includes(`第${chId}章`)
    );
  }
  return false;
}

function useFilteredTabIndex<T extends { id: number }>(
  rawList: T[],
  filteredList: T[],
  propIndex: number | undefined,
  onJumpProp: ((idx: number) => void) | undefined,
  statusFilter: StatusFilter,
  onResetStatusFilter: () => void
) {
  const [internalIdx, setInternalIdx] = useState<number>(0);
  const lastEmittedRef = useRef<number | undefined>(undefined);
  const prevPropRef = useRef<number | undefined>(propIndex);

  useEffect(() => {
    if (
      propIndex !== undefined &&
      propIndex !== prevPropRef.current &&
      propIndex !== lastEmittedRef.current
    ) {
      const target = rawList[propIndex];
      if (target && !filteredList.some((item) => item.id === target.id) && statusFilter !== 'all') {
        onResetStatusFilter();
      }
    }
    prevPropRef.current = propIndex;
  }, [propIndex, rawList, filteredList, statusFilter, onResetStatusFilter]);

  const rawUnfilteredIdx = propIndex ?? internalIdx;
  const targetItem = rawList[rawUnfilteredIdx];
  const matchedFilteredIdx = targetItem
    ? filteredList.findIndex((item) => item.id === targetItem.id)
    : -1;

  const activeIdx =
    filteredList.length === 0
      ? 0
      : Math.min(
          Math.max(0, matchedFilteredIdx !== -1 ? matchedFilteredIdx : 0),
          Math.max(0, filteredList.length - 1)
        );

  const setActiveIdx = (fnOrVal: number | ((prev: number) => number)) => {
    if (filteredList.length === 0) return;
    const nextFiltered = typeof fnOrVal === 'function' ? fnOrVal(activeIdx) : fnOrVal;
    const boundedFiltered = Math.min(
      Math.max(0, nextFiltered),
      Math.max(0, filteredList.length - 1)
    );
    const nextItem = filteredList[boundedFiltered];
    const nextUnfiltered = nextItem ? rawList.findIndex((item) => item.id === nextItem.id) : 0;
    const safeUnfiltered = nextUnfiltered !== -1 ? nextUnfiltered : 0;
    lastEmittedRef.current = safeUnfiltered;
    if (onJumpProp) onJumpProp(safeUnfiltered);
    else setInternalIdx(safeUnfiltered);
  };

  return {
    activeIdx,
    setActiveIdx,
    currentItem: filteredList[activeIdx] as T | undefined,
  };
}

interface PracticeCanvasProps {
  searchQuery?: string;
  chapters?: ChapterMeta[];
  selectedChapterId?: number | null;
  onSelectChapter?: (chId: number | null) => void;
  statusFilter?: StatusFilter;
  onStatusFilterChange?: (filter: StatusFilter) => void;
  singleChoices: SingleChoiceQuestion[];
  trueFalseList: TrueFalseQuestion[];
  shortAnswers: ShortAnswerQuestion[];
  calculations: CalculationQuestion[];
  comprehensiveList: ComprehensiveAnalysisQuestion[];
  choiceMemorized?: number[];
  onToggleChoiceMemorized?: (id: number) => void;
  choiceStarred?: number[];
  onToggleChoiceStarred?: (id: number) => void;
  tfMemorized?: number[];
  onToggleTfMemorized?: (id: number) => void;
  tfStarred?: number[];
  onToggleTfStarred?: (id: number) => void;
  shortMemorized?: number[];
  onToggleShortMemorized?: (id: number) => void;
  shortStarred?: number[];
  onToggleShortStarred?: (id: number) => void;
  calcMemorized?: number[];
  onToggleCalcMemorized?: (id: number) => void;
  calcStarred?: number[];
  onToggleCalcStarred?: (id: number) => void;
  compMemorized?: number[];
  onToggleCompMemorized?: (id: number) => void;
  compStarred?: number[];
  onToggleCompStarred?: (id: number) => void;
  practiceChoiceAnswers?: Record<number, 'A' | 'B' | 'C' | 'D'>;
  practiceChoiceWrongCounts?: Record<number, number>;
  onSetChoiceAnswer?: (id: number, option: 'A' | 'B' | 'C' | 'D', isCorrect: boolean) => void;
  onClearChoiceAnswer?: (id: number) => void;
  onClearAllChoiceAnswers?: () => void;
  practiceTfAnswers?: Record<number, boolean>;
  practiceTfWrongCounts?: Record<number, number>;
  onSetTfAnswer?: (id: number, answer: boolean, isCorrect: boolean) => void;
  onClearTfAnswer?: (id: number) => void;
  onClearAllTfAnswers?: () => void;
  practiceAttempted?: {
    choice?: number[];
    tf?: number[];
    short?: number[];
    calc?: number[];
    comp?: number[];
  };
  onMarkPracticeAttempted?: (tab: PracticeTab, id: number) => void;
  isImmersive?: boolean;
  onToggleImmersive?: () => void;
  currentChoiceIndex?: number;
  onJumpToChoiceIndex?: (idx: number) => void;
  currentTfIndex?: number;
  onJumpToTfIndex?: (idx: number) => void;
  currentShortIndex?: number;
  onJumpToShortIndex?: (idx: number) => void;
  currentCalcIndex?: number;
  onJumpToCalcIndex?: (idx: number) => void;
  currentCompIndex?: number;
  onJumpToCompIndex?: (idx: number) => void;
  activePracticeTab?: PracticeTab;
  onPracticeTabChange?: (tab: PracticeTab) => void;
  onOpenHandbook?: (sectionId: string) => void;
}

export const PracticeCanvas: React.FC<PracticeCanvasProps> = ({
  searchQuery = '',
  chapters = chaptersMeta,
  selectedChapterId: propChapterId,
  onSelectChapter: propOnSelectChapter,
  statusFilter: propStatusFilter,
  onStatusFilterChange,
  singleChoices,
  trueFalseList,
  shortAnswers,
  calculations,
  comprehensiveList,
  choiceMemorized = [],
  onToggleChoiceMemorized = () => {},
  choiceStarred = [],
  onToggleChoiceStarred = () => {},
  tfMemorized = [],
  onToggleTfMemorized = () => {},
  tfStarred = [],
  onToggleTfStarred = () => {},
  shortMemorized = [],
  onToggleShortMemorized = () => {},
  shortStarred = [],
  onToggleShortStarred = () => {},
  calcMemorized = [],
  onToggleCalcMemorized = () => {},
  calcStarred = [],
  onToggleCalcStarred = () => {},
  compMemorized = [],
  onToggleCompMemorized = () => {},
  compStarred = [],
  onToggleCompStarred = () => {},
  practiceChoiceAnswers,
  practiceChoiceWrongCounts,
  onSetChoiceAnswer,
  onClearChoiceAnswer,
  onClearAllChoiceAnswers,
  practiceTfAnswers,
  practiceTfWrongCounts,
  onSetTfAnswer,
  onClearTfAnswer,
  onClearAllTfAnswers,
  practiceAttempted,
  onMarkPracticeAttempted,
  isImmersive = false,
  onToggleImmersive,
  currentChoiceIndex,
  onJumpToChoiceIndex,
  currentTfIndex,
  onJumpToTfIndex,
  currentShortIndex,
  onJumpToShortIndex,
  currentCalcIndex,
  onJumpToCalcIndex,
  currentCompIndex,
  onJumpToCompIndex,
  activePracticeTab,
  onPracticeTabChange,
  onOpenHandbook,
}) => {
  const [internalTab, setInternalTab] = useState<PracticeTab>('choice');
  const activeTab = activePracticeTab || internalTab;

  const setActiveTab = (tab: PracticeTab) => {
    if (onPracticeTabChange) onPracticeTabChange(tab);
    setInternalTab(tab);
  };

  const [internalChapterId, setInternalChapterId] = useState<number | null>(null);
  const selectedChapterId = propChapterId !== undefined ? propChapterId : internalChapterId;
  const handleSelectChapter = useCallback(
    (chId: number | null) => {
      if (propOnSelectChapter) propOnSelectChapter(chId);
      else setInternalChapterId(chId);
    },
    [propOnSelectChapter]
  );

  const [internalStatusFilter, setInternalStatusFilter] = useState<StatusFilter>('all');
  const statusFilter = propStatusFilter ?? internalStatusFilter;
  const setStatusFilter = useCallback(
    (next: StatusFilter) => {
      if (onStatusFilterChange) onStatusFilterChange(next);
      else setInternalStatusFilter(next);
    },
    [onStatusFilterChange]
  );
  const resetStatusFilter = useCallback(() => setStatusFilter('all'), [setStatusFilter]);
  const resetAllFilters = useCallback(() => {
    setStatusFilter('all');
    handleSelectChapter(null);
  }, [setStatusFilter, handleSelectChapter]);

  // Internal fallbacks for uncontrolled usage (e.g., SSR tests)
  const [internalChoiceAnswers, setInternalChoiceAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [internalChoiceWrongCounts, setInternalChoiceWrongCounts] = useState<Record<number, number>>({});
  const [internalTfAnswers, setInternalTfAnswers] = useState<Record<number, boolean>>({});
  const [internalTfWrongCounts, setInternalTfWrongCounts] = useState<Record<number, number>>({});
  const [internalAttempted, setInternalAttempted] = useState<NonNullable<PracticeCanvasProps['practiceAttempted']>>({});

  const effectiveChoiceAnswers = practiceChoiceAnswers ?? internalChoiceAnswers;
  const effectiveChoiceWrongCounts = practiceChoiceWrongCounts ?? internalChoiceWrongCounts;
  const effectiveTfAnswers = practiceTfAnswers ?? internalTfAnswers;
  const effectiveTfWrongCounts = practiceTfWrongCounts ?? internalTfWrongCounts;
  const effectiveAttempted = practiceAttempted ?? internalAttempted;

  const markAttempted = useCallback(
    (tab: PracticeTab, id: number) => {
      if (onMarkPracticeAttempted) {
        onMarkPracticeAttempted(tab, id);
      } else {
        setInternalAttempted((prev) => {
          const list = prev[tab] || [];
          if (list.includes(id)) return prev;
          return { ...prev, [tab]: [...list, id] };
        });
      }
    },
    [onMarkPracticeAttempted]
  );

  const handleSetChoiceAnswer = useCallback(
    (id: number, opt: 'A' | 'B' | 'C' | 'D', isCorrect: boolean) => {
      if (onSetChoiceAnswer) {
        onSetChoiceAnswer(id, opt, isCorrect);
      } else {
        setInternalChoiceAnswers((prev) => {
          if (!isCorrect && prev[id] !== opt) {
            setInternalChoiceWrongCounts((wc) => ({ ...wc, [id]: (wc[id] || 0) + 1 }));
          }
          return { ...prev, [id]: opt };
        });
        markAttempted('choice', id);
      }
    },
    [onSetChoiceAnswer, markAttempted]
  );

  const handleClearChoiceAnswer = useCallback(
    (id: number) => {
      if (onClearChoiceAnswer) {
        onClearChoiceAnswer(id);
      } else {
        setInternalChoiceAnswers((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    },
    [onClearChoiceAnswer]
  );

  const handleClearAllChoiceAnswers = useCallback(() => {
    if (onClearAllChoiceAnswers) {
      onClearAllChoiceAnswers();
    } else {
      setInternalChoiceAnswers({});
    }
  }, [onClearAllChoiceAnswers]);

  const handleSetTfAnswer = useCallback(
    (id: number, answer: boolean, isCorrect: boolean) => {
      if (onSetTfAnswer) {
        onSetTfAnswer(id, answer, isCorrect);
      } else {
        setInternalTfAnswers((prev) => {
          if (!isCorrect && prev[id] !== answer) {
            setInternalTfWrongCounts((wc) => ({ ...wc, [id]: (wc[id] || 0) + 1 }));
          }
          return { ...prev, [id]: answer };
        });
        markAttempted('tf', id);
      }
    },
    [onSetTfAnswer, markAttempted]
  );

  const handleClearTfAnswer = useCallback(
    (id: number) => {
      if (onClearTfAnswer) {
        onClearTfAnswer(id);
      } else {
        setInternalTfAnswers((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    },
    [onClearTfAnswer]
  );

  const handleClearAllTfAnswers = useCallback(() => {
    if (onClearAllTfAnswers) {
      onClearAllTfAnswers();
    } else {
      setInternalTfAnswers({});
    }
  }, [onClearAllTfAnswers]);

  const getEffectiveChoiceWrongCount = useCallback(
    (q: SingleChoiceQuestion) => {
      const stored = effectiveChoiceWrongCounts[q.id] || 0;
      const ans = effectiveChoiceAnswers[q.id];
      const currentlyWrong = Boolean(ans && ans !== q.correctKey);
      return Math.max(stored, currentlyWrong ? 1 : 0);
    },
    [effectiveChoiceAnswers, effectiveChoiceWrongCounts]
  );

  const getEffectiveTfWrongCount = useCallback(
    (q: TrueFalseQuestion) => {
      const stored = effectiveTfWrongCounts[q.id] || 0;
      const ans = effectiveTfAnswers[q.id];
      const currentlyWrong = ans !== undefined && ans !== q.isCorrect;
      return Math.max(stored, currentlyWrong ? 1 : 0);
    },
    [effectiveTfAnswers, effectiveTfWrongCounts]
  );

  const wrongChoiceIds = useMemo(
    () => singleChoices.filter((q) => getEffectiveChoiceWrongCount(q) > 0).map((q) => q.id),
    [singleChoices, getEffectiveChoiceWrongCount]
  );
  const currentWrongChoiceIds = useMemo(
    () =>
      singleChoices
        .filter((q) => effectiveChoiceAnswers[q.id] && effectiveChoiceAnswers[q.id] !== q.correctKey)
        .map((q) => q.id),
    [singleChoices, effectiveChoiceAnswers]
  );
  const answeredChoiceCount = Object.keys(effectiveChoiceAnswers).length;

  const wrongTfIds = useMemo(
    () => trueFalseList.filter((q) => getEffectiveTfWrongCount(q) > 0).map((q) => q.id),
    [trueFalseList, getEffectiveTfWrongCount]
  );
  const currentWrongTfIds = useMemo(
    () =>
      trueFalseList
        .filter((q) => effectiveTfAnswers[q.id] !== undefined && effectiveTfAnswers[q.id] !== q.isCorrect)
        .map((q) => q.id),
    [trueFalseList, effectiveTfAnswers]
  );
  const answeredTfCount = Object.keys(effectiveTfAnswers).length;

  // Reset 'wrong' filter when leaving objective tabs
  useEffect(() => {
    if (statusFilter === 'wrong' && activeTab !== 'choice' && activeTab !== 'tf') {
      resetStatusFilter();
    }
  }, [activeTab, statusFilter, resetStatusFilter]);

  const [copied, setCopied] = useState<boolean>(false);
  const triggerCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getChapterTitle = (chapterId: number) => {
    return chapters.find((c) => c.id === chapterId)?.title || `第 ${chapterId} 章`;
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesStatus = useCallback(
    (id: number, memorized: number[], starred: number[], wrongIds: number[] = []) => {
      if (statusFilter === 'unmemorized') return !memorized.includes(id);
      if (statusFilter === 'memorized') return memorized.includes(id);
      if (statusFilter === 'wrong') return wrongIds.includes(id);
      if (statusFilter === 'starred') return starred.includes(id);
      return true;
    },
    [statusFilter]
  );

  // Chapter + search matched lists
  const searchChoices = useMemo(() => {
    return singleChoices.filter((q) => {
      if (selectedChapterId !== null && q.chapterId !== selectedChapterId) return false;
      if (!normalizedQuery) return true;
      return [q.stem, q.options.A, q.options.B, q.options.C, q.options.D, q.rationale]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(normalizedQuery));
    });
  }, [singleChoices, selectedChapterId, normalizedQuery]);

  const searchTfs = useMemo(() => {
    return trueFalseList.filter((q) => {
      if (selectedChapterId !== null && q.chapterId !== selectedChapterId) return false;
      if (!normalizedQuery) return true;
      return [q.statement, q.explanation]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(normalizedQuery));
    });
  }, [trueFalseList, selectedChapterId, normalizedQuery]);

  const searchShortAnswers = useMemo(() => {
    return shortAnswers.filter((q) => {
      if (selectedChapterId !== null && q.chapterId !== selectedChapterId) return false;
      if (!normalizedQuery) return true;
      return [q.title, q.question, q.sampleAnswer, q.standardAnswer]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(normalizedQuery));
    });
  }, [shortAnswers, selectedChapterId, normalizedQuery]);

  const searchCalcs = useMemo(() => {
    return calculations.filter((q) => {
      if (selectedChapterId !== null && q.chapterId !== selectedChapterId) return false;
      if (!normalizedQuery) return true;
      return [q.title, q.question, q.intuition, q.calculatorTip, q.sampleAnswer]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(normalizedQuery));
    });
  }, [calculations, selectedChapterId, normalizedQuery]);

  const searchComps = useMemo(() => {
    return comprehensiveList.filter((q) => {
      if (selectedChapterId !== null && !matchesCompChapter(q, selectedChapterId)) return false;
      if (!normalizedQuery) return true;
      return [
        q.title,
        q.background,
        q.thinkingApproach,
        ...q.subQuestions.map((sq) => `${sq.prompt} ${sq.sampleAnswer}`),
      ]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(normalizedQuery));
    });
  }, [comprehensiveList, selectedChapterId, normalizedQuery]);

  // Status-filtered lists
  const filteredChoices = useMemo(
    () => searchChoices.filter((q) => matchesStatus(q.id, choiceMemorized, choiceStarred, wrongChoiceIds)),
    [searchChoices, matchesStatus, choiceMemorized, choiceStarred, wrongChoiceIds]
  );
  const filteredTfs = useMemo(
    () => searchTfs.filter((q) => matchesStatus(q.id, tfMemorized, tfStarred, wrongTfIds)),
    [searchTfs, matchesStatus, tfMemorized, tfStarred, wrongTfIds]
  );
  const filteredShortAnswers = useMemo(
    () => searchShortAnswers.filter((q) => matchesStatus(q.id, shortMemorized, shortStarred)),
    [searchShortAnswers, matchesStatus, shortMemorized, shortStarred]
  );
  const filteredCalcs = useMemo(
    () => searchCalcs.filter((q) => matchesStatus(q.id, calcMemorized, calcStarred)),
    [searchCalcs, matchesStatus, calcMemorized, calcStarred]
  );
  const filteredComps = useMemo(
    () => searchComps.filter((q) => matchesStatus(q.id, compMemorized, compStarred)),
    [searchComps, matchesStatus, compMemorized, compStarred]
  );

  // Single choice state (persisted)
  const {
    activeIdx: choiceIdx,
    setActiveIdx: setChoiceIdx,
    currentItem: currentChoice,
  } = useFilteredTabIndex(
    singleChoices,
    filteredChoices,
    currentChoiceIndex,
    onJumpToChoiceIndex,
    statusFilter,
    resetStatusFilter
  );
  const selectedOption: 'A' | 'B' | 'C' | 'D' | null = currentChoice
    ? effectiveChoiceAnswers[currentChoice.id] ?? null
    : null;
  const [showChoiceExplanation, setShowChoiceExplanation] = useState<boolean>(() =>
    Boolean(currentChoice && effectiveChoiceAnswers[currentChoice.id])
  );
  useEffect(() => {
    setShowChoiceExplanation(Boolean(currentChoice && effectiveChoiceAnswers[currentChoice.id]));
  }, [choiceIdx, currentChoice?.id, effectiveChoiceAnswers]);

  // True/False state (persisted)
  const {
    activeIdx: tfIdx,
    setActiveIdx: setTfIdx,
    currentItem: currentTf,
  } = useFilteredTabIndex(
    trueFalseList,
    filteredTfs,
    currentTfIndex,
    onJumpToTfIndex,
    statusFilter,
    resetStatusFilter
  );
  const selectedTf: boolean | null =
    currentTf && effectiveTfAnswers[currentTf.id] !== undefined
      ? effectiveTfAnswers[currentTf.id]
      : null;
  const [showTfExplanation, setShowTfExplanation] = useState<boolean>(() =>
    Boolean(currentTf && effectiveTfAnswers[currentTf.id] !== undefined)
  );
  useEffect(() => {
    setShowTfExplanation(Boolean(currentTf && effectiveTfAnswers[currentTf.id] !== undefined));
  }, [tfIdx, currentTf?.id, effectiveTfAnswers]);

  // Short answer state
  const {
    activeIdx: shortIdx,
    setActiveIdx: setShortIdx,
    currentItem: currentShort,
  } = useFilteredTabIndex(
    shortAnswers,
    filteredShortAnswers,
    currentShortIndex,
    onJumpToShortIndex,
    statusFilter,
    resetStatusFilter
  );
  const [showShortAnswer, setShowShortAnswer] = useState<boolean>(false);
  useEffect(() => {
    setShowShortAnswer(false);
  }, [shortIdx, currentShort?.id]);

  // Calculation state
  const {
    activeIdx: calcIdx,
    setActiveIdx: setCalcIdx,
    currentItem: currentCalc,
  } = useFilteredTabIndex(
    calculations,
    filteredCalcs,
    currentCalcIndex,
    onJumpToCalcIndex,
    statusFilter,
    resetStatusFilter
  );
  const [showCalcAnswer, setShowCalcAnswer] = useState<boolean>(false);
  const [showCalcIntuition, setShowCalcIntuition] = useState<boolean>(true);
  useEffect(() => {
    setShowCalcAnswer(false);
  }, [calcIdx, currentCalc?.id]);

  // Comprehensive analysis state
  const {
    activeIdx: compIdx,
    setActiveIdx: setCompIdx,
    currentItem: currentComp,
  } = useFilteredTabIndex(
    comprehensiveList,
    filteredComps,
    currentCompIndex,
    onJumpToCompIndex,
    statusFilter,
    resetStatusFilter
  );
  const [showCompAnswer, setShowCompAnswer] = useState<boolean>(false);
  const [showCompApproach, setShowCompApproach] = useState<boolean>(true);
  useEffect(() => {
    setShowCompAnswer(false);
  }, [compIdx, currentComp?.id]);

  useEffect(() => {
    setCopied(false);
  }, [activeTab, choiceIdx, tfIdx, shortIdx, calcIdx, compIdx]);

  // Keyboard navigation across all 5 tabs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'f' || e.key === 'F') {
        if (!e.ctrlKey && !e.metaKey && !e.altKey && onToggleImmersive) {
          e.preventDefault();
          onToggleImmersive();
          return;
        }
      }

      if (activeTab === 'choice') {
        if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setChoiceIdx((p) => Math.max(0, p - 1));
        } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight') {
          e.preventDefault();
          setChoiceIdx((p) => Math.min(Math.max(0, filteredChoices.length - 1), p + 1));
        } else if (e.code === 'Space') {
          e.preventDefault();
          setShowChoiceExplanation((p) => !p);
        } else if (e.key === 'm' || e.key === 'M') {
          if (currentChoice) {
            e.preventDefault();
            onToggleChoiceMemorized(currentChoice.id);
          }
        } else if (e.key === 's' || e.key === 'S') {
          if (currentChoice) {
            e.preventDefault();
            onToggleChoiceStarred(currentChoice.id);
          }
        } else if (currentChoice && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const map: Record<string, 'A' | 'B' | 'C' | 'D'> = {
            a: 'A', A: 'A', '1': 'A',
            b: 'B', B: 'B', '2': 'B',
            c: 'C', C: 'C', '3': 'C',
            d: 'D', D: 'D', '4': 'D',
          };
          const opt = map[e.key];
          if (opt) {
            e.preventDefault();
            handleSetChoiceAnswer(currentChoice.id, opt, opt === currentChoice.correctKey);
            setShowChoiceExplanation(true);
          }
        }
      } else if (activeTab === 'tf') {
        if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setTfIdx((p) => Math.max(0, p - 1));
        } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight') {
          e.preventDefault();
          setTfIdx((p) => Math.min(Math.max(0, filteredTfs.length - 1), p + 1));
        } else if (e.code === 'Space') {
          e.preventDefault();
          setShowTfExplanation((p) => !p);
        } else if (e.key === 'm' || e.key === 'M') {
          if (currentTf) {
            e.preventDefault();
            onToggleTfMemorized(currentTf.id);
          }
        } else if (e.key === 's' || e.key === 'S') {
          if (currentTf) {
            e.preventDefault();
            onToggleTfStarred(currentTf.id);
          }
        } else if (currentTf && !e.ctrlKey && !e.metaKey && !e.altKey) {
          if (e.key === '1') {
            e.preventDefault();
            handleSetTfAnswer(currentTf.id, true, currentTf.isCorrect === true);
            setShowTfExplanation(true);
          } else if (e.key === '2') {
            e.preventDefault();
            handleSetTfAnswer(currentTf.id, false, currentTf.isCorrect === false);
            setShowTfExplanation(true);
          }
        }
      } else if (activeTab === 'short') {
        if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setShortIdx((p) => Math.max(0, p - 1));
        } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight') {
          e.preventDefault();
          setShortIdx((p) => Math.min(Math.max(0, filteredShortAnswers.length - 1), p + 1));
        } else if (e.code === 'Space') {
          e.preventDefault();
          setShowShortAnswer((p) => {
            if (!p && currentShort) markAttempted('short', currentShort.id);
            return !p;
          });
        } else if (e.key === 'm' || e.key === 'M') {
          if (currentShort) {
            e.preventDefault();
            onToggleShortMemorized(currentShort.id);
          }
        } else if (e.key === 's' || e.key === 'S') {
          if (currentShort) {
            e.preventDefault();
            onToggleShortStarred(currentShort.id);
          }
        }
      } else if (activeTab === 'calc') {
        if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setCalcIdx((p) => Math.max(0, p - 1));
        } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight') {
          e.preventDefault();
          setCalcIdx((p) => Math.min(Math.max(0, filteredCalcs.length - 1), p + 1));
        } else if (e.code === 'Space') {
          e.preventDefault();
          setShowCalcAnswer((p) => {
            if (!p && currentCalc) markAttempted('calc', currentCalc.id);
            return !p;
          });
        } else if (e.key === 'm' || e.key === 'M') {
          if (currentCalc) {
            e.preventDefault();
            onToggleCalcMemorized(currentCalc.id);
          }
        } else if (e.key === 's' || e.key === 'S') {
          if (currentCalc) {
            e.preventDefault();
            onToggleCalcStarred(currentCalc.id);
          }
        }
      } else if (activeTab === 'comp') {
        if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setCompIdx((p) => Math.max(0, p - 1));
        } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight') {
          e.preventDefault();
          setCompIdx((p) => Math.min(Math.max(0, filteredComps.length - 1), p + 1));
        } else if (e.code === 'Space') {
          e.preventDefault();
          setShowCompAnswer((p) => {
            if (!p && currentComp) markAttempted('comp', currentComp.id);
            return !p;
          });
        } else if (e.key === 'm' || e.key === 'M') {
          if (currentComp) {
            e.preventDefault();
            onToggleCompMemorized(currentComp.id);
          }
        } else if (e.key === 's' || e.key === 'S') {
          if (currentComp) {
            e.preventDefault();
            onToggleCompStarred(currentComp.id);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    filteredChoices.length,
    currentChoice,
    filteredTfs.length,
    currentTf,
    filteredShortAnswers.length,
    currentShort,
    filteredCalcs.length,
    currentCalc,
    filteredComps.length,
    currentComp,
    onToggleChoiceMemorized,
    onToggleChoiceStarred,
    onToggleTfMemorized,
    onToggleTfStarred,
    onToggleShortMemorized,
    onToggleShortStarred,
    onToggleCalcMemorized,
    onToggleCalcStarred,
    onToggleCompMemorized,
    onToggleCompStarred,
    handleSetChoiceAnswer,
    handleSetTfAnswer,
    markAttempted,
    onToggleImmersive,
  ]);

  const activeTabMeta = useMemo(() => {
    switch (activeTab) {
      case 'choice':
        return {
          items: searchChoices,
          filtered: filteredChoices,
          memorized: choiceMemorized,
          starred: choiceStarred,
          total: singleChoices.length,
        };
      case 'tf':
        return {
          items: searchTfs,
          filtered: filteredTfs,
          memorized: tfMemorized,
          starred: tfStarred,
          total: trueFalseList.length,
        };
      case 'short':
        return {
          items: searchShortAnswers,
          filtered: filteredShortAnswers,
          memorized: shortMemorized,
          starred: shortStarred,
          total: shortAnswers.length,
        };
      case 'calc':
        return {
          items: searchCalcs,
          filtered: filteredCalcs,
          memorized: calcMemorized,
          starred: calcStarred,
          total: calculations.length,
        };
      case 'comp':
      default:
        return {
          items: searchComps,
          filtered: filteredComps,
          memorized: compMemorized,
          starred: compStarred,
          total: comprehensiveList.length,
        };
    }
  }, [
    activeTab,
    searchChoices,
    filteredChoices,
    choiceMemorized,
    choiceStarred,
    singleChoices.length,
    searchTfs,
    filteredTfs,
    tfMemorized,
    tfStarred,
    trueFalseList.length,
    searchShortAnswers,
    filteredShortAnswers,
    shortMemorized,
    shortStarred,
    shortAnswers.length,
    searchCalcs,
    filteredCalcs,
    calcMemorized,
    calcStarred,
    calculations.length,
    searchComps,
    filteredComps,
    compMemorized,
    compStarred,
    comprehensiveList.length,
  ]);

  const activeStats = {
    mastered: activeTabMeta.memorized.length,
    starred: activeTabMeta.starred.length,
    total: activeTabMeta.total,
  };

  const pillCounts = useMemo(() => {
    const { items, memorized, starred } = activeTabMeta;
    let memorizedCount = 0;
    let unmemorizedCount = 0;
    let starredCount = 0;
    let wrongCount = 0;
    for (const item of items) {
      if (memorized.includes(item.id)) memorizedCount++;
      else unmemorizedCount++;
      if (starred.includes(item.id)) starredCount++;
      if (activeTab === 'choice' && wrongChoiceIds.includes(item.id)) wrongCount++;
      if (activeTab === 'tf' && wrongTfIds.includes(item.id)) wrongCount++;
    }
    return {
      all: items.length,
      unmemorized: unmemorizedCount,
      memorized: memorizedCount,
      wrong: wrongCount,
      starred: starredCount,
    };
  }, [activeTabMeta, activeTab, wrongChoiceIds, wrongTfIds]);

  const tabItems: { id: PracticeTab; label: string }[] = [
    { id: 'choice', label: '单选题' },
    { id: 'tf', label: '判断题' },
    { id: 'short', label: '简答题' },
    { id: 'calc', label: '计算题' },
    { id: 'comp', label: '综合分析题' },
  ];

  const isObjectiveTab = activeTab === 'choice' || activeTab === 'tf';

  const filterPills: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: '全部', count: pillCounts.all },
    { id: 'unmemorized', label: '未掌握', count: pillCounts.unmemorized },
    { id: 'memorized', label: '已掌握', count: pillCounts.memorized },
    ...(isObjectiveTab
      ? [{ id: 'wrong' as StatusFilter, label: '错题', count: pillCounts.wrong }]
      : []),
    { id: 'starred', label: '收藏', count: pillCounts.starred },
  ];

  const activeBookKey =
    activeTab === 'choice'
      ? `choice-${currentChoice?.id ?? 0}`
      : activeTab === 'tf'
      ? `tf-${currentTf?.id ?? 0}`
      : activeTab === 'short'
      ? `short-${currentShort?.id ?? 0}`
      : activeTab === 'calc'
      ? `calc-${currentCalc?.id ?? 0}`
      : `comp-${currentComp?.id ?? 0}`;

  const activeBookIdx =
    activeTab === 'choice'
      ? choiceIdx
      : activeTab === 'tf'
      ? tfIdx
      : activeTab === 'short'
      ? shortIdx
      : activeTab === 'calc'
      ? calcIdx
      : compIdx;

  const bookTurnClass = useBookPageTurn(activeBookKey, activeBookIdx);

  const renderCardFooter = (chapterId: number, chapterTitleOverride?: string) => (
    <div className="flex items-center justify-between gap-2 pt-4 mt-2 border-t border-dashed border-stone-300/70 dark:border-stone-700/70">
      <span className="text-xs text-stone-600 dark:text-stone-400">
        {chapterTitleOverride || getChapterTitle(chapterId)}
      </span>
      {onOpenHandbook && (
        <button
          type="button"
          onClick={() => onOpenHandbook(mapConsoleChapterToHandbookSection(chapterId))}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-500/10 transition-colors cursor-pointer shrink-0"
        >
          <BookOpenText className="w-3.5 h-3.5" aria-hidden="true" />
          <span>直达讲义</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col h-full bg-transparent overflow-hidden select-text">
      {/* Top Mode Sub-Tabs & Compact Filter Bar (hidden in immersive mode) */}
      {!isImmersive && (
        <div className="bg-transparent border-b border-stone-300/60 dark:border-stone-800 px-3 py-1.5 flex flex-col gap-1.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="专项练习题型"
              className="flex items-center gap-3 sm:gap-4 flex-wrap"
            >
              {tabItems.map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-1 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'border-sky-600 dark:border-sky-400 text-sky-700 dark:text-sky-400'
                      : 'border-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 text-[11px] text-stone-600 dark:text-stone-400 font-medium">
              <span>
                已掌握: <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{activeStats.mastered}</span> / <span className="tabular-nums">{activeStats.total}</span>
              </span>
              <span>
                已收藏: <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums">{activeStats.starred}</span>
              </span>
            </div>
          </div>

          {/* Compact Status Filter Pill Bar */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-1 flex-wrap">
              {filterPills.map((pill) => {
                const isActive = statusFilter === pill.id;
                const isWrongPill = pill.id === 'wrong';
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                      isActive
                        ? isWrongPill
                          ? 'bg-rose-600 text-white border-rose-700'
                          : 'bg-sky-600 text-white border-sky-700'
                        : isWrongPill
                        ? 'bg-transparent text-rose-600 dark:text-rose-400 border-rose-300/80 dark:border-rose-700/70 hover:bg-rose-50/70 dark:hover:bg-rose-950/30'
                        : 'bg-transparent text-stone-600 dark:text-stone-400 border-stone-300/80 dark:border-stone-700/80 hover:border-sky-400 hover:text-sky-700 dark:hover:text-sky-300'
                    }`}
                  >
                    <span>{pill.label}</span>
                    <span
                      className={`tabular-nums text-[10px] ${
                        isActive ? 'text-white/85' : isWrongPill ? 'text-rose-500/80' : 'text-stone-400 dark:text-stone-500'
                      }`}
                    >
                      {pill.count}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5 ml-auto">
              {normalizedQuery && (
                <span className="text-[11px] text-stone-500 dark:text-stone-400">
                  搜索: “{searchQuery.trim()}”
                </span>
              )}
              {activeTab === 'choice' && answeredChoiceCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllChoiceAnswers}
                  aria-label="清空单选题作答记录"
                  title={`清空单选题作答记录（已作答 ${answeredChoiceCount} 题）`}
                  className="h-6 w-6 rounded-full border border-stone-300/80 dark:border-stone-700/80 text-stone-500 dark:text-stone-400 hover:text-rose-600 hover:border-rose-400 dark:hover:text-rose-400 flex items-center justify-center transition cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
              {activeTab === 'tf' && answeredTfCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllTfAnswers}
                  aria-label="清空判断题作答记录"
                  title={`清空判断题作答记录（已作答 ${answeredTfCount} 题）`}
                  className="h-6 w-6 rounded-full border border-stone-300/80 dark:border-stone-700/80 text-stone-500 dark:text-stone-400 hover:text-rose-600 hover:border-rose-400 dark:hover:text-rose-400 flex items-center justify-center transition cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
              <ChapterSelect
                chapters={chapters}
                selectedChapterId={selectedChapterId}
                onSelectChapter={handleSelectChapter}
                compact
              />
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {activeTabMeta.filtered.length === 0 && (
        <div className="flex-1 overflow-y-auto p-4 md:p-8 flex items-center justify-center">
          <div className="book-stage w-full max-w-md">
            <div className="book-page p-8 text-center space-y-4">
              <div className="text-base font-bold text-slate-900 dark:text-white">
                当前筛选条件下暂无题目
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                {normalizedQuery
                  ? '没有匹配当前搜索关键词与状态筛选的题目，请调整搜索词或重置筛选条件。'
                  : '当前状态分类下暂时没有题目，点击下方按钮可恢复显示全部题目。'}
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重置筛选</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: Single Choice (1.5 pt) */}
      {activeTab === 'choice' && currentChoice && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-1.5 md:px-6 md:pt-2 shrink-0 flex flex-col items-center">
            <div className="w-full max-w-4xl">
              <ClayQuestionNav
                key="choice"
                currentIndex={choiceIdx}
                totalFiltered={filteredChoices.length}
                onPrev={() => setChoiceIdx((p) => Math.max(0, p - 1))}
                onNext={() => setChoiceIdx((p) => Math.min(Math.max(0, filteredChoices.length - 1), p + 1))}
                onJumpToIndex={(idx) => setChoiceIdx(idx)}
                allItemIds={filteredChoices.map((q) => q.id)}
                completedItemIds={choiceMemorized}
                starredItemIds={choiceStarred}
                attemptedItemIds={effectiveAttempted.choice}
                wrongItemIds={currentWrongChoiceIds}
                isMemorized={choiceMemorized.includes(currentChoice.id)}
                onToggleMemorized={() => onToggleChoiceMemorized(currentChoice.id)}
                actionLabel="掌握"
                isStarred={choiceStarred.includes(currentChoice.id)}
                onToggleStar={() => onToggleChoiceStarred(currentChoice.id)}
                revealed={showChoiceExplanation}
                onToggleRevealed={() => setShowChoiceExplanation((p) => !p)}
                toggleLabel="解析"
                onCopy={() => {
                  triggerCopy(
                    `【单选题 #${currentChoice.id}】${currentChoice.stem}\nA. ${currentChoice.options.A}\nB. ${currentChoice.options.B}\nC. ${currentChoice.options.C}\nD. ${currentChoice.options.D}\n正确答案：${currentChoice.correctKey}\n解析：${currentChoice.rationale}`
                  );
                }}
                isCopied={copied}
                modeBadge="单选题"
                compactIcons={true}
                isImmersive={isImmersive}
                onToggleImmersive={onToggleImmersive}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 md:px-6 md:py-3 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl mt-1 mb-6">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] px-6 py-5 sm:px-8 sm:py-7 flex flex-col justify-between gap-5`}>
                <div className="book-marginalia flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                      单选题 #{currentChoice.id}
                    </span>
                    <span>{getChapterTitle(currentChoice.chapterId)}</span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      {currentChoice.points} 分
                    </span>
                    {getEffectiveChoiceWrongCount(currentChoice) > 0 && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/12 text-rose-600 dark:text-rose-400 border border-rose-500/25 tabular-nums">
                        错 {getEffectiveChoiceWrongCount(currentChoice)} 次
                      </span>
                    )}
                  </div>
                  {selectedOption !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        handleClearChoiceAnswer(currentChoice.id);
                        setShowChoiceExplanation(false);
                      }}
                      title="清除本题作答记录并重做"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold text-stone-600 dark:text-stone-300 border border-stone-300/80 dark:border-stone-700/80 hover:text-sky-600 hover:border-sky-400 transition cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>重做本题</span>
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <h3 className="text-[1.16em] font-bold text-slate-900 dark:text-white leading-relaxed">
                    <span className="font-mono mr-1.5">{choiceIdx + 1}.</span>
                    <MathText text={currentChoice.stem} />
                  </h3>

                  <div className="grid grid-cols-1 gap-2.5">
                    {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                      const isSelected = selectedOption === optKey;
                      const isCorrectOpt = currentChoice.correctKey === optKey;
                      const showResult = selectedOption !== null || showChoiceExplanation;

                      let rowClass =
                        'border-stone-300/80 dark:border-stone-700 hover:border-sky-400 hover:bg-sky-500/5';
                      let badgeClass = 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300';

                      if (showResult) {
                        if (isCorrectOpt) {
                          rowClass = 'border-emerald-500 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100';
                          badgeClass = 'bg-emerald-600 text-white';
                        } else if (isSelected && !isCorrectOpt) {
                          rowClass = 'border-rose-500 bg-rose-500/10 text-rose-900 dark:text-rose-100';
                          badgeClass = 'bg-rose-600 text-white';
                        }
                      } else if (isSelected) {
                        rowClass = 'border-sky-500 bg-sky-500/10';
                        badgeClass = 'bg-sky-600 text-white';
                      }

                      return (
                        <button
                          key={optKey}
                          type="button"
                          onClick={() => {
                            handleSetChoiceAnswer(currentChoice.id, optKey, optKey === currentChoice.correctKey);
                            setShowChoiceExplanation(true);
                          }}
                          className={`w-full text-left px-4 py-3 rounded-lg border transition flex items-start gap-3 cursor-pointer ${rowClass}`}
                        >
                          <span className={`w-6 h-6 rounded-md flex items-center justify-center font-mono text-xs font-bold shrink-0 ${badgeClass}`}>
                            {optKey}
                          </span>
                          <span className="flex-1 text-[0.98em] leading-relaxed">
                            <MathText text={currentChoice.options[optKey]} />
                          </span>
                          {showResult && isCorrectOpt && (
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                          )}
                          {showResult && isSelected && !isCorrectOpt && (
                            <X className="w-4 h-4 text-rose-600 shrink-0 mt-1" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {(selectedOption !== null || showChoiceExplanation) && (
                    <div className="pt-4 border-t border-dashed border-stone-300/80 dark:border-stone-700/80 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span className="text-emerald-700 dark:text-emerald-400">
                          正确答案：{currentChoice.correctKey}
                        </span>
                        {selectedOption && (
                          <span className={selectedOption === currentChoice.correctKey ? 'text-emerald-600' : 'text-rose-600'}>
                            （{selectedOption === currentChoice.correctKey ? `回答正确 +${currentChoice.points}分` : `你选择了 ${selectedOption}`}）
                          </span>
                        )}
                      </div>
                      <div className="text-[0.96em] leading-relaxed text-slate-700 dark:text-slate-300">
                        <MathText text={currentChoice.rationale} />
                      </div>
                    </div>
                  )}
                </div>

                {renderCardFooter(currentChoice.chapterId)}
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: True / False (1.5 pt) */}
      {activeTab === 'tf' && currentTf && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-1.5 md:px-6 md:pt-2 shrink-0 flex flex-col items-center">
            <div className="w-full max-w-4xl">
              <ClayQuestionNav
                key="tf"
                currentIndex={tfIdx}
                totalFiltered={filteredTfs.length}
                onPrev={() => setTfIdx((p) => Math.max(0, p - 1))}
                onNext={() => setTfIdx((p) => Math.min(Math.max(0, filteredTfs.length - 1), p + 1))}
                onJumpToIndex={(idx) => setTfIdx(idx)}
                allItemIds={filteredTfs.map((q) => q.id)}
                completedItemIds={tfMemorized}
                starredItemIds={tfStarred}
                attemptedItemIds={effectiveAttempted.tf}
                wrongItemIds={currentWrongTfIds}
                isMemorized={tfMemorized.includes(currentTf.id)}
                onToggleMemorized={() => onToggleTfMemorized(currentTf.id)}
                actionLabel="掌握"
                isStarred={tfStarred.includes(currentTf.id)}
                onToggleStar={() => onToggleTfStarred(currentTf.id)}
                revealed={showTfExplanation}
                onToggleRevealed={() => setShowTfExplanation((p) => !p)}
                toggleLabel="解析"
                onCopy={() => {
                  triggerCopy(
                    `【判断题 #${currentTf.id}】${currentTf.statement}\n答案：${currentTf.isCorrect ? '正确' : '错误'}\n解析：${currentTf.explanation}`
                  );
                }}
                isCopied={copied}
                modeBadge="判断题"
                compactIcons={true}
                isImmersive={isImmersive}
                onToggleImmersive={onToggleImmersive}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 md:px-6 md:py-3 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl mt-1 mb-6">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] px-6 py-5 sm:px-8 sm:py-7 flex flex-col justify-between gap-5`}>
                <div className="book-marginalia flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                      判断题 #{currentTf.id}
                    </span>
                    <span>{getChapterTitle(currentTf.chapterId)}</span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      {currentTf.points} 分
                    </span>
                    {getEffectiveTfWrongCount(currentTf) > 0 && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/12 text-rose-600 dark:text-rose-400 border border-rose-500/25 tabular-nums">
                        错 {getEffectiveTfWrongCount(currentTf)} 次
                      </span>
                    )}
                  </div>
                  {selectedTf !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        handleClearTfAnswer(currentTf.id);
                        setShowTfExplanation(false);
                      }}
                      title="清除本题作答记录并重做"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold text-stone-600 dark:text-stone-300 border border-stone-300/80 dark:border-stone-700/80 hover:text-sky-600 hover:border-sky-400 transition cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>重做本题</span>
                    </button>
                  )}
                </div>

                <div className="space-y-6 mt-1 mb-6">
                  <h3 className="text-[1.18em] font-bold text-slate-900 dark:text-white leading-relaxed">
                    <span className="font-mono mr-1.5">{tfIdx + 1}.</span>
                    <MathText text={currentTf.statement} />
                  </h3>

                  <div className="grid grid-cols-2 gap-3 max-w-md">
                    {([
                      { val: true, label: '正确', icon: CheckCircle2 },
                      { val: false, label: '错误', icon: XCircle },
                    ] as const).map((btn) => {
                      const Icon = btn.icon;
                      const isSelected = selectedTf === btn.val;
                      const isRightChoice = currentTf.isCorrect === btn.val;
                      const showResult = selectedTf !== null || showTfExplanation;

                      let btnClass =
                        'border-stone-300/80 dark:border-stone-700 hover:border-sky-400 hover:bg-sky-500/5 text-stone-700 dark:text-stone-200';
                      if (showResult) {
                        if (isRightChoice) {
                          btnClass = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-bold';
                        } else if (isSelected && !isRightChoice) {
                          btnClass = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200 font-bold';
                        }
                      }

                      return (
                        <button
                          key={String(btn.val)}
                          type="button"
                          onClick={() => {
                            handleSetTfAnswer(currentTf.id, btn.val, currentTf.isCorrect === btn.val);
                            setShowTfExplanation(true);
                          }}
                          className={`px-4 py-3 rounded-lg border transition flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer ${btnClass}`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{btn.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {(selectedTf !== null || showTfExplanation) && (
                    <div className="pt-4 border-t border-dashed border-stone-300/80 dark:border-stone-700/80 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span className={currentTf.isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                          标准答案：{currentTf.isCorrect ? '正确 (✓)' : '错误 (✗)'}
                        </span>
                        {selectedTf !== null && (
                          <span className={selectedTf === currentTf.isCorrect ? 'text-emerald-600' : 'text-rose-600'}>
                            （{selectedTf === currentTf.isCorrect ? `判断正确 +${currentTf.points}分` : '判断有误，注意易错概念'}）
                          </span>
                        )}
                      </div>
                      <div className="text-[0.96em] leading-relaxed text-slate-700 dark:text-slate-300">
                        <MathText text={currentTf.explanation} />
                      </div>
                    </div>
                  )}
                </div>

                {renderCardFooter(currentTf.chapterId)}
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Short Answers (7 pt) */}
      {activeTab === 'short' && currentShort && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-1.5 md:px-6 md:pt-2 shrink-0 flex flex-col items-center">
            <div className="w-full max-w-4xl">
              <ClayQuestionNav
                key="short"
                currentIndex={shortIdx}
                totalFiltered={filteredShortAnswers.length}
                onPrev={() => setShortIdx((p) => Math.max(0, p - 1))}
                onNext={() => setShortIdx((p) => Math.min(Math.max(0, filteredShortAnswers.length - 1), p + 1))}
                onJumpToIndex={(idx) => setShortIdx(idx)}
                allItemIds={filteredShortAnswers.map((q) => q.id)}
                completedItemIds={shortMemorized}
                starredItemIds={shortStarred}
                attemptedItemIds={effectiveAttempted.short}
                isMemorized={shortMemorized.includes(currentShort.id)}
                onToggleMemorized={() => onToggleShortMemorized(currentShort.id)}
                actionLabel="掌握"
                isStarred={shortStarred.includes(currentShort.id)}
                onToggleStar={() => onToggleShortStarred(currentShort.id)}
                revealed={showShortAnswer}
                onToggleRevealed={() =>
                  setShowShortAnswer((p) => {
                    if (!p) markAttempted('short', currentShort.id);
                    return !p;
                  })
                }
                toggleLabel="答案"
                onCopy={() => {
                  triggerCopy(`【简答题 #${currentShort.id}】${currentShort.question}\n\n${currentShort.sampleAnswer}`);
                }}
                isCopied={copied}
                modeBadge="简答题"
                compactIcons={true}
                isImmersive={isImmersive}
                onToggleImmersive={onToggleImmersive}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 md:px-6 md:py-3 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl mt-1 mb-6">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] px-6 py-5 sm:px-8 sm:py-7 flex flex-col justify-between gap-5`}>
                <div className="book-marginalia flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                      简答题 #{currentShort.id}
                    </span>
                    <span>{getChapterTitle(currentShort.chapterId)}</span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      {currentShort.totalPoints} 分
                    </span>
                  </div>
                </div>

                <div className="space-y-5">
                  {currentShort.title && (
                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      考点：{currentShort.title}
                    </div>
                  )}
                  <h3 className="text-[1.18em] font-bold text-slate-900 dark:text-white leading-relaxed">
                    <span className="font-mono mr-1.5">{shortIdx + 1}.</span>
                    <MathText text={currentShort.question} />
                  </h3>

                  {!showShortAnswer ? (
                    <button
                      type="button"
                      onClick={() => {
                        markAttempted('short', currentShort.id);
                        setShowShortAnswer(true);
                      }}
                      className="w-full py-4 border-y border-dashed border-stone-300/80 dark:border-stone-700/80 text-center cursor-pointer hover:bg-stone-50/40 dark:hover:bg-stone-800/30 transition"
                    >
                      <span className="text-sm text-stone-600 dark:text-stone-400 font-medium">
                        展开规范参考答案与 7 分采分点
                      </span>
                    </button>
                  ) : (
                    <div className="space-y-5">
                      <hr className="book-divider" />
                      <MarkdownViewer content={currentShort.sampleAnswer} />
                      {currentShort.rubricPoints && currentShort.rubricPoints.length > 0 && (
                        <>
                          <hr className="book-divider" />
                          <div className="space-y-2">
                            <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                              采分点细则（共 {currentShort.totalPoints} 分）
                            </div>
                            <div className="divide-y divide-dashed divide-stone-300/70 dark:divide-stone-700/70">
                              {currentShort.rubricPoints.map((r, rIdx) => (
                                <div key={rIdx} className="flex items-start justify-between gap-3 py-2 text-xs sm:text-sm">
                                  <span className="flex-1 text-stone-700 dark:text-stone-300">
                                    <span className="font-mono font-bold text-amber-600 mr-1.5">{rIdx + 1}.</span>
                                    <MathText text={r.point} />
                                  </span>
                                  <span className="shrink-0 font-mono font-bold text-amber-700 dark:text-amber-300">
                                    {r.score} 分
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {renderCardFooter(currentShort.chapterId)}
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Calculation (13 pt, comprehension-first + calculator tip) */}
      {activeTab === 'calc' && currentCalc && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-1.5 md:px-6 md:pt-2 shrink-0 flex flex-col items-center">
            <div className="w-full max-w-4xl">
              <ClayQuestionNav
                key="calc"
                currentIndex={calcIdx}
                totalFiltered={filteredCalcs.length}
                onPrev={() => setCalcIdx((p) => Math.max(0, p - 1))}
                onNext={() => setCalcIdx((p) => Math.min(Math.max(0, filteredCalcs.length - 1), p + 1))}
                onJumpToIndex={(idx) => setCalcIdx(idx)}
                allItemIds={filteredCalcs.map((q) => q.id)}
                completedItemIds={calcMemorized}
                starredItemIds={calcStarred}
                attemptedItemIds={effectiveAttempted.calc}
                isMemorized={calcMemorized.includes(currentCalc.id)}
                onToggleMemorized={() => onToggleCalcMemorized(currentCalc.id)}
                actionLabel="掌握"
                isStarred={calcStarred.includes(currentCalc.id)}
                onToggleStar={() => onToggleCalcStarred(currentCalc.id)}
                revealed={showCalcAnswer}
                onToggleRevealed={() =>
                  setShowCalcAnswer((p) => {
                    if (!p) markAttempted('calc', currentCalc.id);
                    return !p;
                  })
                }
                toggleLabel="推导"
                onCopy={() => {
                  triggerCopy(
                    `【计算题 #${currentCalc.id}】${currentCalc.title}\n${currentCalc.question}\n\n底层直觉：${currentCalc.intuition}\n计算器提示：${currentCalc.calculatorTip}\n\n参考推导：\n${currentCalc.sampleAnswer}`
                  );
                }}
                isCopied={copied}
                modeBadge="计算题"
                compactIcons={true}
                isImmersive={isImmersive}
                onToggleImmersive={onToggleImmersive}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 md:px-6 md:py-3 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl mt-1 mb-6">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] px-6 py-5 sm:px-8 sm:py-7 flex flex-col justify-between gap-5`}>
                <div className="book-marginalia flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                      计算题 #{currentCalc.id}
                    </span>
                    <span>{getChapterTitle(currentCalc.chapterId)}</span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      {currentCalc.totalPoints} 分 · 允许携带计算器
                    </span>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {currentCalc.title}
                  </div>
                  <h3 className="text-[1.16em] font-bold text-slate-900 dark:text-white leading-relaxed">
                    <span className="font-mono mr-1.5">{calcIdx + 1}.</span>
                    <MathText text={currentCalc.question} />
                  </h3>

                  {/* Comprehension Intuition & Calculator Tip Panel */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setShowCalcIntuition((p) => !p)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>{showCalcIntuition ? '收起原理直觉与计算器防坑' : '查看原理直觉与计算器防坑'}</span>
                      </button>
                    </div>

                    {showCalcIntuition && (
                      <div className="grid grid-cols-1 gap-2.5 text-xs leading-relaxed">
                        <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-stone-800 dark:text-stone-200 space-y-1">
                          <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>底层逻辑直觉（先理解，拒绝死背公式）</span>
                          </div>
                          <div><MathText text={currentCalc.intuition} /></div>
                        </div>

                        <div className="p-3.5 rounded-lg bg-sky-500/10 border border-sky-500/30 text-stone-800 dark:text-stone-200 space-y-1">
                          <div className="font-bold text-sky-800 dark:text-sky-300 flex items-center gap-1.5">
                            <Calculator className="w-3.5 h-3.5" />
                            <span>计算器按键步骤与防踩坑提示</span>
                          </div>
                          <div><MathText text={currentCalc.calculatorTip} /></div>
                        </div>
                      </div>
                    )}
                  </div>

                  {!showCalcAnswer ? (
                    <button
                      type="button"
                      onClick={() => {
                        markAttempted('calc', currentCalc.id);
                        setShowCalcAnswer(true);
                      }}
                      className="w-full py-4 border-y border-dashed border-stone-300/80 dark:border-stone-700/80 text-center cursor-pointer hover:bg-stone-50/40 dark:hover:bg-stone-800/30 transition"
                    >
                      <span className="text-sm text-stone-600 dark:text-stone-400 font-medium">
                        展开分步计算推导与 13 分采分点
                      </span>
                    </button>
                  ) : (
                    <div className="space-y-5">
                      <hr className="book-divider" />
                      <MarkdownViewer content={currentCalc.sampleAnswer} />
                      <hr className="book-divider" />
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                          分步采分点（共 {currentCalc.totalPoints} 分）
                        </div>
                        <div className="divide-y divide-dashed divide-stone-300/70 dark:divide-stone-700/70">
                          {currentCalc.rubricPoints.map((r, rIdx) => (
                            <div key={rIdx} className="flex items-start justify-between gap-3 py-2 text-xs sm:text-sm">
                              <span className="flex-1 text-stone-700 dark:text-stone-300">
                                <span className="font-mono font-bold text-amber-600 mr-1.5">{rIdx + 1}.</span>
                                <MathText text={r.point} />
                              </span>
                              <span className="shrink-0 font-mono font-bold text-amber-700 dark:text-amber-300">
                                {r.score} 分
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {renderCardFooter(currentCalc.chapterId)}
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Comprehensive Analysis (15 pt, comprehension-first) */}
      {activeTab === 'comp' && currentComp && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-1.5 md:px-6 md:pt-2 shrink-0 flex flex-col items-center">
            <div className="w-full max-w-4xl">
              <ClayQuestionNav
                key="comp"
                currentIndex={compIdx}
                totalFiltered={filteredComps.length}
                onPrev={() => setCompIdx((p) => Math.max(0, p - 1))}
                onNext={() => setCompIdx((p) => Math.min(Math.max(0, filteredComps.length - 1), p + 1))}
                onJumpToIndex={(idx) => setCompIdx(idx)}
                allItemIds={filteredComps.map((q) => q.id)}
                completedItemIds={compMemorized}
                starredItemIds={compStarred}
                attemptedItemIds={effectiveAttempted.comp}
                isMemorized={compMemorized.includes(currentComp.id)}
                onToggleMemorized={() => onToggleCompMemorized(currentComp.id)}
                actionLabel="掌握"
                isStarred={compStarred.includes(currentComp.id)}
                onToggleStar={() => onToggleCompStarred(currentComp.id)}
                revealed={showCompAnswer}
                onToggleRevealed={() =>
                  setShowCompAnswer((p) => {
                    if (!p) markAttempted('comp', currentComp.id);
                    return !p;
                  })
                }
                toggleLabel="解析"
                onCopy={() => {
                  const subText = currentComp.subQuestions
                    .map((sq) => `${sq.label} ${sq.prompt}\n${sq.sampleAnswer}`)
                    .join('\n\n');
                  triggerCopy(
                    `【综合分析题 #${currentComp.id}】${currentComp.title}\n${currentComp.background}\n\n审题切入视角：${currentComp.thinkingApproach}\n\n${subText}`
                  );
                }}
                isCopied={copied}
                modeBadge="综合分析题"
                compactIcons={true}
                isImmersive={isImmersive}
                onToggleImmersive={onToggleImmersive}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-2 md:px-6 md:py-3 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl mt-1 mb-6">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] px-6 py-5 sm:px-8 sm:py-7 flex flex-col justify-between gap-5`}>
                <div className="book-marginalia flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                      综合分析 #{currentComp.id}
                    </span>
                    <span>{currentComp.chapterRange}</span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      {currentComp.totalPoints} 分
                    </span>
                  </div>
                </div>

                <div className="space-y-5">
                  <h3 className="text-[1.2em] font-bold text-slate-900 dark:text-white leading-relaxed">
                    {currentComp.title}
                  </h3>

                  <div className="p-4 rounded-lg bg-stone-100/70 dark:bg-stone-900/50 border border-stone-300/70 dark:border-stone-700/70 text-[0.98em] leading-relaxed text-slate-800 dark:text-slate-200">
                    <MathText text={currentComp.background} />
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => setShowCompApproach((p) => !p)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer mb-2"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>{showCompApproach ? '收起审题切入视角（重理解框架）' : '展开审题切入视角（重理解框架）'}</span>
                    </button>
                    {showCompApproach && (
                      <div className="p-3.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-xs leading-relaxed text-stone-800 dark:text-stone-200">
                        <MathText text={currentComp.thinkingApproach} />
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    {currentComp.subQuestions.map((sq, sIdx) => (
                      <div
                        key={sIdx}
                        className="pb-4 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0 space-y-3"
                      >
                        <div className="font-bold text-slate-900 dark:text-white text-[1.04em] leading-relaxed">
                          <span className="font-mono text-indigo-700 dark:text-indigo-400 mr-1.5">
                            {sq.label}
                          </span>
                          <MathText text={sq.prompt} />
                        </div>

                        {showCompAnswer && (
                          <div className="pl-3 border-l-2 border-emerald-500/60 space-y-3">
                            <MarkdownViewer content={sq.sampleAnswer} />
                            <div className="space-y-1 pt-2 border-t border-dashed border-stone-300/60 dark:border-stone-700/60">
                              <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                                小问采分点（共 {sq.points} 分）
                              </div>
                              {sq.rubricPoints.map((rp, rIdx) => (
                                <div key={rIdx} className="flex items-center justify-between gap-2 text-xs text-stone-700 dark:text-stone-300">
                                  <span>• <MathText text={rp.point} /></span>
                                  <span className="font-mono font-bold text-amber-700 dark:text-amber-300 shrink-0">{rp.score} 分</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {!showCompAnswer && (
                    <button
                      type="button"
                      onClick={() => {
                        markAttempted('comp', currentComp.id);
                        setShowCompAnswer(true);
                      }}
                      className="w-full py-4 border-y border-dashed border-stone-300/80 dark:border-stone-700/80 text-center cursor-pointer hover:bg-stone-50/40 dark:hover:bg-stone-800/30 transition"
                    >
                      <span className="text-sm text-stone-600 dark:text-stone-400 font-medium">
                        展开分问逻辑解析与 15 分采分点
                      </span>
                    </button>
                  )}
                </div>

                {renderCardFooter(currentComp.chapterId, currentComp.chapterRange)}
              </article>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
