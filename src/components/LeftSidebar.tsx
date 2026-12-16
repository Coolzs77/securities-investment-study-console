import React from 'react';
import {
  BookOpen,
  Edit3,
  Award,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { ChapterMeta } from '../data/types';

export type AppMode = 'recitation' | 'homework' | 'practice' | 'mock-exam';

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
  className?: string;
  onCloseMobile?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onQuickFilter?: (target: 'pending' | 'done') => void;
  activeQuickFilter?: 'pending' | 'done' | null;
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
  className = '',
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
  onQuickFilter,
  activeQuickFilter = null,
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
  ];

  // Helper to compute chapter stats
  const getChapterStats = (chId: number) => {
    if (currentMode === 'homework') {
      const qList = homeworkQuestions.filter((q) => q.chapterId === chId);
      const total = qList.length;
      const completed = qList.filter((q) => homeworkCompleted.includes(q.id)).length;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { completed, total, pct };
    } else {
      const qList = recitationQuestions.filter((q) => q.chapterId === chId);
      const total = qList.length;
      const completed = qList.filter((q) => memorizedList.includes(q.id)).length;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { completed, total, pct };
    }
  };

  const getChapterIcon = (chId: number) => {
    const icons = ['💰', '🏛️', '🌐', '🏭', '📊', '💎', '📐', '📈'];
    return icons[chId - 1] || '📌';
  };

  if (isCollapsed) {
    const isHomework = currentMode === 'homework';
    const doneCount = isHomework ? homeworkCompleted.length : memorizedList.length;
    const totalItems = isHomework ? homeworkQuestions.length : recitationQuestions.length;
    const pendingCount = Math.max(0, totalItems - doneCount);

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

        <div className="w-6 h-px bg-[var(--paper-border)] my-0.5" />

        {/* Interactive Progress Filter Icon Badges */}
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => onQuickFilter?.('pending')}
            aria-label={isHomework ? `筛选未做 (${pendingCount} 题)` : `筛选未背 (${pendingCount} 题)`}
            aria-pressed={activeQuickFilter === 'pending'}
            title={isHomework ? `未做 ${pendingCount} 题` : `未背 ${pendingCount} 题`}
            className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              activeQuickFilter === 'pending'
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 ring-1 ring-rose-400/60'
                : 'text-stone-500 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800/70'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
              {pendingCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onQuickFilter?.('done')}
            aria-label={isHomework ? `筛选已做 (${doneCount} 题)` : `筛选已背 (${doneCount} 题)`}
            aria-pressed={activeQuickFilter === 'done'}
            title={isHomework ? `已做 ${doneCount} 题` : `已背 ${doneCount} 题`}
            className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              activeQuickFilter === 'done'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-500/60'
                : 'text-stone-500 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800/70'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-emerald-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
              {doneCount}
            </span>
          </button>
        </div>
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

      {/* Chapters Tree (Book TOC Rows) */}
      <div className="flex flex-col gap-2 flex-1 min-h-0">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold text-stone-600 dark:text-stone-400">章节 ({chapters.length})</span>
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
                      stats.pct === 100
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    {stats.completed}/{stats.total}
                  </span>
                </div>

                {/* 章节完成进度条 */}
                <div className="w-full h-1 rounded-full bg-stone-300/70 dark:bg-stone-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-colors duration-300 ${
                      stats.pct === 100
                        ? 'bg-emerald-500'
                        : stats.pct > 0
                        ? 'bg-amber-600 dark:bg-amber-500'
                        : 'bg-transparent'
                    }`}
                    style={{ width: `${stats.pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
