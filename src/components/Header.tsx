import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Sun,
  Moon,
  RefreshCw,
  X,
  PanelRightOpen,
  PanelRightClose,
  BookType,
} from 'lucide-react';
import {
  PAPER_THEMES,
  FONT_THEMES,
  FONT_SIZE_DEFAULT,
  PaperThemeId,
  FontThemeId,
} from '../data/appearance';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSync: () => void;
  onToggleMobileMenu?: () => void;
  onToggleMobileRightDrawer?: () => void;
  isLeftCollapsed?: boolean;
  onToggleLeftCollapsed?: () => void;
  isRightCollapsed?: boolean;
  onToggleRightCollapsed?: () => void;
  paperTheme?: PaperThemeId;
  onChangePaperTheme?: (p: PaperThemeId) => void;
  fontTheme?: FontThemeId;
  onChangeFontTheme?: (f: FontThemeId) => void;
  fontSize?: number;
  onChangeFontSize?: (size: number) => void;
  activeMode: string;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  onOpenSync,
  onToggleMobileMenu,
  onToggleMobileRightDrawer,
  isLeftCollapsed = false,
  onToggleLeftCollapsed,
  isRightCollapsed = false,
  onToggleRightCollapsed,
  paperTheme = 'ivory',
  onChangePaperTheme,
  fontTheme = 'system',
  onChangeFontTheme,
  fontSize = FONT_SIZE_DEFAULT,
  onChangeFontSize,
}) => {
  // Theme state
  const [isDark, setIsDark] = useState<boolean>(() => {
    return document.documentElement.classList.contains('dark');
  });

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('sec_inv_theme', 'dark');
      if (metaTheme) metaTheme.setAttribute('content', '#0f0d0a');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('sec_inv_theme', 'light');
      if (metaTheme) metaTheme.setAttribute('content', '#e7dfd0');
    }
  };

  // Focus Timer / Stopwatch
  const [timerMode, setTimerMode] = useState<'stopwatch' | 'pomodoro'>('stopwatch');
  const [seconds, setSeconds] = useState<number>(0);
  const [pomodoroSeconds, setPomodoroSeconds] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [showTimerMenu, setShowTimerMenu] = useState<boolean>(false);
  const [showStyleMenu, setShowStyleMenu] = useState<boolean>(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState<boolean>(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const timerMenuRef = useRef<HTMLDivElement>(null);
  const styleMenuRef = useRef<HTMLDivElement>(null);

  // Global "/" shortcut to focus search, "Escape" to close timer menu or blur search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);

      if (e.key === '/' && !isEditable && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (searchInputRef.current && searchInputRef.current.offsetParent !== null) {
          searchInputRef.current.focus();
        } else {
          setMobileSearchOpen(true);
          requestAnimationFrame(() => mobileSearchInputRef.current?.focus());
        }
      } else if (e.key === 'Escape') {
        if (showTimerMenu) {
          setShowTimerMenu(false);
        }
        if (showStyleMenu) {
          setShowStyleMenu(false);
        }
        if (target && (target === searchInputRef.current || target === mobileSearchInputRef.current)) {
          if (searchQuery) onSearchChange('');
          target.blur();
          setMobileSearchOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [showTimerMenu, showStyleMenu, searchQuery, onSearchChange]);

  // Outside click to close timer / style popovers
  useEffect(() => {
    if (!showTimerMenu && !showStyleMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (showTimerMenu && timerMenuRef.current && !timerMenuRef.current.contains(e.target as Node)) {
        setShowTimerMenu(false);
      }
      if (showStyleMenu && styleMenuRef.current && !styleMenuRef.current.contains(e.target as Node)) {
        setShowStyleMenu(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [showTimerMenu, showStyleMenu]);

  useEffect(() => {
    let interval: any = null;
    if (isRunning) {
      interval = setInterval(() => {
        if (timerMode === 'stopwatch') {
          setSeconds((s) => s + 1);
        } else {
          setPomodoroSeconds((s) => {
            if (s <= 1) {
              setIsRunning(false);
              return 0;
            }
            return s - 1;
          });
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, timerMode]);

  const formatTime = (totalSec: number) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    if (timerMode === 'stopwatch') {
      setSeconds(0);
    } else {
      setPomodoroSeconds(25 * 60);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md paper-chrome-surface transition-colors">
      <div className="w-full px-2.5 sm:px-6 h-14 flex items-center justify-between gap-1.5 sm:gap-4">
        {/* Left: Brand Title */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl clay-button-shadow overflow-hidden select-none shrink-0">
              <svg viewBox="0 0 64 64" className="w-full h-full block" aria-hidden="true">
                <defs>
                  <linearGradient id="sec-brand-bg" x1="0" y1="64" x2="64" y2="0" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#0f2942" />
                    <stop offset="100%" stopColor="#0369a1" />
                  </linearGradient>
                </defs>
                <rect x="1" y="1" width="62" height="62" rx="14" fill="url(#sec-brand-bg)" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
                <line x1="10" y1="22" x2="54" y2="22" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                <line x1="10" y1="36" x2="54" y2="36" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                <line x1="10" y1="50" x2="54" y2="50" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                <line x1="16.5" y1="26" x2="16.5" y2="48" stroke="#34d399" strokeWidth="2.4" strokeLinecap="round" />
                <rect x="13" y="31" width="7" height="12" rx="1.5" fill="#34d399" />
                <line x1="30.5" y1="18" x2="30.5" y2="43" stroke="#fb7185" strokeWidth="2.4" strokeLinecap="round" />
                <rect x="27" y="23" width="7" height="14" rx="1.5" fill="#fb7185" />
                <line x1="44.5" y1="12" x2="44.5" y2="34" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" />
                <rect x="41" y="16" width="7" height="13" rx="1.5" fill="#f43f5e" />
                <polyline points="11,47 23,37 32,40 53,15" fill="none" stroke="#fbbf24" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                <polyline points="45.5,15 53,15 53,22.5" fill="none" stroke="#fbbf24" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h1 className="text-base sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              证券投资学
            </h1>
          </div>
        </div>

        {/* Center: Global Search Input */}
        <div className="flex-1 max-w-xs lg:max-w-md hidden md:block relative">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              name="globalSearch"
              aria-label="搜索题目或关键词"
              autoComplete="off"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜索题目或关键词…"
              className="w-full pl-10 pr-9 py-1.5 text-sm rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 focus:border-sky-500 transition-colors clay-inset-groove"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                aria-label="清空搜索"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Right Tools: Mobile Search, Focus Timer, Theme, Multi-device Sync */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Mobile / Tablet Search Toggle */}
          <button
            onClick={() => {
              setMobileSearchOpen((prev) => !prev);
              requestAnimationFrame(() => mobileSearchInputRef.current?.focus());
            }}
            aria-label="搜索题目"
            aria-expanded={mobileSearchOpen}
            className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60 clay-button-shadow clay-squash"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Focus Timer / Stopwatch (desktop & tablet) */}
          <div className="hidden sm:block relative" ref={timerMenuRef}>
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60 text-xs font-mono font-medium clay-badge-shadow">
              <button
                onClick={() => setShowTimerMenu(!showTimerMenu)}
                aria-label="切换计时模式"
                aria-expanded={showTimerMenu}
                aria-haspopup="menu"
                className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
              >
                <Timer className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
                <span className="tabular-nums">
                  {timerMode === 'stopwatch'
                    ? formatTime(seconds)
                    : formatTime(pomodoroSeconds)}
                </span>
              </button>

              <button
                onClick={() => setIsRunning(!isRunning)}
                aria-label={isRunning ? '暂停计时' : '开始计时'}
                className="p-1 text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400"
              >
                {isRunning ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>

              <button
                onClick={handleResetTimer}
                aria-label="重置计时"
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>

            {/* Timer mode popover */}
            {showTimerMenu && (
              <div className="absolute right-0 mt-2 w-48 p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl z-50 text-xs">
                <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1.5 px-2">
                  计时模式
                </div>
                <button
                  onClick={() => {
                    setTimerMode('stopwatch');
                    setIsRunning(false);
                    setSeconds(0);
                    setShowTimerMenu(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded-lg transition-colors ${
                    timerMode === 'stopwatch'
                      ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 font-medium'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  正向计时
                </button>
                <button
                  onClick={() => {
                    setTimerMode('pomodoro');
                    setIsRunning(false);
                    setPomodoroSeconds(25 * 60);
                    setShowTimerMenu(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded-lg transition-colors ${
                    timerMode === 'pomodoro' && pomodoroSeconds === 25 * 60
                      ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 font-medium'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  番茄钟 25m
                </button>
                <button
                  onClick={() => {
                    setTimerMode('pomodoro');
                    setIsRunning(false);
                    setPomodoroSeconds(45 * 60);
                    setShowTimerMenu(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 rounded-lg transition-colors ${
                    timerMode === 'pomodoro' && pomodoroSeconds === 45 * 60
                      ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 font-medium'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  长专注 45m
                </button>
              </div>
            )}
          </div>

          {/* Multi-device Sync Button */}
          <button
            onClick={onOpenSync}
            aria-label="跨设备同步与数据备份"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 clay-button-shadow clay-squash"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Paper & Font Style Selector */}
          {(onChangePaperTheme || onChangeFontTheme || onChangeFontSize) && (
            <div className="relative" ref={styleMenuRef}>
              <button
                type="button"
                onClick={() => setShowStyleMenu((p) => !p)}
                aria-label="纸张与字体设置"
                aria-expanded={showStyleMenu}
                aria-haspopup="menu"
                className={`p-2 rounded-xl border clay-button-shadow clay-squash transition-colors cursor-pointer ${
                  showStyleMenu
                    ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                    : 'text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 bg-slate-100/90 dark:bg-slate-800/90 border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
                }`}
              >
                <BookType className="w-4 h-4" aria-hidden="true" />
              </button>

              {showStyleMenu && (
                <div
                  role="menu"
                  aria-label="纸张质感与阅读字体"
                  className="absolute right-0 mt-2 w-[calc(100vw-1.5rem)] max-w-80 sm:w-80 p-3.5 rounded-2xl bg-white dark:bg-[#151b26] border border-slate-200 dark:border-slate-700 shadow-2xl z-50 space-y-3.5 overscroll-contain"
                >
                  {onChangePaperTheme && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        纸张质感 (7)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {PAPER_THEMES.map((p) => {
                          const active = paperTheme === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              role="menuitemradio"
                              aria-checked={active}
                              onClick={() => onChangePaperTheme(p.id)}
                              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer text-left ${
                                active
                                  ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                                  : 'border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                              }`}
                            >
                              <span
                                className="w-4 h-4 rounded-md border border-black/15 dark:border-white/20 shrink-0"
                                style={{
                                  backgroundColor: isDark ? p.darkSwatch : p.swatch,
                                  backgroundImage: p.previewPattern,
                                }}
                                aria-hidden="true"
                              />
                              <span className="truncate">{p.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {onChangeFontTheme && (
                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        阅读字体 (7)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {FONT_THEMES.map((f) => {
                          const active = fontTheme === f.id;
                          return (
                            <button
                              key={f.id}
                              type="button"
                              role="menuitemradio"
                              aria-checked={active}
                              onClick={() => onChangeFontTheme(f.id)}
                              style={{ fontFamily: f.previewFont }}
                              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer text-left truncate ${
                                active
                                  ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                                  : 'border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                              }`}
                            >
                              {f.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {onChangeFontSize && (
                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        正文字号
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => onChangeFontSize(Math.max(13, fontSize - 1))}
                          disabled={fontSize <= 13}
                          aria-label="减小字号"
                          className="py-1.5 rounded-xl text-xs font-bold border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-40 transition-colors cursor-pointer"
                        >
                          A-
                        </button>
                        <button
                          type="button"
                          onClick={() => onChangeFontSize(16)}
                          aria-label="恢复默认字号 16px"
                          aria-live="polite"
                          className="py-1.5 rounded-xl text-xs font-semibold border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer tabular-nums"
                        >
                          A {fontSize}px
                        </button>
                        <button
                          type="button"
                          onClick={() => onChangeFontSize(Math.min(22, fontSize + 1))}
                          disabled={fontSize >= 22}
                          aria-label="增大字号"
                          className="py-1.5 rounded-xl text-xs font-bold border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 disabled:opacity-40 transition-colors cursor-pointer"
                        >
                          A+
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label={isDark ? '切换至明亮模式' : '切换至暗黑模式'}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 clay-button-shadow clay-squash"
          >
            {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>

          {/* Desktop Right Sidebar Collapse Toggle */}
          {onToggleRightCollapsed && (
            <button
              onClick={onToggleRightCollapsed}
              aria-label={isRightCollapsed ? '展开右侧栏' : '折叠右侧栏'}
              className="hidden lg:inline-flex p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 clay-button-shadow clay-squash transition-colors cursor-pointer"
            >
              {isRightCollapsed ? (
                <PanelRightOpen className="w-4 h-4" aria-hidden="true" />
              ) : (
                <PanelRightClose className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}

          {/* Mobile Right Matrix & Outline Drawer Toggle */}
          {onToggleMobileRightDrawer && (
            <button
              onClick={onToggleMobileRightDrawer}
              aria-label="打开题号矩阵与大纲"
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 clay-button-shadow clay-squash"
            >
              <PanelRightOpen className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Expandable Search Bar */}
      {mobileSearchOpen && (
        <div className="sm:hidden px-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            <input
              ref={mobileSearchInputRef}
              type="text"
              name="mobileGlobalSearch"
              aria-label="搜索题目或关键词"
              autoComplete="off"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜索题目或关键词…"
              className="w-full pl-10 pr-9 py-2 text-sm rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 focus:border-sky-500 clay-inset-groove"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                aria-label="清空搜索"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
