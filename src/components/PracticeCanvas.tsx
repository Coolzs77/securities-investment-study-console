import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  CheckCircle2,
  Circle,
  CheckSquare,
  Square,
  Check,
  X,
  RotateCcw,
} from 'lucide-react';
import {
  TerminologyQuestion,
  SingleChoiceQuestion,
  MultipleChoiceQuestion,
  ShortAnswerQuestion,
  CaseAnalysisQuestion,
  EssayQuestion,
} from '../data/types';
import { chaptersMeta } from '../data/chapters';
import { MarkdownViewer, MathText } from './common/MarkdownViewer';
import { ClayQuestionNav } from './common/ClayQuestionNav';
import { useBookPageTurn } from '../hooks/useBookPageTurn';

export type PracticeTab = 'choice' | 'multi' | 'terms' | 'short' | 'case' | 'essay';
export type StatusFilter = 'all' | 'unmemorized' | 'memorized' | 'starred';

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
  terms: TerminologyQuestion[];
  singleChoices: SingleChoiceQuestion[];
  multipleChoices: MultipleChoiceQuestion[];
  shortAnswers: ShortAnswerQuestion[];
  caseAnalyses: CaseAnalysisQuestion[];
  essays: EssayQuestion[];
  termMemorized: number[];
  onToggleTermMemorized: (id: number) => void;
  termStarred?: number[];
  onToggleTermStarred?: (id: number) => void;
  choiceMemorized?: number[];
  onToggleChoiceMemorized?: (id: number) => void;
  choiceStarred?: number[];
  onToggleChoiceStarred?: (id: number) => void;
  multiChoiceMemorized?: number[];
  onToggleMultiChoiceMemorized?: (id: number) => void;
  multiChoiceStarred?: number[];
  onToggleMultiChoiceStarred?: (id: number) => void;
  shortMemorized?: number[];
  onToggleShortMemorized?: (id: number) => void;
  shortStarred?: number[];
  onToggleShortStarred?: (id: number) => void;
  caseMemorized?: number[];
  onToggleCaseMemorized?: (id: number) => void;
  caseStarred?: number[];
  onToggleCaseStarred?: (id: number) => void;
  essayMemorized?: number[];
  onToggleEssayMemorized?: (id: number) => void;
  essayStarred?: number[];
  onToggleEssayStarred?: (id: number) => void;
  currentTermIndex?: number;
  onJumpToTermIndex?: (idx: number) => void;
  currentChoiceIndex?: number;
  onJumpToChoiceIndex?: (idx: number) => void;
  currentMultiChoiceIndex?: number;
  onJumpToMultiChoiceIndex?: (idx: number) => void;
  currentShortIndex?: number;
  onJumpToShortIndex?: (idx: number) => void;
  currentCaseIndex?: number;
  onJumpToCaseIndex?: (idx: number) => void;
  currentEssayIndex?: number;
  onJumpToEssayIndex?: (idx: number) => void;
  activePracticeTab?: PracticeTab;
  onPracticeTabChange?: (tab: PracticeTab) => void;
}

