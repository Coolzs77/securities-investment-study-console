import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Copy,
  Check,
  HelpCircle,
  Eye,
  EyeOff,
} from 'lucide-react';

interface ClayQuestionNavProps {
  currentIndex: number;
  totalFiltered: number;
  onPrev: () => void;
  onNext: () => void;
  onJumpToIndex: (idx: number) => void;
  allItemIds: number[];
  completedItemIds: number[];
  starredItemIds?: number[];
  isMemorized: boolean;
  onToggleMemorized: () => void;
  actionLabel?: string;
  isStarred: boolean;
  onToggleStar: () => void;
  revealed?: boolean;
  onToggleRevealed?: () => void;
  toggleLabel?: string;
  onCopy: () => void;
  isCopied: boolean;
  modeBadge?: string;
}

export const ClayQuestionNav: React.FC<ClayQuestionNavProps> = ({
  currentIndex,
  totalFiltered,
  onPrev,
  onNext,
  onJumpToIndex,
  allItemIds,
  completedItemIds,
  starredItemIds = [],
  isMemorized,
  onToggleMemorized,
  actionLabel = '背会',
  isStarred,
  onToggleStar,
  revealed,
  onToggleRevealed,
  toggleLabel = '遮挡',
  onCopy,
  isCopied,
  modeBadge,
}) => {
  const [jumpDrawerOpen, setJumpDrawerOpen] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      {/* Sticky Rounded Paper Navigation Bar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-2xl bg-[var(--paper-surface,#fbf8f1)]/92 dark:bg-[#191815]/92 backdrop-blur-md border border-[var(--paper-border,rgba(162,142,112,0.35))] shadow-sm transition-colors">
        {/* Left: Prev / Jump Dropdown / Next */}
        <div className="flex items-center gap-1 sm:gap-2">
          {modeBadge && (
            <span className="hidden sm:inline-flex px-2.5 py-1 rounded-xl text-xs font-bold bg-sky-50/90 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/80">
              {modeBadge}
            </span>
          )}

          <button
            onClick={onPrev}
            disabled={currentIndex <= 0}
            aria-label="上一题"
            className="px-2 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-white/60 dark:bg-stone-800/60 text-stone-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-800 border border-stone-300/70 dark:border-stone-700 disabled:opacity-30 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">上一题</span>
          </button>

          <button
            onClick={() => setJumpDrawerOpen(!jumpDrawerOpen)}
            aria-expanded={jumpDrawerOpen}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/60 dark:bg-stone-800/60 text-stone-700 dark:text-stone-300 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-white dark:hover:bg-stone-800 border border-stone-300/70 dark:border-stone-700 flex items-center gap-1 transition-colors cursor-pointer tabular-nums"
          >
            <span>{currentIndex + 1} / {totalFiltered} ▾</span>
          </button>

          <button
            onClick={onNext}
            disabled={currentIndex >= totalFiltered - 1}
            aria-label="下一题"
            className="px-2 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-white/60 dark:bg-stone-800/60 text-stone-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-800 border border-stone-300/70 dark:border-stone-700 disabled:opacity-30 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span className="hidden sm:inline">下一题</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Right: Reveal Solution / Memorized Toggle / Star Toggle / Copy */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Solution / Mask Toggle Button */}
          {onToggleRevealed && (
            <button
              onClick={onToggleRevealed}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                revealed
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-white/60 dark:bg-stone-800/60 text-stone-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-800 border-stone-300/70 dark:border-stone-700'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{toggleLabel || '遮挡'}</span>
            </button>
          )}

          {/* Memorized / Completed Button (✓) */}
          <button
            onClick={onToggleMemorized}
            className={`px-2.5 py-1.5 rounded-xl border transition-colors flex items-center gap-1 text-xs font-bold cursor-pointer ${
              isMemorized
                ? 'bg-emerald-600 text-white border-emerald-700'
                : 'bg-white/60 dark:bg-stone-800/60 text-stone-600 dark:text-stone-300 hover:text-emerald-600 hover:bg-white dark:hover:bg-stone-800 border-stone-300/70 dark:border-stone-700'
            }`}
          >
            <Check className={`w-3.5 h-3.5 ${isMemorized ? 'stroke-[3]' : ''}`} />
            <span>{actionLabel || '背会'}</span>
          </button>

          {/* Star Button */}
          <button
            onClick={onToggleStar}
            className={`px-2.5 py-1.5 rounded-xl border transition-colors flex items-center gap-1 text-xs font-bold cursor-pointer ${
              isStarred
                ? 'bg-amber-500 text-white border-amber-600'
                : 'bg-white/60 dark:bg-stone-800/60 text-stone-600 dark:text-stone-300 hover:text-amber-600 hover:bg-white dark:hover:bg-stone-800 border-stone-300/70 dark:border-stone-700'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-white text-white' : ''}`} />
            <span>收藏</span>
          </button>

          {/* Copy Button */}
          <button
            onClick={onCopy}
            className={`px-2.5 py-1.5 rounded-xl border transition-colors flex items-center gap-1 text-xs font-bold cursor-pointer ${
              isCopied
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border-emerald-300 dark:border-emerald-700'
                : 'bg-white/60 dark:bg-stone-800/60 text-stone-600 dark:text-stone-300 hover:text-sky-600 hover:bg-white dark:hover:bg-stone-800 border-stone-300/70 dark:border-stone-700'
            }`}
          >
            <Check className={`w-3.5 h-3.5 ${isCopied ? 'text-emerald-600' : 'hidden'}`} />
            {!isCopied && <Copy className="w-3.5 h-3.5" />}
            <span>复制</span>
          </button>
        </div>
      </div>

      {/* Pop-down Quick Jump Drawer */}
      {jumpDrawerOpen && (
        <div className="bg-[#fbf8f1] dark:bg-[#191815] rounded-lg p-3.5 border border-stone-300/80 dark:border-stone-800 shadow-sm">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">快速定位题目</span>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
                {actionLabel?.startsWith('已') ? actionLabel : `已${actionLabel || '背会'}`}
              </span>
              {starredItemIds.length > 0 && (
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block"></span>
                  已收藏
                </span>
              )}
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>
                当前
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 max-h-52 overflow-y-auto overscroll-contain p-1">
            {allItemIds.map((itemId, idx) => {
              const isCurr = idx === currentIndex;
              const isDone = completedItemIds.includes(itemId);
              const isStar = starredItemIds.includes(itemId);

              let btnStyle = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200';
              if (isCurr) {
                btnStyle = 'bg-blue-600 text-white ring-2 ring-blue-400 font-bold';
              } else if (isDone) {
                btnStyle = 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-400 font-bold';
              } else if (isStar) {
                btnStyle = 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300';
              }

              return (
                <button
                  key={itemId}
                  onClick={() => {
                    onJumpToIndex(idx);
                    setJumpDrawerOpen(false);
                  }}
                  className={`w-7 h-7 rounded-lg text-xs font-bold font-mono transition-colors relative cursor-pointer ${btnStyle}`}
                >
                  {idx + 1}
                  {isDone && !isCurr && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full text-[8px] text-white flex items-center justify-center font-bold">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
