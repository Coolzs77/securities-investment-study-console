import React, { useState, useMemo } from 'react';
import {
  Check,
  PanelRightClose,
  Clock,
} from 'lucide-react';
import {
  RecitationQuestion,
  HomeworkQuestion,
  ChapterMeta,
} from '../data/types';

export interface RightSidebarProps {
  currentMode: 'recitation' | 'homework' | 'practice' | 'exam';
  // Recitation
  recitationQuestions: RecitationQuestion[];
  currentRecitationQuestionId: number;
  onSelectRecitationQuestionId: (id: number) => void;
  memorizedList: number[];
  starredList: number[];
  activeFilter?: 'all' | 'memorized' | 'unmemorized' | 'starred';
  onSelectFilter?: (filter: 'all' | 'memorized' | 'unmemorized' | 'starred') => void;
  // Homework (案例与估值精讲)
  homeworkQuestions: HomeworkQuestion[];
  currentHomeworkQuestionId: number;
  onSelectHomeworkQuestionId: (id: number) => void;
  homeworkCompletedList: number[];
  selectedHomeworkChapter: number | null;
  onSelectHomeworkChapter: (ch: number | null) => void;
  // Practice (5 official exam modes)
  choiceMemorizedList?: number[];
  choiceStarredList?: number[];
  tfMemorizedList?: number[];
  tfStarredList?: number[];
  shortMemorizedList?: number[];
  shortStarredList?: number[];
  calcMemorizedList?: number[];
  calcStarredList?: number[];
  compMemorizedList?: number[];
  compStarredList?: number[];
  practiceTab?: 'choice' | 'tf' | 'short' | 'calc' | 'comp';
  choiceCount?: number;
  tfCount?: number;
  shortCount?: number;
  calcCount?: number;
  compCount?: number;
  currentChoiceIndex?: number;
  onSelectChoiceIndex?: (idx: number) => void;
  currentTfIndex?: number;
  onSelectTfIndex?: (idx: number) => void;
  currentShortIndex?: number;
  onSelectShortIndex?: (idx: number) => void;
  currentCalcIndex?: number;
  onSelectCalcIndex?: (idx: number) => void;
  currentCompIndex?: number;
  onSelectCompIndex?: (idx: number) => void;
  // Chapter metadata & navigation
  currentChapterId?: number;
  currentSectionId?: string;
  chapters?: ChapterMeta[];
  onSelectSection?: (chapterId: number, sectionId: string) => void;
  // Collapse control
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
}

interface MatrixCell {
  key: number;
  label: number;
  isCurr: boolean;
  isDone: boolean;
  isStar: boolean;
  onClick: () => void;
}

const EXAM_SECTIONS = [
  { id: 'sec-choice', title: '一、单项选择题', meta: '20题 · 30分' },
  { id: 'sec-tf', title: '二、判断题', meta: '10题 · 15分' },
  { id: 'sec-short', title: '三、简答题', meta: '2题 · 14分' },
  { id: 'sec-calc', title: '四、计算题', meta: '2题 · 26分' },
  { id: 'sec-comp', title: '五、综合分析题', meta: '1题 · 15分' },
] as const;