export const PracticeCanvas: React.FC<PracticeCanvasProps> = ({
  searchQuery = '',
  terms,
  singleChoices,
  multipleChoices,
  shortAnswers,
  caseAnalyses,
  essays,
  termMemorized,
  onToggleTermMemorized,
  termStarred = [],
  onToggleTermStarred = () => {},
  choiceMemorized = [],
  onToggleChoiceMemorized = () => {},
  choiceStarred = [],
  onToggleChoiceStarred = () => {},
  multiChoiceMemorized = [],
  onToggleMultiChoiceMemorized = () => {},
  multiChoiceStarred = [],
  onToggleMultiChoiceStarred = () => {},
  shortMemorized = [],
  onToggleShortMemorized = () => {},
  shortStarred = [],
  onToggleShortStarred = () => {},
  caseMemorized = [],
  onToggleCaseMemorized = () => {},
  caseStarred = [],
  onToggleCaseStarred = () => {},
  essayMemorized = [],
  onToggleEssayMemorized = () => {},
  essayStarred = [],
  onToggleEssayStarred = () => {},
  currentTermIndex = 0,
  onJumpToTermIndex,
  currentChoiceIndex,
  onJumpToChoiceIndex,
  currentMultiChoiceIndex,
  onJumpToMultiChoiceIndex,
  currentShortIndex,
  onJumpToShortIndex,
  currentCaseIndex,
  onJumpToCaseIndex,
  currentEssayIndex,
  onJumpToEssayIndex,
  activePracticeTab,
  onPracticeTabChange,
}) => {
  const [internalTab, setInternalTab] = useState<PracticeTab>('choice');
  const activeTab = activePracticeTab || internalTab;

  const setActiveTab = (tab: PracticeTab) => {
    if (onPracticeTabChange) onPracticeTabChange(tab);
    setInternalTab(tab);
  };

  const [copied, setCopied] = useState<boolean>(false);
  const triggerCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getChapterTitle = (chapterId: number) => {
    return chaptersMeta.find((c) => c.id === chapterId)?.title || `第 ${chapterId} 章`;
  };

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const resetStatusFilter = useCallback(() => setStatusFilter('all'), []);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesStatus = useCallback(
    (id: number, memorized: number[], starred: number[]) => {
      if (statusFilter === 'unmemorized') return !memorized.includes(id);
      if (statusFilter === 'memorized') return memorized.includes(id);
      if (statusFilter === 'starred') return starred.includes(id);
      return true;
    },
    [statusFilter]
  );

  // Search-matched lists
  const searchTerms = useMemo(() => {
    if (!normalizedQuery) return terms;
    return terms.filter((t) =>
      [t.term, t.definition, t.chapterTitle, t.source]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(normalizedQuery))
    );
  }, [terms, normalizedQuery]);

  const searchChoices = useMemo(() => {
    if (!normalizedQuery) return singleChoices;
    return singleChoices.filter((q) =>
      [q.stem, q.options.A, q.options.B, q.options.C, q.options.D, q.rationale]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(normalizedQuery))
    );
  }, [singleChoices, normalizedQuery]);

  const searchMultiChoices = useMemo(() => {
    if (!normalizedQuery) return multipleChoices;
    return multipleChoices.filter((q) =>
      [q.stem, q.options.A, q.options.B, q.options.C, q.options.D, q.rationale]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(normalizedQuery))
    );
  }, [multipleChoices, normalizedQuery]);

  const searchShortAnswers = useMemo(() => {
    if (!normalizedQuery) return shortAnswers;
    return shortAnswers.filter((q) =>
      [q.title, q.question, q.sampleAnswer, q.standardAnswer]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(normalizedQuery))
    );
  }, [shortAnswers, normalizedQuery]);

  const searchCases = useMemo(() => {
    if (!normalizedQuery) return caseAnalyses;
    return caseAnalyses.filter((q) =>
      [
        q.title,
        q.background,
        ...q.subQuestions.map((sq) => `${sq.prompt} ${sq.sampleAnswer}`),
      ]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(normalizedQuery))
    );
  }, [caseAnalyses, normalizedQuery]);

  const searchEssays = useMemo(() => {
    if (!normalizedQuery) return essays;
    return essays.filter((q) =>
      [q.title, q.question, q.sampleAnswer, q.standardOutline]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(normalizedQuery))
    );
  }, [essays, normalizedQuery]);

  // Filtered lists
  const filteredTerms = useMemo(
    () => searchTerms.filter((q) => matchesStatus(q.id, termMemorized, termStarred)),
    [searchTerms, matchesStatus, termMemorized, termStarred]
  );
  const filteredChoices = useMemo(
    () => searchChoices.filter((q) => matchesStatus(q.id, choiceMemorized, choiceStarred)),
    [searchChoices, matchesStatus, choiceMemorized, choiceStarred]
  );
  const filteredMultiChoices = useMemo(
    () => searchMultiChoices.filter((q) => matchesStatus(q.id, multiChoiceMemorized, multiChoiceStarred)),
    [searchMultiChoices, matchesStatus, multiChoiceMemorized, multiChoiceStarred]
  );
  const filteredShortAnswers = useMemo(
    () => searchShortAnswers.filter((q) => matchesStatus(q.id, shortMemorized, shortStarred)),
    [searchShortAnswers, matchesStatus, shortMemorized, shortStarred]
  );
  const filteredCases = useMemo(
    () => searchCases.filter((q) => matchesStatus(q.id, caseMemorized, caseStarred)),
    [searchCases, matchesStatus, caseMemorized, caseStarred]
  );
  const filteredEssays = useMemo(
    () => searchEssays.filter((q) => matchesStatus(q.id, essayMemorized, essayStarred)),
    [searchEssays, matchesStatus, essayMemorized, essayStarred]
  );

  // Term drill state
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const {
    activeIdx: activeTermIdx,
    setActiveIdx: setTermIdx,
    currentItem: currentTerm,
  } = useFilteredTabIndex(
    terms,
    filteredTerms,
    currentTermIndex,
    onJumpToTermIndex,
    statusFilter,
    resetStatusFilter
  );

  const handleSetTermIdx = (idx: number) => {
    setTermIdx(idx);
    setIsFlipped(false);
  };

  // Single choice drill state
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
  const [selectedOption, setSelectedOption] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [showChoiceExplanation, setShowChoiceExplanation] = useState<boolean>(false);

  useEffect(() => {
    setSelectedOption(null);
    setShowChoiceExplanation(false);
  }, [choiceIdx, currentChoice?.id]);

  // Multiple choice drill state
  const {
    activeIdx: multiIdx,
    setActiveIdx: setMultiIdx,
    currentItem: currentMulti,
  } = useFilteredTabIndex(
    multipleChoices,
    filteredMultiChoices,
    currentMultiChoiceIndex,
    onJumpToMultiChoiceIndex,
    statusFilter,
    resetStatusFilter
  );
  const [selectedMultiKeys, setSelectedMultiKeys] = useState<('A' | 'B' | 'C' | 'D')[]>([]);
  const [showMultiResult, setShowMultiResult] = useState<boolean>(false);

  useEffect(() => {
    setSelectedMultiKeys([]);
    setShowMultiResult(false);
  }, [multiIdx, currentMulti?.id]);

  const toggleMultiOption = (optKey: 'A' | 'B' | 'C' | 'D') => {
    if (showMultiResult) return;
    setSelectedMultiKeys((prev) =>
      prev.includes(optKey) ? prev.filter((k) => k !== optKey) : [...prev, optKey]
    );
  };

  const submitMultiChoice = () => {
    setShowMultiResult(true);
  };

  const resetMultiChoice = () => {
    setSelectedMultiKeys([]);
    setShowMultiResult(false);
  };

  // Short answer drill state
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

  // Case analysis drill state
  const {
    activeIdx: caseIdx,
    setActiveIdx: setCaseIdx,
    currentItem: currentCase,
  } = useFilteredTabIndex(
    caseAnalyses,
    filteredCases,
    currentCaseIndex,
    onJumpToCaseIndex,
    statusFilter,
    resetStatusFilter
  );
  const [showCaseAnswer, setShowCaseAnswer] = useState<boolean>(false);
  useEffect(() => {
    setShowCaseAnswer(false);
  }, [caseIdx, currentCase?.id]);

  // Essay drill state
  const {
    activeIdx: essayIdx,
    setActiveIdx: setEssayIdx,
    currentItem: currentEssay,
  } = useFilteredTabIndex(
    essays,
    filteredEssays,
    currentEssayIndex,
    onJumpToEssayIndex,
    statusFilter,
    resetStatusFilter
  );
  const [showEssayAnswer, setShowEssayAnswer] = useState<boolean>(false);
  useEffect(() => {
    setShowEssayAnswer(false);
  }, [essayIdx, currentEssay?.id]);

  useEffect(() => {
    setCopied(false);
  }, [activeTab, activeTermIdx, choiceIdx, multiIdx, shortIdx, caseIdx, essayIdx]);

  // Keyboard navigation across all 6 tabs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) return;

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
        }
      } else if (activeTab === 'multi') {
        if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setMultiIdx((p) => Math.max(0, p - 1));
        } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight') {
          e.preventDefault();
          setMultiIdx((p) => Math.min(Math.max(0, filteredMultiChoices.length - 1), p + 1));
        } else if (e.code === 'Space') {
          e.preventDefault();
          setShowMultiResult((p) => !p);
        } else if (e.key === 'm' || e.key === 'M') {
          if (currentMulti) {
            e.preventDefault();
            onToggleMultiChoiceMemorized(currentMulti.id);
          }
        } else if (e.key === 's' || e.key === 'S') {
          if (currentMulti) {
            e.preventDefault();
            onToggleMultiChoiceStarred(currentMulti.id);
          }
        }
      } else if (activeTab === 'terms') {
        if (e.code === 'Space') {
          e.preventDefault();
          setIsFlipped((prev) => !prev);
        } else if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft') {
          e.preventDefault();
          handleSetTermIdx(Math.max(0, activeTermIdx - 1));
        } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleSetTermIdx(Math.min(Math.max(0, filteredTerms.length - 1), activeTermIdx + 1));
        } else if (e.key === 'm' || e.key === 'M') {
          if (currentTerm) {
            e.preventDefault();
            onToggleTermMemorized(currentTerm.id);
          }
        } else if (e.key === 's' || e.key === 'S') {
          if (currentTerm) {
            e.preventDefault();
            onToggleTermStarred(currentTerm.id);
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
          setShowShortAnswer((p) => !p);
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
      } else if (activeTab === 'case') {
        if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setCaseIdx((p) => Math.max(0, p - 1));
        } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight') {
          e.preventDefault();
          setCaseIdx((p) => Math.min(Math.max(0, filteredCases.length - 1), p + 1));
        } else if (e.code === 'Space') {
          e.preventDefault();
          setShowCaseAnswer((p) => !p);
        } else if (e.key === 'm' || e.key === 'M') {
          if (currentCase) {
            e.preventDefault();
            onToggleCaseMemorized(currentCase.id);
          }
        } else if (e.key === 's' || e.key === 'S') {
          if (currentCase) {
            e.preventDefault();
            onToggleCaseStarred(currentCase.id);
          }
        }
      } else if (activeTab === 'essay') {
        if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setEssayIdx((p) => Math.max(0, p - 1));
        } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight') {
          e.preventDefault();
          setEssayIdx((p) => Math.min(Math.max(0, filteredEssays.length - 1), p + 1));
        } else if (e.code === 'Space') {
          e.preventDefault();
          setShowEssayAnswer((p) => !p);
        } else if (e.key === 'm' || e.key === 'M') {
          if (currentEssay) {
            e.preventDefault();
            onToggleEssayMemorized(currentEssay.id);
          }
        } else if (e.key === 's' || e.key === 'S') {
          if (currentEssay) {
            e.preventDefault();
            onToggleEssayStarred(currentEssay.id);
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
    filteredMultiChoices.length,
    currentMulti,
    filteredTerms.length,
    currentTerm,
    activeTermIdx,
    filteredShortAnswers.length,
    currentShort,
    filteredCases.length,
    currentCase,
    filteredEssays.length,
    currentEssay,
    onToggleChoiceMemorized,
    onToggleChoiceStarred,
    onToggleMultiChoiceMemorized,
    onToggleMultiChoiceStarred,
    onToggleTermMemorized,
    onToggleTermStarred,
    onToggleShortMemorized,
    onToggleShortStarred,
    onToggleCaseMemorized,
    onToggleCaseStarred,
    onToggleEssayMemorized,
    onToggleEssayStarred,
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
      case 'multi':
        return {
          items: searchMultiChoices,
          filtered: filteredMultiChoices,
          memorized: multiChoiceMemorized,
          starred: multiChoiceStarred,
          total: multipleChoices.length,
        };
      case 'terms':
        return {
          items: searchTerms,
          filtered: filteredTerms,
          memorized: termMemorized,
          starred: termStarred,
          total: terms.length,
        };
      case 'short':
        return {
          items: searchShortAnswers,
          filtered: filteredShortAnswers,
          memorized: shortMemorized,
          starred: shortStarred,
          total: shortAnswers.length,
        };
      case 'case':
        return {
          items: searchCases,
          filtered: filteredCases,
          memorized: caseMemorized,
          starred: caseStarred,
          total: caseAnalyses.length,
        };
      case 'essay':
      default:
        return {
          items: searchEssays,
          filtered: filteredEssays,
          memorized: essayMemorized,
          starred: essayStarred,
          total: essays.length,
        };
    }
  }, [
    activeTab,
    searchChoices,
    filteredChoices,
    choiceMemorized,
    choiceStarred,
    singleChoices.length,
    searchMultiChoices,
    filteredMultiChoices,
    multiChoiceMemorized,
    multiChoiceStarred,
    multipleChoices.length,
    searchTerms,
    filteredTerms,
    termMemorized,
    termStarred,
    terms.length,
    searchShortAnswers,
    filteredShortAnswers,
    shortMemorized,
    shortStarred,
    shortAnswers.length,
    searchCases,
    filteredCases,
    caseMemorized,
    caseStarred,
    caseAnalyses.length,
    searchEssays,
    filteredEssays,
    essayMemorized,
    essayStarred,
    essays.length,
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
    for (const item of items) {
      if (memorized.includes(item.id)) memorizedCount++;
      else unmemorizedCount++;
      if (starred.includes(item.id)) starredCount++;
    }
    return {
      all: items.length,
      unmemorized: unmemorizedCount,
      memorized: memorizedCount,
      starred: starredCount,
    };
  }, [activeTabMeta]);

  const tabItems: { id: PracticeTab; label: string }[] = [
    { id: 'choice', label: '单选题' },
    { id: 'multi', label: '多选题' },
    { id: 'terms', label: '名词解释' },
    { id: 'short', label: '简答题' },
    { id: 'case', label: '案例分析' },
    { id: 'essay', label: '论述题' },
  ];

  const filterPills: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: '全部', count: pillCounts.all },
    { id: 'unmemorized', label: '未掌握', count: pillCounts.unmemorized },
    { id: 'memorized', label: '已掌握', count: pillCounts.memorized },
    { id: 'starred', label: '收藏', count: pillCounts.starred },
  ];

  const activeBookKey =
    activeTab === 'choice'
      ? `choice-${currentChoice?.id ?? 0}`
      : activeTab === 'multi'
      ? `multi-${currentMulti?.id ?? 0}`
      : activeTab === 'terms'
      ? `terms-${currentTerm?.id ?? 0}`
      : activeTab === 'short'
      ? `short-${currentShort?.id ?? 0}`
      : activeTab === 'case'
      ? `case-${currentCase?.id ?? 0}`
      : `essay-${currentEssay?.id ?? 0}`;

  const activeBookIdx =
    activeTab === 'choice'
      ? choiceIdx
      : activeTab === 'multi'
      ? multiIdx
      : activeTab === 'terms'
      ? activeTermIdx
      : activeTab === 'short'
      ? shortIdx
      : activeTab === 'case'
      ? caseIdx
      : essayIdx;

  const bookTurnClass = useBookPageTurn(activeBookKey, activeBookIdx);

  const renderCardFooter = (chapterId: number, chapterTitleOverride?: string) => (
    <div className="flex items-center justify-between gap-2 pt-4 mt-2 border-t border-dashed border-stone-300/70 dark:border-stone-700/70">
      <span className="text-xs text-stone-600 dark:text-stone-400">
        {chapterTitleOverride || getChapterTitle(chapterId)}
      </span>
    </div>
  );

  // Check exact match for active multiple choice
  const isMultiExactCorrect = useMemo(() => {
    if (!currentMulti) return false;
    if (selectedMultiKeys.length !== currentMulti.correctKeys.length) return false;
    const sortedSel = [...selectedMultiKeys].sort().join('');
    const sortedCor = [...currentMulti.correctKeys].sort().join('');
    return sortedSel === sortedCor;
  }, [currentMulti, selectedMultiKeys]);

  return (
    <div className="flex-1 flex flex-col h-full bg-transparent overflow-hidden select-text">
      {/* Top Mode Sub-Tabs (No redundant counts inside tabs) */}
      <div className="bg-transparent border-b border-stone-300/70 dark:border-stone-800 px-4 pt-2.5 pb-2 flex flex-col gap-2 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="专项练习题型"
            className="flex items-center gap-4 sm:gap-5 flex-wrap border-b border-stone-300/50 dark:border-stone-800"
          >
            {tabItems.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-2 -mb-px text-xs sm:text-[13px] font-bold border-b-2 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-sky-600 dark:border-sky-400 text-sky-700 dark:text-sky-400'
                    : 'border-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-stone-600 dark:text-stone-400 font-medium">
            <span>
              已掌握: <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{activeStats.mastered}</span> / <span className="tabular-nums">{activeStats.total}</span>
            </span>
            <span>
              已收藏: <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums">{activeStats.starred}</span>
            </span>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {filterPills.map((pill) => {
              const isActive = statusFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setStatusFilter(pill.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    isActive
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-transparent text-stone-600 dark:text-stone-400 border-stone-300/80 dark:border-stone-700/80 hover:border-sky-400 hover:text-sky-700 dark:hover:text-sky-300'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span
                    className={`tabular-nums text-[11px] ${
                      isActive ? 'text-sky-100' : 'text-stone-400 dark:text-stone-500'
                    }`}
                  >
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>
          {normalizedQuery && (
            <span className="text-xs text-stone-500 dark:text-stone-400">
              搜索: “{searchQuery.trim()}”
            </span>
          )}
        </div>
      </div>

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
                onClick={resetStatusFilter}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重置筛选</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: Single Choice */}
      {activeTab === 'choice' && currentChoice && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-3 sm:px-5 sm:pt-4 shrink-0">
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
            />
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl my-auto">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] p-6 sm:p-9 flex flex-col justify-between gap-6`}>
                <div className="book-marginalia flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                      单选题 #{currentChoice.id}
                    </span>
                    <span>{getChapterTitle(currentChoice.chapterId)}</span>
                  </div>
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
                            setSelectedOption(optKey);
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
                            （{selectedOption === currentChoice.correctKey ? '回答正确' : `你选择了 ${selectedOption}`}）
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

      {/* Tab 2: Multiple Choice */}
      {activeTab === 'multi' && currentMulti && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-3 sm:px-5 sm:pt-4 shrink-0">
            <ClayQuestionNav
              key="multi"
              currentIndex={multiIdx}
              totalFiltered={filteredMultiChoices.length}
              onPrev={() => setMultiIdx((p) => Math.max(0, p - 1))}
              onNext={() => setMultiIdx((p) => Math.min(Math.max(0, filteredMultiChoices.length - 1), p + 1))}
              onJumpToIndex={(idx) => setMultiIdx(idx)}
              allItemIds={filteredMultiChoices.map((q) => q.id)}
              completedItemIds={multiChoiceMemorized}
              starredItemIds={multiChoiceStarred}
              isMemorized={multiChoiceMemorized.includes(currentMulti.id)}
              onToggleMemorized={() => onToggleMultiChoiceMemorized(currentMulti.id)}
              actionLabel="掌握"
              isStarred={multiChoiceStarred.includes(currentMulti.id)}
              onToggleStar={() => onToggleMultiChoiceStarred(currentMulti.id)}
              revealed={showMultiResult}
              onToggleRevealed={() => setShowMultiResult((p) => !p)}
              toggleLabel="判定"
              onCopy={() => {
                triggerCopy(
                  `【多选题 #${currentMulti.id}】${currentMulti.stem}\nA. ${currentMulti.options.A}\nB. ${currentMulti.options.B}\nC. ${currentMulti.options.C}\nD. ${currentMulti.options.D}\n正确答案：${currentMulti.correctKeys.join('')}\n解析：${currentMulti.rationale}`
                );
              }}
              isCopied={copied}
              modeBadge="多选题"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl my-auto">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] p-6 sm:p-9 flex flex-col justify-between gap-6`}>
                <div className="book-marginalia flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                      多选题 #{currentMulti.id}
                    </span>
                    <span>{getChapterTitle(currentMulti.chapterId)}</span>
                    <span className="font-mono font-semibold text-amber-700 dark:text-amber-400">
                      2 分（全选对得分）
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-[1.16em] font-bold text-slate-900 dark:text-white leading-relaxed">
                    <span className="font-mono mr-1.5">{multiIdx + 1}.</span>
                    <MathText text={currentMulti.stem} />
                  </h3>

                  <div className="grid grid-cols-1 gap-2.5">
                    {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                      const isSelected = selectedMultiKeys.includes(optKey);
                      const isCorrectOpt = currentMulti.correctKeys.includes(optKey);

                      let rowClass =
                        'border-stone-300/80 dark:border-stone-700 hover:border-indigo-400 hover:bg-indigo-500/5';
                      let badgeClass = 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300';

                      if (showMultiResult) {
                        if (isCorrectOpt && isSelected) {
                          rowClass = 'border-emerald-500 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100';
                          badgeClass = 'bg-emerald-600 text-white';
                        } else if (isCorrectOpt && !isSelected) {
                          rowClass = 'border-amber-500 border-dashed bg-amber-500/10 text-amber-900 dark:text-amber-100';
                          badgeClass = 'bg-amber-600 text-white';
                        } else if (!isCorrectOpt && isSelected) {
                          rowClass = 'border-rose-500 bg-rose-500/10 text-rose-900 dark:text-rose-100';
                          badgeClass = 'bg-rose-600 text-white';
                        }
                      } else if (isSelected) {
                        rowClass = 'border-indigo-500 bg-indigo-500/10';
                        badgeClass = 'bg-indigo-600 text-white';
                      }

                      return (
                        <button
                          key={optKey}
                          type="button"
                          onClick={() => toggleMultiOption(optKey)}
                          className={`w-full text-left px-4 py-3 rounded-lg border transition flex items-start gap-3 cursor-pointer ${rowClass}`}
                        >
                          <span className="mt-0.5 text-indigo-600 dark:text-indigo-400 shrink-0">
                            {isSelected ? (
                              <CheckSquare className="w-4 h-4" />
                            ) : (
                              <Square className="w-4 h-4 text-stone-400" />
                            )}
                          </span>
                          <span className={`w-6 h-6 rounded-md flex items-center justify-center font-mono text-xs font-bold shrink-0 ${badgeClass}`}>
                            {optKey}
                          </span>
                          <span className="flex-1 text-[0.98em] leading-relaxed">
                            <MathText text={currentMulti.options[optKey]} />
                          </span>
                          {showMultiResult && isCorrectOpt && !isSelected && (
                            <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 shrink-0 mt-0.5">
                              漏选
                            </span>
                          )}
                          {showMultiResult && isCorrectOpt && isSelected && (
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                          )}
                          {showMultiResult && !isCorrectOpt && isSelected && (
                            <X className="w-4 h-4 text-rose-600 shrink-0 mt-1" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {!showMultiResult ? (
                      <button
                        type="button"
                        onClick={submitMultiChoice}
                        className="px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
                      >
                        提交判定（已选 {selectedMultiKeys.sort().join('') || '无'}）
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={resetMultiChoice}
                        className="px-4 py-2 rounded-md border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-bold transition cursor-pointer"
                      >
                        重选再练
                      </button>
                    )}
                  </div>

                  {showMultiResult && (
                    <div className="pt-4 border-t border-dashed border-stone-300/80 dark:border-stone-700/80 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className="text-emerald-700 dark:text-emerald-400">
                          标准答案：{currentMulti.correctKeys.join('')}
                        </span>
                        {selectedMultiKeys.length > 0 && (
                          <span className={isMultiExactCorrect ? 'text-emerald-600' : 'text-rose-600'}>
                            （{isMultiExactCorrect ? '全对 +2分' : `已选 ${[...selectedMultiKeys].sort().join('')}，未全对`}）
                          </span>
                        )}
                      </div>
                      <div className="text-[0.96em] leading-relaxed text-slate-700 dark:text-slate-300">
                        <MathText text={currentMulti.rationale} />
                      </div>
                    </div>
                  )}
                </div>

                {renderCardFooter(currentMulti.chapterId)}
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Terminology Flashcards */}
      {activeTab === 'terms' && currentTerm && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-3 sm:px-5 sm:pt-4 shrink-0">
            <ClayQuestionNav
              key="terms"
              currentIndex={activeTermIdx}
              totalFiltered={filteredTerms.length}
              onPrev={() => handleSetTermIdx(Math.max(0, activeTermIdx - 1))}
              onNext={() => handleSetTermIdx(Math.min(Math.max(0, filteredTerms.length - 1), activeTermIdx + 1))}
              onJumpToIndex={handleSetTermIdx}
              allItemIds={filteredTerms.map((t) => t.id)}
              completedItemIds={termMemorized}
              starredItemIds={termStarred}
              isMemorized={termMemorized.includes(currentTerm.id)}
              onToggleMemorized={() => onToggleTermMemorized(currentTerm.id)}
              actionLabel="掌握"
              isStarred={termStarred.includes(currentTerm.id)}
              onToggleStar={() => onToggleTermStarred(currentTerm.id)}
              revealed={isFlipped}
              onToggleRevealed={() => setIsFlipped((p) => !p)}
              toggleLabel="定义"
              onCopy={() => {
                triggerCopy(`【${currentTerm.term}】\n${currentTerm.definition}`);
              }}
              isCopied={copied}
              modeBadge="名词解释"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl my-auto">
              <article
                onClick={() => setIsFlipped((prev) => !prev)}
                className={`book-page ${bookTurnClass} w-full min-h-[320px] p-6 sm:p-9 flex flex-col justify-between cursor-pointer select-none group`}
              >
                <div className="book-marginalia flex items-center justify-between text-xs text-stone-600 dark:text-stone-400">
                  <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                    名词 #{currentTerm.id}
                  </span>
                  <span>{currentTerm.source || currentTerm.chapterTitle}</span>
                </div>

                <div className="my-auto py-8 text-center space-y-5">
                  <h2 className="text-[1.45em] sm:text-[1.65em] font-bold text-slate-900 dark:text-white tracking-wide">
                    {currentTerm.term}
                  </h2>

                  {!isFlipped ? (
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      点击纸页或按 Space 键查看标准定义
                    </p>
                  ) : (
                    <div className="pt-5 border-t border-dashed border-stone-300/80 dark:border-stone-700/80 text-left max-w-2xl mx-auto">
                      <MarkdownViewer content={currentTerm.definition} maskKeywords={false} />
                    </div>
                  )}
                </div>

                {renderCardFooter(currentTerm.chapterId, currentTerm.chapterTitle)}
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Short Answers */}
      {activeTab === 'short' && currentShort && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-3 sm:px-5 sm:pt-4 shrink-0">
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
              isMemorized={shortMemorized.includes(currentShort.id)}
              onToggleMemorized={() => onToggleShortMemorized(currentShort.id)}
              actionLabel="掌握"
              isStarred={shortStarred.includes(currentShort.id)}
              onToggleStar={() => onToggleShortStarred(currentShort.id)}
              revealed={showShortAnswer}
              onToggleRevealed={() => setShowShortAnswer((p) => !p)}
              toggleLabel="答案"
              onCopy={() => {
                triggerCopy(`【简答题 #${currentShort.id}】${currentShort.question}\n\n${currentShort.sampleAnswer}`);
              }}
              isCopied={copied}
              modeBadge="简答题"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl my-auto">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] p-6 sm:p-9 flex flex-col justify-between gap-6`}>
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
                      onClick={() => setShowShortAnswer(true)}
                      className="w-full py-4 border-y border-dashed border-stone-300/80 dark:border-stone-700/80 text-center cursor-pointer hover:bg-stone-50/40 dark:hover:bg-stone-800/30 transition"
                    >
                      <span className="text-sm text-stone-600 dark:text-stone-400 font-medium">
                        展开规范参考答案与采分点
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

      {/* Tab 5: Case Analysis */}
      {activeTab === 'case' && currentCase && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-3 sm:px-5 sm:pt-4 shrink-0">
            <ClayQuestionNav
              key="case"
              currentIndex={caseIdx}
              totalFiltered={filteredCases.length}
              onPrev={() => setCaseIdx((p) => Math.max(0, p - 1))}
              onNext={() => setCaseIdx((p) => Math.min(Math.max(0, filteredCases.length - 1), p + 1))}
              onJumpToIndex={(idx) => setCaseIdx(idx)}
              allItemIds={filteredCases.map((q) => q.id)}
              completedItemIds={caseMemorized}
              starredItemIds={caseStarred}
              isMemorized={caseMemorized.includes(currentCase.id)}
              onToggleMemorized={() => onToggleCaseMemorized(currentCase.id)}
              actionLabel="掌握"
              isStarred={caseStarred.includes(currentCase.id)}
              onToggleStar={() => onToggleCaseStarred(currentCase.id)}
              revealed={showCaseAnswer}
              onToggleRevealed={() => setShowCaseAnswer((p) => !p)}
              toggleLabel="解答"
              onCopy={() => {
                const subText = currentCase.subQuestions
                  .map((sq) => `${sq.label} ${sq.prompt}\n${sq.sampleAnswer}`)
                  .join('\n\n');
                triggerCopy(`【案例分析 #${currentCase.id}】${currentCase.title}\n${currentCase.background}\n\n${subText}`);
              }}
              isCopied={copied}
              modeBadge="案例分析"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl my-auto">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] p-6 sm:p-9 flex flex-col justify-between gap-6`}>
                <div className="book-marginalia flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                      案例分析 #{currentCase.id}
                    </span>
                    <span>{getChapterTitle(currentCase.chapterId)}</span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      {currentCase.totalPoints} 分
                    </span>
                  </div>
                </div>

                <div className="space-y-5">
                  <h3 className="text-[1.2em] font-bold text-slate-900 dark:text-white leading-relaxed">
                    {currentCase.title}
                  </h3>

                  <div className="p-4 rounded-lg bg-stone-100/70 dark:bg-stone-900/50 border border-stone-300/70 dark:border-stone-700/70 text-[0.98em] leading-relaxed text-slate-800 dark:text-slate-200">
                    <MathText text={currentCase.background} />
                  </div>

                  <div className="space-y-4">
                    {currentCase.subQuestions.map((sq, sIdx) => (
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

                        {showCaseAnswer && (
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

                  {!showCaseAnswer && (
                    <button
                      type="button"
                      onClick={() => setShowCaseAnswer(true)}
                      className="w-full py-4 border-y border-dashed border-stone-300/80 dark:border-stone-700/80 text-center cursor-pointer hover:bg-stone-50/40 dark:hover:bg-stone-800/30 transition"
                    >
                      <span className="text-sm text-stone-600 dark:text-stone-400 font-medium">
                        展开分步计算过程与采分点
                      </span>
                    </button>
                  )}
                </div>

                {renderCardFooter(currentCase.chapterId)}
              </article>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Essays */}
      {activeTab === 'essay' && currentEssay && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-3 pt-3 sm:px-5 sm:pt-4 shrink-0">
            <ClayQuestionNav
              key="essay"
              currentIndex={essayIdx}
              totalFiltered={filteredEssays.length}
              onPrev={() => setEssayIdx((p) => Math.max(0, p - 1))}
              onNext={() => setEssayIdx((p) => Math.min(Math.max(0, filteredEssays.length - 1), p + 1))}
              onJumpToIndex={(idx) => setEssayIdx(idx)}
              allItemIds={filteredEssays.map((q) => q.id)}
              completedItemIds={essayMemorized}
              starredItemIds={essayStarred}
              isMemorized={essayMemorized.includes(currentEssay.id)}
              onToggleMemorized={() => onToggleEssayMemorized(currentEssay.id)}
              actionLabel="掌握"
              isStarred={essayStarred.includes(currentEssay.id)}
              onToggleStar={() => onToggleEssayStarred(currentEssay.id)}
              revealed={showEssayAnswer}
              onToggleRevealed={() => setShowEssayAnswer((p) => !p)}
              toggleLabel="提纲"
              onCopy={() => {
                triggerCopy(`【论述题 #${currentEssay.id}】${currentEssay.title}\n${currentEssay.question}\n\n${currentEssay.sampleAnswer}`);
              }}
              isCopied={copied}
              modeBadge="论述题"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center">
            <div className="book-stage w-full max-w-4xl my-auto">
              <article className={`book-page ${bookTurnClass} w-full min-h-[320px] p-6 sm:p-9 flex flex-col justify-between gap-6`}>
                <div className="book-marginalia flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-stone-800 dark:text-stone-200">
                      论述题 #{currentEssay.id}
                    </span>
                    <span>{currentEssay.chapterRange}</span>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                      {currentEssay.totalPoints} 分
                    </span>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {currentEssay.title}
                  </div>
                  <h3 className="text-[1.18em] font-bold text-slate-900 dark:text-white leading-relaxed">
                    <span className="font-mono mr-1.5">{essayIdx + 1}.</span>
                    <MathText text={currentEssay.question} />
                  </h3>

                  {!showEssayAnswer ? (
                    <button
                      type="button"
                      onClick={() => setShowEssayAnswer(true)}
                      className="w-full py-4 border-y border-dashed border-stone-300/80 dark:border-stone-700/80 text-center cursor-pointer hover:bg-stone-50/40 dark:hover:bg-stone-800/30 transition"
                    >
                      <span className="text-sm text-stone-600 dark:text-stone-400 font-medium">
                        展开参考论述框架与四维评分标准
                      </span>
                    </button>
                  ) : (
                    <div className="space-y-5">
                      <hr className="book-divider" />
                      <MarkdownViewer content={currentEssay.sampleAnswer} />
                      <hr className="book-divider" />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {(['theory', 'mechanism', 'practice', 'conclusion'] as const).map((dim, idx) => {
                          const labels = ['一、理论基础', '二、作用机制', '三、实证与联系', '四、结论与对策'];
                          const d = currentEssay.rubric[dim];
                          return (
                            <div key={dim} className="p-3 rounded-lg border border-stone-300/70 dark:border-stone-700/70 space-y-1">
                              <div className="flex items-center justify-between font-bold text-amber-700 dark:text-amber-300">
                                <span>{labels[idx]}</span>
                                <span className="font-mono">{d.score} 分</span>
                              </div>
                              <div className="text-stone-600 dark:text-stone-300 leading-relaxed">{d.desc}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {renderCardFooter(currentEssay.chapterId || 7, currentEssay.chapterRange)}
              </article>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
