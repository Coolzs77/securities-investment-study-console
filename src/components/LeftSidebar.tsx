import React from 'react';
import {
  BookOpen,
  BookOpenText,
  Edit3,
  Award,
  Layers,
  TrendingUp,
  PanelLeftClose,
  PanelLeftOpen,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { ChapterMeta } from '../data/types';
import { HANDBOOK_SECTIONS } from '../data/handbookSections';
import { KLINE_GUIDE_SECTIONS, KlineGuideSectionId } from '../data/klineGuideSections';

export type AppMode = 'recitation' | 'homework' | 'practice' | 'mock-exam' | 'handbook' | 'kline-guide';

export interface LeftSidebarPracticeProgress {
  tabLabel: string;
  isObjectiveTab?: boolean;
  items: { id: number; chapterId?: number; chapterRange?: string }[];
  completedIds: number[];
  wrongIds?: number[];
}

interface LeftSidebarProps {
  currentMode: AppMode;
  onSelectMode: (mode: AppMode) => void;
  chapters: ChapterMeta[];
  selectedChapterId: number | null;
  onSelectChapter: (chapterId: number | null) => void;
  memorizedList: number[];
  recitationQuestions: { id: number; chapterId: number }[];
  homeworkCompleted: number[];
  homeworkQuestions: { id: number; chapterId: number }[];
  practiceProgress?: LeftSidebarPracticeProgress;
  className?: string;
  onCloseMobile?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onQuickFilter?: (target: 'pending' | 'done') => void;
  activeQuickFilter?: 'pending' | 'done' | null;
  handbookSectionId?: string;
  onSelectHandbookSection?: (sectionId: string) => void;
  klineSectionId?: KlineGuideSectionId;
  onSelectKlineSection?: (sectionId: KlineGuideSectionId) => void;
}

function matchesChapterItem(
  item: { chapterId?: number; chapterRange?: string },
  chId: number
): boolean {
  if (item.chapterId !== undefined) return item.chapterId === chId;
  if (item.chapterRange) {
    const numMatch = new RegExp(`第\\s*0?${chId}\\s*章|[^\\d]${chId}[^\\d]`).test(item.chapterRange);
    return numMatch || item.chapterRange.includes(`第${chId}章`);
  }
  return false;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  currentMode,
  onSelectMode,
  chapters,
  selectedChapterId,
  onSelectChapter,
  memorizedList,
  recitationQuestions,
  homeworkCompleted,
  homeworkQuestions,
  practiceProgress,
  className = '',
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
  onQuickFilter,
  activeQuickFilter = null,
  handbookSectionId = 'overview',
  onSelectHandbookSection,
  klineSectionId = 'all',
  onSelectKlineSection,
}) => {
  const modes = [
    {
      id: 'recitation' as AppMode,
      name: '全书速记',
      icon: BookOpen,
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      id: 'homework' as AppMode,
      name: '案例与估值精讲',
      icon: Edit3,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'practice' as AppMode,
      name: '题型专项',
      icon: Layers,
      color: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      id: 'mock-exam' as AppMode,
      name: '期末模考',
      icon: Award,
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      id: 'handbook' as AppMode,
      name: '全本讲义',
      icon: BookOpenText,
      color: 'text-teal-600 dark:text-teal-400',
    },
    {
      id: 'kline-guide' as AppMode,
      name: 'K线与技术图解',
      icon: TrendingUp,
      color: 'text-rose-600 dark:text-rose-400',
    },
  ];

  // Compute chapter stats for the active mode/tab
  const getChapterStats = (chId: number) => {
    if (currentMode === 'homework') {
      const qList = homeworkQuestions.filter((q) => q.chapterId === chId);
      const total = qList.length;
      const completed = qList.filter((q) => homeworkCompleted.includes(q.id)).length;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { completed, total, pct, correct: completed, wrong: 0, correctPct: pct, wrongPct: 0 };
    }
    if (currentMode === 'practice' && practiceProgress) {
      const qList = practiceProgress.items.filter((q) => matchesChapterItem(q, chId));
      const total = qList.length;
      const wrongSet = new Set(practiceProgress.wrongIds || []);
      const wrong = qList.filter((q) => wrongSet.has(q.id)).length;
      const correct = qList.filter(
        (q) => practiceProgress.completedIds.includes(q.id) && !wrongSet.has(q.id)
      ).length;
      const completed = correct + wrong;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
      const correctPct = total > 0 ? Math.round((correct / total) * 100) : 0;
      const wrongPct =
        total > 0 ? Math.min(100 - correctPct, Math.round((wrong / total) * 100)) : 0;
      return { completed, total, pct, correct, wrong, correctPct, wrongPct };
    }
    const qList = recitationQuestions.filter((q) => q.chapterId === chId);
    const total = qList.length;
    const completed = qList.filter((q) => memorizedList.includes(q.id)).length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, pct, correct: completed, wrong: 0, correctPct: pct, wrongPct: 0 };
  };

  const chapterHeaderLabel =
    currentMode === 'homework'
      ? '章节 · 案例精讲'
      : currentMode === 'practice'
      ? `章节 · ${practiceProgress?.tabLabel || '专项'}`
      : currentMode === 'mock-exam'
      ? '章节 · 速记总览'
      : '章节 · 速记';

  const getChapterIcon = (chId: number) => {
    const icons = ['💰', '🏛️', '🌐', '🏭', '📊', '💎', '📐', '📈'];
    return icons[chId - 1] || '📌';
  };

  if (isCollapsed) {
    const isHomework = currentMode === 'homework';
    const isPractice = currentMode === 'practice' && Boolean(practiceProgress);
    const totalItems = isPractice
      ? practiceProgress!.items.length
      : isHomework
      ? homeworkQuestions.length
      : recitationQuestions.length;
    const doneCount = isPractice
      ? practiceProgress!.items.filter((q) => practiceProgress!.completedIds.includes(q.id)).length
      : isHomework
      ? homeworkCompleted.length
      : memorizedList.length;
    const pendingCount = Math.max(0, totalItems - doneCount);
    const pendingLabel = isPractice
      ? `${practiceProgress!.tabLabel}${practiceProgress!.isObjectiveTab ? '未做' : '未掌握'} ${pendingCount} 题`
      : isHomework
      ? `未做 ${pendingCount} 题`
      : `未背 ${pendingCount} 题`;
    const doneLabel = isPractice
      ? `${practiceProgress!.tabLabel}${practiceProgress!.isObjectiveTab ? '已做' : '已掌握'} ${doneCount} 题`
      : isHomework
      ? `已做 ${doneCount} 题`
      : `已背 ${doneCount} 题`;

    return (
      <aside
        className={`w-11 sm:w-12 flex-shrink-0 flex flex-col items-center h-[calc(100dvh-3.5rem)] sticky top-14 border-r paper-chrome-surface backdrop-blur-md pt-2 pb-4 px-1 gap-2.5 transition-colors duration-200 ${className}`}
      >
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="展开左侧导航栏"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-stone-600 dark:text-stone-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-stone-200/60 dark:hover:bg-stone-800/70 transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </button>
        )}

        <div className="w-6 h-px bg-[var(--paper-border)]" />

        <div className="flex flex-col gap-2">
          {modes.map((mode) => {
            const Icon = mode.icon;
            const isActive = currentMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => onSelectMode(mode.id)}
                aria-label={mode.name}
                title={mode.name}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                    : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800/70'
                }`}
              >
                <Icon className={`w-4 h-4 sm:w-[18px] sm:h-[18px] ${isActive ? 'text-white' : mode.color}`} />
              </button>
            );
          })}
        </div>

        {/* Interactive Progress Filter Pills (hidden in mock-exam, handbook, and kline-guide modes) */}
        {currentMode !== 'mock-exam' && currentMode !== 'handbook' && currentMode !== 'kline-guide' && (
          <>
            <div className="w-6 h-px bg-[var(--paper-border)] my-0.5" />
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => onQuickFilter?.('pending')}
                aria-label={`筛选${pendingLabel}`}
                aria-pressed={activeQuickFilter === 'pending'}
                title={pendingLabel}
                className={`w-8 sm:w-9 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/60 ${
                  activeQuickFilter === 'pending'
                    ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
                    : 'text-rose-500 dark:text-rose-400 hover:bg-stone-200/60 dark:hover:bg-stone-800/70'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span className="text-[10px] font-mono font-bold leading-none tabular-nums">
                  {pendingCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onQuickFilter?.('done')}
                aria-label={`筛选${doneLabel}`}
                aria-pressed={activeQuickFilter === 'done'}
                title={doneLabel}
                className={`w-8 sm:w-9 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400/60 ${
                  activeQuickFilter === 'done'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/25'
                    : 'text-emerald-600 dark:text-emerald-400 hover:bg-stone-200/60 dark:hover:bg-stone-800/70'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="text-[10px] font-mono font-bold leading-none tabular-nums">
                  {doneCount}
                </span>
              </button>
            </div>
          </>
        )}
      </aside>
    );
  }

  return (
    <aside
      className={`w-76 lg:w-80 flex-shrink-0 flex flex-col h-[calc(100dvh-3.5rem)] sticky top-14 border-r paper-chrome-surface backdrop-blur-md p-4 overflow-y-auto overscroll-contain gap-5 transition-colors duration-200 ${className}`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between px-1 pb-2 border-b border-[var(--paper-border)]">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
            目录
          </span>
        </div>
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="折叠左侧导航栏"
            className="inline-flex p-1.5 rounded-lg text-stone-500 dark:text-stone-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-stone-200/60 dark:hover:bg-stone-800/70 transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 4 Core Modes */}
      <div className="flex flex-col">
        <div className="flex flex-col">
          {modes.map((mode) => {
            const Icon = mode.icon;
            const isActive = currentMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => {
                  onSelectMode(mode.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`flex items-center justify-between px-3 py-2.5 text-xs sm:text-sm font-semibold border-b border-dashed border-stone-300/70 dark:border-stone-800 border-l-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-l-amber-600 dark:border-l-amber-400 bg-amber-500/10 text-stone-900 dark:text-amber-100 font-bold'
                    : 'border-l-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-200/40 dark:hover:bg-stone-800/40'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-700 dark:text-amber-400' : mode.color}`} />
                  <span>{mode.name}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chapters Tree (Book TOC Rows) or Handbook / K-line Guide Sections */}
      {currentMode === 'kline-guide' ? (
        <div className="flex flex-col gap-2 flex-1 min-h-0">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-400">
              图解目录 · 5 大模块
            </span>
          </div>
          <div className="flex flex-col overflow-y-auto overscroll-contain pr-0.5">
            {KLINE_GUIDE_SECTIONS.map((sec) => {
              const isSelected = klineSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    onSelectKlineSection?.(sec.id);
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className={`text-left px-2.5 py-2 border-b border-dashed border-stone-300/70 dark:border-stone-800/90 border-l-2 transition-colors flex items-center gap-2 text-xs cursor-pointer ${
                    isSelected
                      ? 'border-l-rose-600 dark:border-l-rose-400 bg-rose-500/10 font-bold text-rose-900 dark:text-rose-100'
                      : 'border-l-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-200/40 dark:hover:bg-stone-800/40'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 leading-none ${
                      isSelected
                        ? 'bg-rose-600/15 text-rose-700 dark:text-rose-300'
                        : 'bg-stone-200/70 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {sec.badge}
                  </span>
                  <span className="truncate">{sec.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : currentMode === 'handbook' ? (
        <div className="flex flex-col gap-2 flex-1 min-h-0">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-400">
              讲义目录 · {HANDBOOK_SECTIONS.length} 节
            </span>
          </div>
          <div className="flex flex-col overflow-y-auto overscroll-contain pr-0.5">
            {HANDBOOK_SECTIONS.map((sec) => {
              const isSelected = handbookSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    onSelectHandbookSection?.(sec.id);
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className={`text-left px-2.5 py-2 border-b border-dashed border-stone-300/70 dark:border-stone-800/90 border-l-2 transition-colors flex items-center gap-2 text-xs cursor-pointer ${
                    isSelected
                      ? 'border-l-teal-600 dark:border-l-teal-400 bg-teal-500/10 font-bold text-teal-900 dark:text-teal-100'
                      : 'border-l-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-200/40 dark:hover:bg-stone-800/40'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 leading-none ${
                      isSelected
                        ? 'bg-teal-600/15 text-teal-700 dark:text-teal-300'
                        : 'bg-stone-200/70 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {sec.badge}
                  </span>
                  <span className="truncate">{sec.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
      <div className="flex flex-col gap-2 flex-1 min-h-0">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-400">
            {chapterHeaderLabel}
          </span>
          <button
            onClick={() => onSelectChapter(null)}
            className={`text-xs font-semibold transition-colors cursor-pointer ${
              selectedChapterId === null
                ? 'text-amber-700 dark:text-amber-400 font-bold'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            全部章节
          </button>
        </div>

        <div className="flex flex-col overflow-y-auto overscroll-contain pr-0.5">
          {chapters.map((ch) => {
            const isSelected = selectedChapterId === ch.id;
            const stats = getChapterStats(ch.id);

            const cleanTitle = ch.title.replace(/^第[一二三四五六七八九十0-9]+章\s*/, '');

            return (
              <button
                key={ch.id}
                onClick={() => {
                  onSelectChapter(isSelected ? null : ch.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`text-left px-2.5 py-2.5 border-b border-dashed border-stone-300/70 dark:border-stone-800/90 border-l-2 transition-colors flex flex-col gap-1.5 text-xs cursor-pointer ${
                  isSelected
                    ? 'border-l-amber-600 dark:border-l-amber-400 bg-amber-500/10 font-semibold text-stone-900 dark:text-amber-100'
                    : 'border-l-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-200/40 dark:hover:bg-stone-800/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-sm shrink-0">{getChapterIcon(ch.id)}</span>
                    <span className="truncate font-semibold">
                      第{ch.id}章 {cleanTitle}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-mono font-bold flex-shrink-0 tabular-nums ${
                      stats.pct === 100 && stats.wrong === 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    {stats.completed}/{stats.total}
                  </span>
                </div>

                {/* 章节完成进度条（绿=掌握/答对，红=错题） */}
                <div className="w-full h-1 rounded-full bg-stone-300/70 dark:bg-stone-800 overflow-hidden flex">
                  {stats.correctPct > 0 && (
                    <div
                      className={`h-full transition-all duration-300 ${
                        stats.correctPct === 100 || stats.wrong > 0
                          ? 'bg-emerald-500'
                          : 'bg-amber-600 dark:bg-amber-500'
                      }`}
                      style={{ width: `${stats.correctPct}%` }}
                    />
                  )}
                  {stats.wrongPct > 0 && (
                    <div
                      className="h-full bg-rose-500 transition-all duration-300"
                      style={{ width: `${stats.wrongPct}%` }}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
      )}
    </aside>
  );
};
