import React, { useState, useEffect, useMemo, useCallback, Suspense, lazy } from 'react';
import { Header } from './components/Header';
import { LeftSidebar, AppMode, LeftSidebarPracticeProgress } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { RecitationCanvas } from './components/RecitationCanvas';
import { HomeworkCanvas } from './components/HomeworkCanvas';
import { useStudyState } from './hooks/useStudyState';
import { syncService } from './services/syncService';
import {
  PaperThemeId,
  FontThemeId,
  FONT_SIZE_DEFAULT,
  FONT_SIZE_MIN,
  FONT_SIZE_MAX,
} from './data/appearance';

const MockExamCanvas = lazy(() =>
  import('./components/MockExamCanvas').then((m) => ({ default: m.MockExamCanvas }))
);
const PracticeCanvas = lazy(() =>
  import('./components/PracticeCanvas').then((m) => ({ default: m.PracticeCanvas }))
);
import type { StatusFilter } from './components/PracticeCanvas';
const SyncModal = lazy(() =>
  import('./components/SyncModal').then((m) => ({ default: m.SyncModal }))
);
const HandbookCanvas = lazy(() =>
  import('./components/HandbookCanvas').then((m) => ({ default: m.HandbookCanvas }))
);
const KlineGuideCanvas = lazy(() =>
  import('./components/KlineGuideCanvas').then((m) => ({ default: m.KlineGuideCanvas }))
);
import type { KlineGuideSectionId } from './data/klineGuideSections';

import { chaptersMeta } from './data/chapters';
import { recitationQuestions } from './data/recitation';
import { homeworkQuestions } from './data/homework';
import {
  singleChoiceQuestions,
  trueFalseQuestions,
  shortAnswerQuestions,
  calculationQuestions,
  comprehensiveQuestions,
} from './data/examData';

const VALID_TABS = new Set(['choice', 'tf', 'short', 'calc', 'comp']);

