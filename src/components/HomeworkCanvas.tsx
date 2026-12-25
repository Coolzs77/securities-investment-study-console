import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  BookOpenText,
  Eye,
  EyeOff,
} from 'lucide-react';
import { HomeworkQuestion, ChapterMeta } from '../data/types';
import { ClayQuestionNav } from './common/ClayQuestionNav';
import { ChapterSelect } from './common/ChapterSelect';
import { MarkdownViewer, MathText } from './common/MarkdownViewer';
import { HOMEWORK_PPT_REFS, stripTrailingPptTag } from '../data/pptRefs';
import { mapConsoleChapterToHandbookSection } from '../data/handbookSections';
import { useBookPageTurn } from '../hooks/useBookPageTurn';

type HomeworkFilter = 'all' | 'completed' | 'uncompleted' | 'starred';

interface HomeworkCanvasProps {
  questions: HomeworkQuestion[];
  currentIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onJumpToIndex: (idx: number) => void;
  completedList: number[];
  onToggleCompleted: (id: number) => void;
  starredList?: number[];
  onToggleStar?: (id: number) => void;
  activeFilter?: HomeworkFilter;
  onSelectFilter?: (f: HomeworkFilter) => void;
  totalCount?: number;
  completedCount?: number;
  starredCount?: number;
  chapters?: ChapterMeta[];
  selectedChapterId?: number | null;
  onSelectChapter?: (chId: number | null) => void;
  onOpenHandbook?: (sectionId: string) => void;
}

