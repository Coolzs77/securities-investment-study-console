import React, { useState, useEffect } from 'react';
import {
  Zap,
  BookOpen,
  BookOpenText,
} from 'lucide-react';
import { RecitationQuestion, ChapterMeta } from '../data/types';
import { ClayQuestionNav } from './common/ClayQuestionNav';
import { ChapterSelect } from './common/ChapterSelect';
import { MarkdownViewer } from './common/MarkdownViewer';
import { RECITATION_PPT_REFS, stripTrailingPptTag } from '../data/pptRefs';
import { mapConsoleChapterToHandbookSection } from '../data/handbookSections';
import { useBookPageTurn } from '../hooks/useBookPageTurn';

type RecitationFilter = 'all' | 'memorized' | 'unmemorized' | 'starred';

interface RecitationCanvasProps {
  questions: RecitationQuestion[];
  currentIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onJumpToIndex: (idx: number) => void;
  memorizedList: number[];
  starredList: number[];
  onToggleMemorized: (id: number) => void;
  onToggleStar: (id: number) => void;
  activeFilter?: RecitationFilter;
  onSelectFilter?: (f: RecitationFilter) => void;
  totalCount?: number;
  memorizedCount?: number;
  starredCount?: number;
  chapters?: ChapterMeta[];
  selectedChapterId?: number | null;
  onSelectChapter?: (chId: number | null) => void;
  onOpenHandbook?: (sectionId: string) => void;
}

export const RecitationCanvas: React.FC<RecitationCanvasProps> = ({
  questions,
  currentIndex,
  onPrev,
  onNext,
  onJumpToIndex,
  memorizedList,
  starredList,
  onToggleMemorized,
  onToggleStar,
  activeFilter = 'all',
  onSelectFilter,
  totalCount,
  memorizedCount,
  starredCount,
  chapters = [],
  selectedChapterId = null,
  onSelectChapter,
  onOpenHandbook,
}) => {
  const [isMasking, setIsMasking] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  // Safe bounded current question
  const safeIndex = Math.min(Math.max(0, currentIndex), Math.max(0, questions.length - 1));
  const currentQ = questions[safeIndex] || questions[0];
  const turnClass = useBookPageTurn(currentQ?.id ?? 0, safeIndex);

  const handleCopyCurrent = () => {
    if (!currentQ) return;
    const text = `【第 ${currentQ.id} 题】${currentQ.title} (${currentQ.points}点)\n\n${currentQ.content}`;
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
        setIsMasking((prev) => !prev);
      } else if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'm' || e.key === 'M') {
        if (currentQ) {
          e.preventDefault();
          onToggleMemorized(currentQ.id);
        }
      } else if (e.key === 's' || e.key === 'S') {
        if (currentQ) {
          e.preventDefault();
          onToggleStar(currentQ.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onPrev, onNext, currentQ, onToggleMemorized, onToggleStar]);

  const effectiveTotal = totalCount ?? questions.length;
  const effectiveMemorized = memorizedCount ?? memorizedList.length;
  const effectiveUnmemorized = Math.max(0, effectiveTotal - effectiveMemorized);
  const effectiveStarred = starredCount ?? starredList.length;

  const filterPills = (onSelectFilter || onSelectChapter) ? (
    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      {onSelectFilter && (
        <div
          role="group"
          aria-label="背诵题筛选"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              { key: 'all', label: '全部', count: effectiveTotal },
              { key: 'unmemorized', label: '未背', count: effectiveUnmemorized },
              { key: 'memorized', label: '已背', count: effectiveMemorized },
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
            <p className="text-base font-medium mb-3">未找到符合条件的背诵题</p>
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

  const isMemorized = memorizedList.includes(currentQ.id);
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
        completedItemIds={memorizedList}
        starredItemIds={starredList}
        isMemorized={isMemorized}
        onToggleMemorized={() => onToggleMemorized(currentQ.id)}
        actionLabel="背会"
        isStarred={isStarred}
        onToggleStar={() => onToggleStar(currentQ.id)}
        revealed={isMasking}
        onToggleRevealed={() => setIsMasking((p) => !p)}
        toggleLabel="遮挡"
        onCopy={handleCopyCurrent}
        isCopied={copied}
        modeBadge="全书速记"
      />

      {filterPills}

      {/* 2. Main Book Page */}
      <div className="book-stage">
        <article className={`book-page ${turnClass} p-4 sm:p-9 lg:px-11 lg:py-9`}>
          {/* Top Marginalia */}
          <div className="book-marginalia flex flex-wrap items-center justify-between gap-2.5 pb-3 text-[0.82em] text-stone-600 dark:text-stone-400">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-bold text-stone-800 dark:text-stone-200">
                {currentQ.chapterTitle}
              </span>
              {currentQ.isCore && (
                <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                  <Zap className="w-3.5 h-3.5" />
                  核心必背
                </span>
              )}
            </div>

            <div className="font-medium text-stone-600 dark:text-stone-400">
              {currentQ.sectionTitle}
            </div>
          </div>

          {/* Question Title with 1. style (Black font) + trailing PPT page ref */}
          <h2 className="py-4 text-[1.24em] font-bold leading-relaxed text-slate-900 dark:text-white">
            <span className="font-mono font-bold mr-1.5 text-slate-900 dark:text-white">{currentQ.id}.</span>
            <span>{stripTrailingPptTag(currentQ.title)}</span>
            {RECITATION_PPT_REFS[currentQ.id] && (
              <span className="font-mono text-[0.78em] font-semibold text-stone-600 dark:text-stone-400 ml-1">
                （{RECITATION_PPT_REFS[currentQ.id]}）
              </span>
            )}
          </h2>

          <hr className="book-divider-double my-3" />

          {/* 3. Question Content / Answer Area (printed directly on page) */}
          <div className="pt-2">
            <MarkdownViewer content={currentQ.content} keywords={currentQ.keywords} maskHeadings={isMasking} />
          </div>

          {onOpenHandbook && (
            <div className="flex items-center justify-between gap-2 pt-4 mt-5 border-t border-dashed border-stone-300/70 dark:border-stone-700/70">
              <span className="text-xs text-stone-500 dark:text-stone-400">
                {currentQ.chapterTitle}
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
