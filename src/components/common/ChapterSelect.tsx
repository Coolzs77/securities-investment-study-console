import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { ChapterMeta } from '../../data/types';

export interface ChapterSelectProps {
  chapters: ChapterMeta[];
  selectedChapterId: number | null;
  onSelectChapter: (chapterId: number | null) => void;
  compact?: boolean;
  className?: string;
}

function getCleanTitle(title: string): string {
  return title.replace(/^第[一二三四五六七八九十0-9]+章\s*/, '');
}

export const ChapterSelect: React.FC<ChapterSelectProps> = ({
  chapters,
  selectedChapterId,
  onSelectChapter,
  compact = false,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const options = useMemo(
    () => [
      { id: null as number | null, badge: '全部', label: '全部章节' },
      ...chapters.map((ch) => ({
        id: ch.id as number | null,
        badge: String(ch.id).padStart(2, '0'),
        label: `第${ch.id}章 ${getCleanTitle(ch.title)}`,
      })),
    ],
    [chapters]
  );

  const selectedIdx = Math.max(
    0,
    options.findIndex((opt) => opt.id === selectedChapterId)
  );
  const selectedLabel = options[selectedIdx]?.label ?? '全部章节';

  useEffect(() => {
    if (!open) return;
    setHighlightedIdx(selectedIdx);

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIdx((prev) => (prev + 1) % options.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIdx((prev) => (prev - 1 + options.length) % options.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const chosen = options[highlightedIdx];
        if (chosen) {
          onSelectChapter(chosen.id);
          setOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, selectedIdx, highlightedIdx, options, onSelectChapter]);

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="选择章节"
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center justify-between gap-1.5 rounded-full font-semibold bg-[var(--paper-surface,#fbf8f1)]/95 dark:bg-[#1c1917]/95 text-stone-700 dark:text-stone-200 border border-[var(--paper-border,rgba(162,142,112,0.45))] hover:border-sky-500/70 dark:hover:border-sky-500/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 transition-colors cursor-pointer shadow-sm ${
          compact
            ? 'px-2.5 py-0.5 text-[11px] max-w-[195px]'
            : 'px-3 py-1 text-xs max-w-[220px]'
        }`}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-stone-500 dark:text-stone-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="章节列表"
          className="absolute right-0 mt-1.5 z-40 w-64 max-h-72 overflow-y-auto overscroll-contain rounded-xl bg-[var(--paper-surface,#fbf8f1)] dark:bg-[#1b1916] border border-[var(--paper-border,rgba(162,142,112,0.45))] shadow-xl p-1.5 space-y-0.5"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.id === selectedChapterId;
            const isHighlighted = idx === highlightedIdx;
            return (
              <li
                key={opt.id ?? 'all'}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIdx(idx)}
                onClick={() => {
                  onSelectChapter(opt.id);
                  setOpen(false);
                }}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-sky-500/12 dark:bg-sky-500/20 text-sky-800 dark:text-sky-200 font-bold'
                    : isHighlighted
                    ? 'bg-stone-200/60 dark:bg-stone-800/80 text-stone-900 dark:text-stone-100'
                    : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/50 dark:hover:bg-stone-800/60'
                }`}
              >
                <span
                  className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                    isSelected
                      ? 'bg-sky-600/15 text-sky-700 dark:text-sky-300'
                      : 'bg-stone-200/70 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                  }`}
                >
                  {opt.badge}
                </span>
                <span className="flex-1 truncate">{opt.label}</span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