export const HomeworkCanvas: React.FC<HomeworkCanvasProps> = ({
  questions,
  currentIndex,
  onPrev,
  onNext,
  onJumpToIndex,
  completedList,
  onToggleCompleted,
  starredList = [],
  onToggleStar = () => {},
  activeFilter = 'all',
  onSelectFilter,
  totalCount,
  completedCount,
  starredCount,
  chapters = [],
  selectedChapterId = null,
  onSelectChapter,
  onOpenHandbook,
}) => {
  const [maskHeadings, setMaskHeadings] = useState<boolean>(false);
  const [isMasking, setIsMasking] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const safeIndex = Math.min(Math.max(0, currentIndex), Math.max(0, questions.length - 1));
  const currentQ = questions[safeIndex] || questions[0];
  const turnClass = useBookPageTurn(currentQ?.id ?? 0, safeIndex);

  const handleCopyCurrent = () => {
    if (!currentQ) return;
    const text = `【第 ${currentQ.chapterId} 章 · 第 ${currentQ.id} 题】${currentQ.question}\n\n参考答案：\n${currentQ.answer}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setMaskHeadings((prev) => !prev);
      } else if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'm' || e.key === 'M') {
        if (currentQ) {
          e.preventDefault();
          onToggleCompleted(currentQ.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onPrev, onNext, currentQ, onToggleCompleted]);

  const effectiveTotal = totalCount ?? questions.length;
  const effectiveCompleted = completedCount ?? completedList.length;
  const effectiveUncompleted = Math.max(0, effectiveTotal - effectiveCompleted);
  const effectiveStarred = starredCount ?? starredList.length;

  const filterPills = (onSelectFilter || onSelectChapter) ? (
    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      {onSelectFilter && (
        <div
          role="group"
          aria-label="作业题筛选"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              { key: 'all', label: '全部', count: effectiveTotal },
              { key: 'uncompleted', label: '未做', count: effectiveUncompleted },
              { key: 'completed', label: '已做', count: effectiveCompleted },
              { key: 'starred', label: '收藏', count: effectiveStarred },
            ] as const
          ).map((item) => {
            const isActive = activeFilter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectFilter(item.key)}
                aria-pressed={isActive}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-transparent text-stone-600 dark:text-stone-400 border-stone-300/80 dark:border-stone-700/80 hover:border-sky-400 dark:hover:border-sky-600 hover:text-sky-700 dark:hover:text-sky-300'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`tabular-nums text-[11px] ${
                    isActive ? 'text-sky-100' : 'text-stone-400 dark:text-stone-500'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {onSelectChapter && chapters.length > 0 && (
        <ChapterSelect
          chapters={chapters}
          selectedChapterId={selectedChapterId}
          onSelectChapter={onSelectChapter}
          className="ml-auto"
        />
      )}
    </div>
  ) : null;

  if (!currentQ) {
    return (
      <div className="flex-1 min-w-0 flex flex-col gap-3 p-3 sm:p-5 lg:p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
        {filterPills}
        <div className="book-stage flex-1 flex flex-col items-center justify-center">
          <div className="book-page w-full max-w-2xl p-10 text-center flex flex-col items-center text-stone-600 dark:text-stone-400">
            <BookOpen className="w-12 h-12 mb-3 text-stone-300 dark:text-stone-600" />
            <p className="text-base font-medium mb-3">当前章节暂无作业题</p>
            {onSelectFilter && (
              <button
                type="button"
                onClick={() => onSelectFilter('all')}
                className="px-4 py-1.5 rounded-md text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer"
              >
                查看全部
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const isCompleted = completedList.includes(currentQ.id);
  const isStarred = starredList.includes(currentQ.id);
  const allItemIds = questions.map((q) => q.id);

  return (
    <div className="flex-1 min-w-0 flex flex-col gap-3 p-2.5 sm:p-5 lg:p-6 overflow-y-auto max-h-[calc(100dvh-3.5rem)] sm:max-h-[calc(100vh-4rem)] select-text">
      {/* 1. FRM-Style Sticky Navigation Bar */}
      <ClayQuestionNav
        currentIndex={safeIndex}
        totalFiltered={questions.length}
        onPrev={onPrev}
        onNext={onNext}
        onJumpToIndex={onJumpToIndex}
        allItemIds={allItemIds}
        completedItemIds={completedList}
        starredItemIds={starredList}
        isMemorized={isCompleted}
        onToggleMemorized={() => onToggleCompleted(currentQ.id)}
        actionLabel="已做"
        isStarred={isStarred}
        onToggleStar={() => onToggleStar(currentQ.id)}
        revealed={!maskHeadings}
        onToggleRevealed={() => setMaskHeadings((p) => !p)}
        toggleLabel="答案"
        onCopy={handleCopyCurrent}
        isCopied={copied}
        modeBadge="案例与估值精讲"
      />

      {filterPills}

      {/* 2. Main Book Page */}
      <div className="book-stage">
        <article className={`book-page ${turnClass} p-4 sm:p-9 lg:px-11 lg:py-9`}>
          {/* Top Marginalia */}
          <div className="book-marginalia flex flex-wrap items-center justify-between gap-2.5 pb-3 text-[0.82em] text-stone-600 dark:text-stone-400">
            <span className="font-bold text-stone-800 dark:text-stone-200">
              {currentQ.chapterTitle || '证券投资学'}
            </span>
          </div>

          {/* Question Title with 1. style (Black font) + trailing PPT page ref */}
          <h2 className="py-4 text-[1.24em] font-bold leading-relaxed text-slate-900 dark:text-white">
            <span className="font-mono font-bold mr-1.5 text-slate-900 dark:text-white">{currentQ.id}.</span>
            <MathText text={stripTrailingPptTag(currentQ.question)} />
            {HOMEWORK_PPT_REFS[currentQ.id] && (
              <span className="font-mono text-[0.78em] font-semibold text-stone-600 dark:text-stone-400 ml-1">
                （{HOMEWORK_PPT_REFS[currentQ.id]}）
              </span>
            )}
          </h2>

          {/* 3. Solution Section (printed directly on page, body stays visible) */}
          <hr className="book-divider-double my-3" />
          <div className="pt-2">
            <div className="flex items-center justify-between pb-3 mb-3">
              <span className="text-xs font-bold text-stone-600 dark:text-stone-400 tracking-wider">
                参考解析
              </span>
              <button
                type="button"
                onClick={() => setIsMasking((prev) => !prev)}
                aria-label={isMasking ? '显露关键词' : '挖空遮挡'}
                aria-pressed={isMasking}
                className={`w-8 h-8 rounded-lg border transition-colors flex items-center justify-center cursor-pointer ${
                  isMasking
                    ? 'bg-rose-500 text-white border-rose-600'
                    : 'bg-transparent text-stone-600 dark:text-stone-300 border-stone-300 dark:border-stone-700 hover:text-rose-500 hover:border-rose-400'
                }`}
              >
                {isMasking ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <MarkdownViewer
              content={currentQ.answer}
              keywords={currentQ.keywords}
              maskKeywords={isMasking}
              maskHeadings={maskHeadings}
            />
          </div>

          {onOpenHandbook && (
            <div className="flex items-center justify-between gap-2 pt-4 mt-5 border-t border-dashed border-stone-300/70 dark:border-stone-700/70">
              <span className="text-xs text-stone-500 dark:text-stone-400">
                {currentQ.chapterTitle || '证券投资学'}
              </span>
              <button
                type="button"
                onClick={() => onOpenHandbook(mapConsoleChapterToHandbookSection(currentQ.chapterId))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-500/10 transition-colors cursor-pointer shrink-0"
              >
                <BookOpenText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>直达讲义</span>
              </button>
            </div>
          )}
        </article>
      </div>
    </div>
  );
};