export function App() {
  const {
    state,
    toggleMemorized,
    toggleStarred,
    toggleHomeworkCompleted,
    toggleChoiceMemorized,
    toggleChoiceStarred,
    toggleTfMemorized,
    toggleTfStarred,
    toggleShortMemorized,
    toggleShortStarred,
    toggleCalcMemorized,
    toggleCalcStarred,
    toggleCompMemorized,
    toggleCompStarred,
    setChoiceAnswer,
    clearChoiceAnswer,
    clearAllChoiceAnswers,
    setTfAnswer,
    clearTfAnswer,
    clearAllTfAnswers,
    markPracticeAttempted,
    addExamRecord,
    importState,
  } = useStudyState();

  const initialNavState = useMemo(() => {
    try {
      const raw = localStorage.getItem('sec_inv_nav_state');
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore storage errors
    }
    return {};
  }, []);

  const [currentMode, setCurrentMode] = useState<AppMode>(initialNavState.currentMode || 'recitation');
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(
    initialNavState.selectedChapterId ?? null
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'memorized' | 'unmemorized' | 'starred'>('all');
  const [homeworkFilter, setHomeworkFilter] = useState<'all' | 'completed' | 'uncompleted' | 'starred'>('all');
  const [practiceFilter, setPracticeFilter] = useState<StatusFilter>('all');
  const [practiceTab, setPracticeTab] = useState<'choice' | 'tf' | 'short' | 'calc' | 'comp'>(
    VALID_TABS.has(initialNavState.practiceTab) ? initialNavState.practiceTab : 'choice'
  );
  const [practiceImmersive, setPracticeImmersive] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sec_inv_practice_immersive') === 'true';
    } catch {
      return false;
    }
  });
  const togglePracticeImmersive = useCallback(() => {
    setPracticeImmersive((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sec_inv_practice_immersive', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);
  const [handbookAnchor, setHandbookAnchor] = useState<string>(initialNavState.handbookAnchor || 'overview');
  const [klineSection, setKlineSection] = useState<KlineGuideSectionId>(
    initialNavState.klineSection || 'all'
  );
  const [handbookImmersive, setHandbookImmersive] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sec_inv_handbook_immersive') === 'true';
    } catch {
      return false;
    }
  });
  const toggleHandbookImmersive = useCallback(() => {
    setHandbookImmersive((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sec_inv_handbook_immersive', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);
  const handleOpenHandbook = useCallback((sectionId: string) => {
    setHandbookAnchor(sectionId || 'overview');
    setCurrentMode('handbook');
  }, []);
  const isImmersiveActive =
    (currentMode === 'practice' && practiceImmersive) ||
    (currentMode === 'handbook' && handbookImmersive);

  const [recitationIndex, setRecitationIndex] = useState<number>(initialNavState.recitationIndex || 0);
  const [homeworkIndex, setHomeworkIndex] = useState<number>(initialNavState.homeworkIndex || 0);
  const [practiceChoiceIndex, setPracticeChoiceIndex] = useState<number>(initialNavState.practiceChoiceIndex || 0);
  const [practiceTfIndex, setPracticeTfIndex] = useState<number>(initialNavState.practiceTfIndex || 0);
  const [practiceShortIndex, setPracticeShortIndex] = useState<number>(initialNavState.practiceShortIndex || 0);
  const [practiceCalcIndex, setPracticeCalcIndex] = useState<number>(initialNavState.practiceCalcIndex || 0);
  const [practiceCompIndex, setPracticeCompIndex] = useState<number>(initialNavState.practiceCompIndex || 0);

  useEffect(() => {
    try {
      localStorage.setItem(
        'sec_inv_nav_state',
        JSON.stringify({
          currentMode,
          selectedChapterId,
          practiceTab,
          recitationIndex,
          homeworkIndex,
          practiceChoiceIndex,
          practiceTfIndex,
          practiceShortIndex,
          practiceCalcIndex,
          practiceCompIndex,
          handbookAnchor,
          klineSection,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [
    currentMode,
    selectedChapterId,
    practiceTab,
    recitationIndex,
    homeworkIndex,
    practiceChoiceIndex,
    practiceTfIndex,
    practiceShortIndex,
    practiceCalcIndex,
    practiceCompIndex,
    handbookAnchor,
    klineSection,
  ]);

  const [syncModalOpen, setSyncModalOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const [mobileRightDrawerOpen, setMobileRightDrawerOpen] = useState<boolean>(false);
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sec_inv_left_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sec_inv_right_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [paperTheme, setPaperTheme] = useState<PaperThemeId>(() => {
    try {
      return (localStorage.getItem('sec_inv_paper_theme') as PaperThemeId) || 'ivory';
    } catch {
      return 'ivory';
    }
  });
  const [fontTheme, setFontTheme] = useState<FontThemeId>(() => {
    try {
      return (localStorage.getItem('sec_inv_font_theme') as FontThemeId) || 'system';
    } catch {
      return 'system';
    }
  });
  const [fontSize, setFontSize] = useState<number>(() => {
    try {
      const raw = Number(localStorage.getItem('sec_inv_font_size'));
      if (Number.isFinite(raw) && raw >= FONT_SIZE_MIN && raw <= FONT_SIZE_MAX) return raw;
    } catch {
      // Ignore storage errors
    }
    return FONT_SIZE_DEFAULT;
  });

  const handleChangePaperTheme = useCallback((next: PaperThemeId) => {
    setPaperTheme(next);
    try {
      localStorage.setItem('sec_inv_paper_theme', next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleChangeFontTheme = useCallback((next: FontThemeId) => {
    setFontTheme(next);
    try {
      localStorage.setItem('sec_inv_font_theme', next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleChangeFontSize = useCallback((next: number) => {
    const clamped = Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, Math.round(next)));
    setFontSize(clamped);
    try {
      localStorage.setItem('sec_inv_font_size', String(clamped));
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!mobileRightDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileRightDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileRightDrawerOpen]);

  const toggleLeftSidebarCollapsed = useCallback(() => {
    setLeftSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sec_inv_left_sidebar_collapsed', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const toggleRightSidebarCollapsed = useCallback(() => {
    setRightSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sec_inv_right_sidebar_collapsed', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const filteredRecitationQuestions = useMemo(() => {
    return recitationQuestions.filter((q) => {
      if (selectedChapterId && q.chapterId !== selectedChapterId) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        if (!q.title.toLowerCase().includes(query) && !q.content.toLowerCase().includes(query)) return false;
      }
      if (activeFilter === 'memorized' && !state.memorized.includes(q.id)) return false;
      if (activeFilter === 'unmemorized' && state.memorized.includes(q.id)) return false;
      if (activeFilter === 'starred' && !state.starred.includes(q.id)) return false;
      return true;
    });
  }, [selectedChapterId, searchQuery, activeFilter, state.memorized, state.starred]);

  const filteredHomeworkQuestions = useMemo(() => {
    return homeworkQuestions.filter((q) => {
      if (selectedChapterId && q.chapterId !== selectedChapterId) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        if (!q.question.toLowerCase().includes(query) && !q.answer.toLowerCase().includes(query)) return false;
      }
      if (homeworkFilter === 'completed' && !state.homeworkCompleted.includes(q.id)) return false;
      if (homeworkFilter === 'uncompleted' && state.homeworkCompleted.includes(q.id)) return false;
      if (homeworkFilter === 'starred' && !state.starred.includes(q.id)) return false;
      return true;
    });
  }, [selectedChapterId, searchQuery, homeworkFilter, state.homeworkCompleted, state.starred]);

  const chapterRecitationBase = useMemo(
    () => recitationQuestions.filter((q) => !selectedChapterId || q.chapterId === selectedChapterId),
    [selectedChapterId]
  );
  const recitationTotalCount = chapterRecitationBase.length;
  const recitationMemorizedCount = useMemo(
    () => chapterRecitationBase.filter((q) => state.memorized.includes(q.id)).length,
    [chapterRecitationBase, state.memorized]
  );
  const recitationStarredCount = useMemo(
    () => chapterRecitationBase.filter((q) => state.starred.includes(q.id)).length,
    [chapterRecitationBase, state.starred]
  );

  const chapterHomeworkBase = useMemo(
    () => homeworkQuestions.filter((q) => !selectedChapterId || q.chapterId === selectedChapterId),
    [selectedChapterId]
  );
  const homeworkTotalCount = chapterHomeworkBase.length;
  const homeworkCompletedCount = useMemo(
    () => chapterHomeworkBase.filter((q) => state.homeworkCompleted.includes(q.id)).length,
    [chapterHomeworkBase, state.homeworkCompleted]
  );
  const homeworkStarredCount = useMemo(
    () => chapterHomeworkBase.filter((q) => state.starred.includes(q.id)).length,
    [chapterHomeworkBase, state.starred]
  );

  const handleSelectRecitationFilter = useCallback((f: 'all' | 'memorized' | 'unmemorized' | 'starred') => {
    setActiveFilter(f);
    setRecitationIndex(0);
  }, []);

  const handleSelectHomeworkFilter = useCallback((f: 'all' | 'completed' | 'uncompleted' | 'starred') => {
    setHomeworkFilter(f);
    setHomeworkIndex(0);
  }, []);

  const handleSelectChapter = useCallback((chId: number | null) => {
    setSelectedChapterId(chId);
    setRecitationIndex(0);
    setHomeworkIndex(0);
  }, []);

  const handleJumpToRecitationId = useCallback(
    (qId: number) => {
      const filteredIdx = filteredRecitationQuestions.findIndex((q) => q.id === qId);
      if (filteredIdx !== -1) {
        setRecitationIndex(filteredIdx);
        return;
      }
      const idx = recitationQuestions.findIndex((q) => q.id === qId);
      if (idx !== -1) {
        const targetQ = recitationQuestions[idx];
        if (selectedChapterId && targetQ.chapterId !== selectedChapterId) setSelectedChapterId(null);
        if (activeFilter !== 'all') setActiveFilter('all');
        if (searchQuery.trim()) setSearchQuery('');
        setRecitationIndex(idx);
      }
    },
    [filteredRecitationQuestions, selectedChapterId, activeFilter, searchQuery]
  );

  const handleJumpToHomeworkId = useCallback(
    (qId: number) => {
      const filteredIdx = filteredHomeworkQuestions.findIndex((q) => q.id === qId);
      if (filteredIdx !== -1) {
        setHomeworkIndex(filteredIdx);
        return;
      }
      const idx = homeworkQuestions.findIndex((q) => q.id === qId);
      if (idx !== -1) {
        const targetQ = homeworkQuestions[idx];
        if (selectedChapterId && targetQ.chapterId !== selectedChapterId) setSelectedChapterId(null);
        if (homeworkFilter !== 'all') setHomeworkFilter('all');
        if (searchQuery.trim()) setSearchQuery('');
        setHomeworkIndex(idx);
      }
    },
    [filteredHomeworkQuestions, selectedChapterId, homeworkFilter, searchQuery]
  );

  const handleJumpToSection = useCallback((chapterId: number, sectionId: string) => {
    setCurrentMode('recitation');
    setSelectedChapterId(chapterId);
    setActiveFilter('all');
    setSearchQuery('');
    const chapterQuestions = recitationQuestions.filter((q) => q.chapterId === chapterId);
    const secIdx = chapterQuestions.findIndex((q) => q.sectionId === sectionId);
    setRecitationIndex(secIdx !== -1 ? secIdx : 0);
  }, []);

  const safeRecitationIndex = Math.min(Math.max(0, recitationIndex), Math.max(0, filteredRecitationQuestions.length - 1));
  const safeHomeworkIndex = Math.min(Math.max(0, homeworkIndex), Math.max(0, filteredHomeworkQuestions.length - 1));
  const currentRecitationQ = filteredRecitationQuestions[safeRecitationIndex];
  const currentHomeworkQ = filteredHomeworkQuestions[safeHomeworkIndex];

  useEffect(() => {
    syncService.checkUrlParamsOnStartup(importState);
  }, [importState]);

  const practiceProgress = useMemo<LeftSidebarPracticeProgress>(() => {
    switch (practiceTab) {
      case 'choice': {
        const answeredIds = Object.keys(state.practiceChoiceAnswers || {}).map(Number);
        const completedIds = Array.from(new Set([...(state.choiceMemorized || []), ...answeredIds]));
        const wrongIds = singleChoiceQuestions
          .filter((q) => {
            const ans = state.practiceChoiceAnswers?.[q.id];
            return Boolean(ans && ans !== q.correctKey);
          })
          .map((q) => q.id);
        return {
          tabLabel: '单选题',
          isObjectiveTab: true,
          items: singleChoiceQuestions,
          completedIds,
          wrongIds,
        };
      }
      case 'tf': {
        const answeredIds = Object.keys(state.practiceTfAnswers || {}).map(Number);
        const completedIds = Array.from(new Set([...(state.tfMemorized || []), ...answeredIds]));
        const wrongIds = trueFalseQuestions
          .filter((q) => {
            const ans = state.practiceTfAnswers?.[q.id];
            return ans !== undefined && ans !== q.isCorrect;
          })
          .map((q) => q.id);
        return {
          tabLabel: '判断题',
          isObjectiveTab: true,
          items: trueFalseQuestions,
          completedIds,
          wrongIds,
        };
      }
      case 'short':
        return {
          tabLabel: '简答题',
          items: shortAnswerQuestions,
          completedIds: state.shortMemorized || [],
          wrongIds: [],
        };
      case 'calc':
        return {
          tabLabel: '计算题',
          items: calculationQuestions,
          completedIds: state.calcMemorized || [],
          wrongIds: [],
        };
      case 'comp':
      default:
        return {
          tabLabel: '综合分析题',
          items: comprehensiveQuestions,
          completedIds: state.compMemorized || [],
          wrongIds: [],
        };
    }
  }, [
    practiceTab,
    state.practiceChoiceAnswers,
    state.choiceMemorized,
    state.practiceTfAnswers,
    state.tfMemorized,
    state.shortMemorized,
    state.calcMemorized,
    state.compMemorized,
  ]);

  const rightSidebarProps = {
    currentMode: (currentMode === 'mock-exam' ? 'exam' : currentMode) as 'recitation' | 'homework' | 'practice' | 'exam',
    recitationQuestions,
    currentRecitationQuestionId: currentRecitationQ?.id || 1,
    onSelectRecitationQuestionId: handleJumpToRecitationId,
    memorizedList: state.memorized,
    starredList: state.starred,
    activeFilter,
    onSelectFilter: setActiveFilter,
    homeworkQuestions,
    currentHomeworkQuestionId: currentHomeworkQ?.id || 1,
    onSelectHomeworkQuestionId: handleJumpToHomeworkId,
    homeworkCompletedList: state.homeworkCompleted,
    selectedHomeworkChapter: selectedChapterId,
    onSelectHomeworkChapter: handleSelectChapter,
    choiceMemorizedList: state.choiceMemorized || [],
    choiceStarredList: state.choiceStarred || [],
    tfMemorizedList: state.tfMemorized || [],
    tfStarredList: state.tfStarred || [],
    shortMemorizedList: state.shortMemorized || [],
    shortStarredList: state.shortStarred || [],
    calcMemorizedList: state.calcMemorized || [],
    calcStarredList: state.calcStarred || [],
    compMemorizedList: state.compMemorized || [],
    compStarredList: state.compStarred || [],
    practiceTab,
    choiceCount: singleChoiceQuestions.length,
    tfCount: trueFalseQuestions.length,
    shortCount: shortAnswerQuestions.length,
    calcCount: calculationQuestions.length,
    compCount: comprehensiveQuestions.length,
    currentChoiceIndex: practiceChoiceIndex,
    onSelectChoiceIndex: setPracticeChoiceIndex,
    currentTfIndex: practiceTfIndex,
    onSelectTfIndex: setPracticeTfIndex,
    currentShortIndex: practiceShortIndex,
    onSelectShortIndex: setPracticeShortIndex,
    currentCalcIndex: practiceCalcIndex,
    onSelectCalcIndex: setPracticeCalcIndex,
    currentCompIndex: practiceCompIndex,
    onSelectCompIndex: setPracticeCompIndex,
    currentChapterId:
      currentMode === 'homework' ? currentHomeworkQ?.chapterId || 6 : currentRecitationQ?.chapterId || 1,
    currentSectionId: currentRecitationQ?.sectionId,
    onSelectSection: handleJumpToSection,
    isCollapsed: rightSidebarCollapsed,
    onToggleCollapse: toggleRightSidebarCollapsed,
    chapters: chaptersMeta,
  };

  return (
    <div
      data-paper={paperTheme}
      data-font={fontTheme}
      className="paper-canvas min-h-screen w-full overflow-x-hidden text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-xl focus:text-xs focus:font-bold focus:shadow-lg"
      >
        跳至主内容
      </a>
      {!isImmersiveActive && (
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenSync={() => setSyncModalOpen(true)}
          onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
          onToggleMobileRightDrawer={() => setMobileRightDrawerOpen((prev) => !prev)}
          isLeftCollapsed={leftSidebarCollapsed}
          onToggleLeftCollapsed={toggleLeftSidebarCollapsed}
          isRightCollapsed={rightSidebarCollapsed}
          onToggleRightCollapsed={toggleRightSidebarCollapsed}
          paperTheme={paperTheme}
          onChangePaperTheme={handleChangePaperTheme}
          fontTheme={fontTheme}
          onChangeFontTheme={handleChangeFontTheme}
          fontSize={fontSize}
          onChangeFontSize={handleChangeFontSize}
          activeMode={currentMode}
        />
      )}

      <div className="flex-1 w-full flex items-start overflow-hidden">
        {!isImmersiveActive && (
          <LeftSidebar
            currentMode={currentMode}
            onSelectMode={setCurrentMode}
            chapters={chaptersMeta || []}
            selectedChapterId={selectedChapterId}
            onSelectChapter={handleSelectChapter}
            memorizedList={state.memorized}
            recitationQuestions={recitationQuestions || []}
            homeworkCompleted={state.homeworkCompleted}
            homeworkQuestions={homeworkQuestions || []}
            practiceProgress={practiceProgress}
            handbookSectionId={handbookAnchor}
            onSelectHandbookSection={handleOpenHandbook}
            klineSectionId={klineSection}
            onSelectKlineSection={(sec) => {
              setCurrentMode('kline-guide');
              setKlineSection(sec);
            }}
            className={mobileMenuOpen ? 'fixed inset-y-0 left-0 z-[45] flex shadow-2xl' : 'flex'}
            onCloseMobile={() => setMobileMenuOpen(false)}
            isCollapsed={mobileMenuOpen ? false : isMobileViewport || leftSidebarCollapsed}
            onToggleCollapse={() => {
              if (isMobileViewport) setMobileMenuOpen((prev) => !prev);
              else toggleLeftSidebarCollapsed();
            }}
            activeQuickFilter={
              currentMode === 'homework'
                ? homeworkFilter === 'uncompleted'
                  ? 'pending'
                  : homeworkFilter === 'completed'
                  ? 'done'
                  : null
                : currentMode === 'practice'
                ? practiceFilter === 'unmemorized'
                  ? 'pending'
                  : practiceFilter === 'memorized'
                  ? 'done'
                  : null
                : currentMode === 'recitation'
                ? activeFilter === 'unmemorized'
                  ? 'pending'
                  : activeFilter === 'memorized'
                  ? 'done'
                  : null
                : null
            }
            onQuickFilter={(target) => {
              if (currentMode === 'homework') {
                const next = target === 'pending' ? 'uncompleted' : 'completed';
                setHomeworkFilter((prev) => (prev === next ? 'all' : next));
                setHomeworkIndex(0);
              } else if (currentMode === 'practice') {
                const next: StatusFilter = target === 'pending' ? 'unmemorized' : 'memorized';
                setPracticeFilter((prev) => (prev === next ? 'all' : next));
              } else {
                setCurrentMode('recitation');
                const next = target === 'pending' ? 'unmemorized' : 'memorized';
                setActiveFilter((prev) => (prev === next ? 'all' : next));
                setRecitationIndex(0);
              }
            }}
          />
        )}

        {!isImmersiveActive && mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-slate-900/40 z-[42] md:hidden backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        <main
          id="main-content"
          data-paper={paperTheme}
          data-font={fontTheme}
          style={
            {
              '--reader-font-size': `${fontSize}px`,
              '--reader-font-scale': String(fontSize / 16),
            } as React.CSSProperties
          }
          className={`bg-transparent flex-1 w-full min-w-0 overflow-hidden flex flex-col ${
            isImmersiveActive
              ? 'h-[100dvh]'
              : currentMode === 'handbook' || currentMode === 'kline-guide'
              ? 'h-[calc(100dvh-3.5rem)]'
              : 'min-h-[calc(100dvh-3.5rem)] sm:h-[calc(100vh-4rem)]'
          }`}
        >
          {currentMode === 'recitation' && (
            <RecitationCanvas
              questions={filteredRecitationQuestions}
              currentIndex={safeRecitationIndex}
              onPrev={() => setRecitationIndex(Math.max(0, safeRecitationIndex - 1))}
              onNext={() =>
                setRecitationIndex(Math.min(Math.max(0, filteredRecitationQuestions.length - 1), safeRecitationIndex + 1))
              }
              onJumpToIndex={setRecitationIndex}
              memorizedList={state.memorized}
              starredList={state.starred}
              onToggleMemorized={toggleMemorized}
              onToggleStar={toggleStarred}
              activeFilter={activeFilter}
              onSelectFilter={handleSelectRecitationFilter}
              totalCount={recitationTotalCount}
              memorizedCount={recitationMemorizedCount}
              starredCount={recitationStarredCount}
              chapters={chaptersMeta}
              selectedChapterId={selectedChapterId}
              onSelectChapter={handleSelectChapter}
              onOpenHandbook={handleOpenHandbook}
            />
          )}

          {currentMode === 'homework' && (
            <HomeworkCanvas
              questions={filteredHomeworkQuestions}
              currentIndex={safeHomeworkIndex}
              onPrev={() => setHomeworkIndex(Math.max(0, safeHomeworkIndex - 1))}
              onNext={() =>
                setHomeworkIndex(Math.min(Math.max(0, filteredHomeworkQuestions.length - 1), safeHomeworkIndex + 1))
              }
              onJumpToIndex={setHomeworkIndex}
              completedList={state.homeworkCompleted}
              onToggleCompleted={toggleHomeworkCompleted}
              starredList={state.starred}
              onToggleStar={toggleStarred}
              activeFilter={homeworkFilter}
              onSelectFilter={handleSelectHomeworkFilter}
              totalCount={homeworkTotalCount}
              completedCount={homeworkCompletedCount}
              starredCount={homeworkStarredCount}
              chapters={chaptersMeta}
              selectedChapterId={selectedChapterId}
              onSelectChapter={handleSelectChapter}
              onOpenHandbook={handleOpenHandbook}
            />
          )}

          {currentMode === 'practice' && (
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                  加载中…
                </div>
              }
            >
              <PracticeCanvas
                singleChoices={singleChoiceQuestions}
                currentChoiceIndex={practiceChoiceIndex}
                onJumpToChoiceIndex={setPracticeChoiceIndex}
                trueFalseList={trueFalseQuestions}
                currentTfIndex={practiceTfIndex}
                onJumpToTfIndex={setPracticeTfIndex}
                shortAnswers={shortAnswerQuestions}
                currentShortIndex={practiceShortIndex}
                onJumpToShortIndex={setPracticeShortIndex}
                calculations={calculationQuestions}
                currentCalcIndex={practiceCalcIndex}
                onJumpToCalcIndex={setPracticeCalcIndex}
                comprehensiveList={comprehensiveQuestions}
                currentCompIndex={practiceCompIndex}
                onJumpToCompIndex={setPracticeCompIndex}
                choiceMemorized={state.choiceMemorized || []}
                onToggleChoiceMemorized={toggleChoiceMemorized}
                choiceStarred={state.choiceStarred || []}
                onToggleChoiceStarred={toggleChoiceStarred}
                tfMemorized={state.tfMemorized || []}
                onToggleTfMemorized={toggleTfMemorized}
                tfStarred={state.tfStarred || []}
                onToggleTfStarred={toggleTfStarred}
                shortMemorized={state.shortMemorized || []}
                onToggleShortMemorized={toggleShortMemorized}
                shortStarred={state.shortStarred || []}
                onToggleShortStarred={toggleShortStarred}
                calcMemorized={state.calcMemorized || []}
                onToggleCalcMemorized={toggleCalcMemorized}
                calcStarred={state.calcStarred || []}
                onToggleCalcStarred={toggleCalcStarred}
                compMemorized={state.compMemorized || []}
                onToggleCompMemorized={toggleCompMemorized}
                compStarred={state.compStarred || []}
                onToggleCompStarred={toggleCompStarred}
                chapters={chaptersMeta}
                selectedChapterId={selectedChapterId}
                onSelectChapter={handleSelectChapter}
                statusFilter={practiceFilter}
                onStatusFilterChange={setPracticeFilter}
                practiceChoiceAnswers={state.practiceChoiceAnswers || {}}
                practiceChoiceWrongCounts={state.practiceChoiceWrongCounts || {}}
                onSetChoiceAnswer={setChoiceAnswer}
                onClearChoiceAnswer={clearChoiceAnswer}
                onClearAllChoiceAnswers={clearAllChoiceAnswers}
                practiceTfAnswers={state.practiceTfAnswers || {}}
                practiceTfWrongCounts={state.practiceTfWrongCounts || {}}
                onSetTfAnswer={setTfAnswer}
                onClearTfAnswer={clearTfAnswer}
                onClearAllTfAnswers={clearAllTfAnswers}
                practiceAttempted={state.practiceAttempted}
                onMarkPracticeAttempted={markPracticeAttempted}
                isImmersive={practiceImmersive}
                onToggleImmersive={togglePracticeImmersive}
                activePracticeTab={practiceTab}
                onPracticeTabChange={setPracticeTab}
                searchQuery={searchQuery}
                onOpenHandbook={handleOpenHandbook}
              />
            </Suspense>
          )}

          {currentMode === 'handbook' && (
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                  正在加载讲义模块…
                </div>
              }
            >
              <HandbookCanvas
                anchor={handbookAnchor}
                onAnchorChange={setHandbookAnchor}
                paperTheme={paperTheme}
                fontTheme={fontTheme}
                isImmersive={handbookImmersive}
                onToggleImmersive={toggleHandbookImmersive}
              />
            </Suspense>
          )}

          {currentMode === 'kline-guide' && (
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                  正在加载 K 线与技术分析图解…
                </div>
              }
            >
              <KlineGuideCanvas
                activeSection={klineSection}
                onSelectSection={setKlineSection}
                searchQuery={searchQuery}
              />
            </Suspense>
          )}

          {currentMode === 'mock-exam' && (
            <Suspense
              fallback={
                <div className="flex-1 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                  加载中…
                </div>
              }
            >
              <MockExamCanvas
                singleChoicesBank={singleChoiceQuestions}
                trueFalseBank={trueFalseQuestions}
                shortAnswersBank={shortAnswerQuestions}
                calculationsBank={calculationQuestions}
                comprehensiveBank={comprehensiveQuestions}
                onFinishExam={addExamRecord}
              />
            </Suspense>
          )}
        </main>

        {!isImmersiveActive && currentMode !== 'handbook' && currentMode !== 'kline-guide' && (
          <RightSidebar {...rightSidebarProps} className="hidden lg:flex" />
        )}

        {mobileRightDrawerOpen && currentMode !== 'handbook' && currentMode !== 'kline-guide' && (
          <div className="fixed inset-0 z-[45] lg:hidden flex justify-end">
            <div
              className="fixed inset-0 z-[42] bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setMobileRightDrawerOpen(false)}
              aria-hidden="true"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="题号矩阵与大纲"
              className="relative z-[45] h-full max-w-full bg-white dark:bg-slate-900 shadow-2xl overscroll-contain flex"
            >
              <RightSidebar
                {...rightSidebarProps}
                isCollapsed={false}
                onToggleCollapse={() => setMobileRightDrawerOpen(false)}
                className="flex h-full"
              />
            </div>
          </div>
        )}
      </div>

      <Suspense
        fallback={
          syncModalOpen ? (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm text-sm text-white">
              加载中…
            </div>
          ) : null
        }
      >
        <SyncModal
          isOpen={syncModalOpen}
          onClose={() => setSyncModalOpen(false)}
          state={state}
          onImportState={importState}
        />
      </Suspense>
    </div>
  );
}

export default App;