export const RightSidebar: React.FC<RightSidebarProps> = ({
  currentMode,
  recitationQuestions,
  currentRecitationQuestionId,
  onSelectRecitationQuestionId,
  memorizedList,
  starredList,
  homeworkQuestions,
  currentHomeworkQuestionId,
  onSelectHomeworkQuestionId,
  homeworkCompletedList,
  selectedHomeworkChapter,
  choiceMemorizedList = [],
  choiceStarredList = [],
  tfMemorizedList = [],
  tfStarredList = [],
  shortMemorizedList = [],
  shortStarredList = [],
  calcMemorizedList = [],
  calcStarredList = [],
  compMemorizedList = [],
  compStarredList = [],
  practiceTab = 'choice',
  choiceCount = 50,
  tfCount = 40,
  shortCount = 20,
  calcCount = 12,
  compCount = 8,
  currentChoiceIndex = 0,
  onSelectChoiceIndex,
  currentTfIndex = 0,
  onSelectTfIndex,
  currentShortIndex = 0,
  onSelectShortIndex,
  currentCalcIndex = 0,
  onSelectCalcIndex,
  currentCompIndex = 0,
  onSelectCompIndex,
  currentChapterId,
  currentSectionId,
  chapters = [],
  onSelectSection,
  isCollapsed = false,
  onToggleCollapse,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState<'matrix' | 'outline'>('matrix');

  const sectionStatsMap = useMemo(() => {
    const map = new Map<string, { total: number; memorized: number }>();
    const memSet = new Set(memorizedList);
    for (const q of recitationQuestions) {
      const key = `${q.chapterId}:${q.sectionId}`;
      const entry = map.get(key) || { total: 0, memorized: 0 };
      entry.total += 1;
      if (memSet.has(q.id)) entry.memorized += 1;
      map.set(key, entry);
    }
    return map;
  }, [recitationQuestions, memorizedList]);

  const matrixData = useMemo((): {
    summaryLabel: string;
    progressText: string;
    cells: MatrixCell[];
    showStarLegend: boolean;
  } | null => {
    if (currentMode === 'exam') return null;

    if (currentMode === 'recitation') {
      const memSet = new Set(memorizedList);
      const starSet = new Set(starredList);
      return {
        summaryLabel: '全书速记',
        progressText: `已背 ${memorizedList.length}/${recitationQuestions.length}`,
        showStarLegend: true,
        cells: recitationQuestions.map((q) => ({
          key: q.id,
          label: q.id,
          isCurr: currentRecitationQuestionId === q.id,
          isDone: memSet.has(q.id),
          isStar: starSet.has(q.id),
          onClick: () => onSelectRecitationQuestionId(q.id),
        })),
      };
    }

    if (currentMode === 'homework') {
      const doneSet = new Set(homeworkCompletedList);
      const visible = selectedHomeworkChapter
        ? homeworkQuestions.filter((q) => q.chapterId === selectedHomeworkChapter)
        : homeworkQuestions;
      return {
        summaryLabel: selectedHomeworkChapter
          ? `第 ${selectedHomeworkChapter} 章案例`
          : '案例与估值',
        progressText: `已做 ${homeworkCompletedList.length}/${homeworkQuestions.length}`,
        showStarLegend: false,
        cells: visible.map((q) => ({
          key: q.id,
          label: q.id,
          isCurr: currentHomeworkQuestionId === q.id,
          isDone: doneSet.has(q.id),
          isStar: false,
          onClick: () => onSelectHomeworkQuestionId(q.id),
        })),
      };
    }

    const indexPracticeMap: Record<
      'choice' | 'tf' | 'short' | 'calc' | 'comp',
      {
        label: string;
        count: number;
        currentIdx: number;
        memorized: number[];
        starred: number[];
        onSelect?: (idx: number) => void;
      }
    > = {
      choice: {
        label: '单选题',
        count: choiceCount,
        currentIdx: currentChoiceIndex,
        memorized: choiceMemorizedList,
        starred: choiceStarredList,
        onSelect: onSelectChoiceIndex,
      },
      tf: {
        label: '判断题',
        count: tfCount,
        currentIdx: currentTfIndex,
        memorized: tfMemorizedList,
        starred: tfStarredList,
        onSelect: onSelectTfIndex,
      },
      short: {
        label: '简答题',
        count: shortCount,
        currentIdx: currentShortIndex,
        memorized: shortMemorizedList,
        starred: shortStarredList,
        onSelect: onSelectShortIndex,
      },
      calc: {
        label: '计算题',
        count: calcCount,
        currentIdx: currentCalcIndex,
        memorized: calcMemorizedList,
        starred: calcStarredList,
        onSelect: onSelectCalcIndex,
      },
      comp: {
        label: '综合分析',
        count: compCount,
        currentIdx: currentCompIndex,
        memorized: compMemorizedList,
        starred: compStarredList,
        onSelect: onSelectCompIndex,
      },
    };

    const cfg = indexPracticeMap[practiceTab];
    const memSet = new Set(cfg.memorized);
    const starSet = new Set(cfg.starred);

    return {
      summaryLabel: cfg.label,
      progressText: `已掌握 ${cfg.memorized.length}/${cfg.count}`,
      showStarLegend: true,
      cells: Array.from({ length: cfg.count }, (_, i) => {
        const num = i + 1;
        return {
          key: num,
          label: num,
          isCurr: cfg.currentIdx === i,
          isDone: memSet.has(num),
          isStar: starSet.has(num),
          onClick: () => cfg.onSelect?.(i),
        };
      }),
    };
  }, [
    currentMode,
    recitationQuestions,
    currentRecitationQuestionId,
    onSelectRecitationQuestionId,
    memorizedList,
    starredList,
    homeworkQuestions,
    currentHomeworkQuestionId,
    onSelectHomeworkQuestionId,
    homeworkCompletedList,
    selectedHomeworkChapter,
    practiceTab,
    choiceCount,
    currentChoiceIndex,
    choiceMemorizedList,
    choiceStarredList,
    onSelectChoiceIndex,
    tfCount,
    currentTfIndex,
    tfMemorizedList,
    tfStarredList,
    onSelectTfIndex,
    shortCount,
    currentShortIndex,
    shortMemorizedList,
    shortStarredList,
    onSelectShortIndex,
    calcCount,
    currentCalcIndex,
    calcMemorizedList,
    calcStarredList,
    onSelectCalcIndex,
    compCount,
    currentCompIndex,
    compMemorizedList,
    compStarredList,
    onSelectCompIndex,
  ]);

  if (isCollapsed) {
    return null;
  }

  const scrollToExamSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside
      aria-label="辅助导航栏"
      className={`w-80 shrink-0 h-[calc(100vh-4rem)] sticky top-16 paper-chrome-surface border-l flex flex-col overflow-hidden text-stone-800 dark:text-stone-200 backdrop-blur-md transition-colors duration-200 ${className}`}
    >
      {/* Top Header: 2-Tab Segmented Control (题号 / 大纲) + Collapse Button */}
      <div className="px-3 py-2.5 border-b border-[var(--paper-border)] flex items-center gap-2 shrink-0">
        <div
          role="tablist"
          aria-label="右侧栏视图"
          className="flex-1 grid grid-cols-2 p-0.5 rounded-md bg-stone-200/70 dark:bg-stone-800/80"
        >
          {(
            [
              { id: 'matrix', label: '题号' },
              { id: 'outline', label: '大纲' },
            ] as const
          ).map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#fbf8f1] dark:bg-stone-900 text-stone-900 dark:text-amber-300 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="折叠右侧栏"
            className="hidden lg:inline-flex w-8 h-8 rounded-md items-center justify-center text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Tab 1: Minimal Number Matrix / Exam Section Jump */}
      {activeTab === 'matrix' && (
        <div role="tabpanel" className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {currentMode === 'exam' ? (
            <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-stone-300/70 dark:border-stone-800">
                <span className="text-xs font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>试卷大题跳转</span>
                </span>
                <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400">
                  100分
                </span>
              </div>
              <div className="divide-y divide-stone-200/80 dark:divide-stone-800/80">
                {EXAM_SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToExamSection(sec.id)}
                    className="w-full px-2 py-2.5 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 flex items-center justify-between text-left transition-colors cursor-pointer"
                  >
                    <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                      {sec.title}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-purple-600 dark:text-purple-400">
                      {sec.meta}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            matrixData && (
              <>
                <div className="px-3.5 py-2.5 border-b border-stone-300/70 dark:border-stone-800 space-y-2 shrink-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-700 dark:text-stone-300">
                      {matrixData.summaryLabel}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-blue-600 dark:text-blue-400">
                      {matrixData.progressText}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-stone-500 dark:text-stone-400">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-xs bg-blue-600 inline-block" />
                      当前
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-xs bg-emerald-500 inline-block" />
                      已掌握
                    </span>
                    {matrixData.showStarLegend && (
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-xs bg-amber-400 inline-block" />
                        收藏
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain p-3.5">
                  <div className="grid grid-cols-6 gap-1.5">
                    {matrixData.cells.map((cell) => {
                      let btnStyle =
                        'bg-stone-100/80 dark:bg-stone-800/70 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700';

                      if (cell.isCurr) {
                        btnStyle = 'bg-blue-600 text-white font-bold shadow-xs';
                      } else if (cell.isDone) {
                        btnStyle =
                          'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold';
                      } else if (cell.isStar) {
                        btnStyle =
                          'bg-amber-400/20 text-amber-800 dark:text-amber-200 font-semibold';
                      }

                      return (
                        <button
                          key={cell.key}
                          type="button"
                          onClick={cell.onClick}
                          className={`relative h-8 rounded-md text-xs font-mono tabular-nums flex items-center justify-center transition-colors cursor-pointer ${btnStyle}`}
                        >
                          {cell.label}
                          {cell.isStar && !cell.isCurr && (
                            <span className="absolute top-0.5 right-0.5 w-1 h-1 rounded-full bg-amber-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )
          )}
        </div>
      )}

      {/* Tab 2: Book TOC / Clickable Chapter & Section Outline */}
      {activeTab === 'outline' && (
        <div role="tabpanel" className="flex-1 overflow-y-auto overscroll-contain p-3.5">
          <div className="divide-y divide-stone-200/80 dark:divide-stone-800/80">
            {chapters.map((ch) => {
              const isCurrChapter = ch.id === currentChapterId;
              const cleanChTitle = ch.title.replace(/^第[一二三四五六七八九十0-9]+章\s*/, '');

              return (
                <div key={ch.id} className="py-2.5 first:pt-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectSection?.(ch.id, ch.sections?.[0]?.id || `${ch.id}.1`)
                    }
                    className={`w-full text-left px-1.5 py-1 rounded flex items-center justify-between gap-2 text-xs font-bold transition-colors cursor-pointer ${
                      isCurrChapter
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-stone-800 dark:text-stone-200 hover:text-amber-700 dark:hover:text-amber-300'
                    }`}
                  >
                    <span className="truncate">
                      第{ch.id}章 {cleanChTitle}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-stone-400 shrink-0">
                      {ch.totalQuestions}题
                    </span>
                  </button>

                  {ch.sections && ch.sections.length > 0 && (
                    <div className="pl-2 pt-1 space-y-0.5">
                      {ch.sections.map((sec) => {
                        const isCurrSec = isCurrChapter && sec.id === currentSectionId;
                        const stats = sectionStatsMap.get(`${ch.id}:${sec.id}`);
                        const total = stats?.total ?? sec.questionCount;
                        const memorized = stats?.memorized ?? 0;

                        return (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => onSelectSection?.(ch.id, sec.id)}
                            className={`w-full px-2 py-1 rounded text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              isCurrSec
                                ? 'bg-amber-600 text-white font-medium'
                                : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-200'
                            }`}
                          >
                            <span className="truncate">{sec.title}</span>
                            <span
                              className={`text-[11px] font-mono tabular-nums shrink-0 ${
                                isCurrSec
                                  ? 'text-amber-100'
                                  : 'text-stone-400 dark:text-stone-500'
                              }`}
                            >
                              {memorized}/{total}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
};
