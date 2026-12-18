import React, { useState, useEffect, useMemo } from 'react';
import { MarkdownViewer, MathText } from './common/MarkdownViewer';
import {
  Award,
  Timer,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Send,
  Check,
  Calculator,
  Lightbulb,
} from 'lucide-react';
import {
  ExamPaper,
  ExamUserAnswers,
  SingleChoiceQuestion,
  TrueFalseQuestion,
  ShortAnswerQuestion,
  CalculationQuestion,
  ComprehensiveAnalysisQuestion,
} from '../data/types';
import { generateMockExamPaper } from '../data/examData';

interface MockExamCanvasProps {
  singleChoicesBank: SingleChoiceQuestion[];
  trueFalseBank: TrueFalseQuestion[];
  shortAnswersBank: ShortAnswerQuestion[];
  calculationsBank: CalculationQuestion[];
  comprehensiveBank: ComprehensiveAnalysisQuestion[];
  onFinishExam?: (record: any) => void;
}

const MOCK_EXAM_DRAFT_KEY = 'sec_inv_mock_exam_draft_v2';

function loadMockExamDraft(): {
  examStatus: 'idle' | 'testing' | 'submitted';
  timeLeft: number;
  paper: ExamPaper | null;
  answers: ExamUserAnswers;
  subjectiveScores: {
    shortAnswerScores: Record<number, Record<number, boolean>>;
    calcScores: Record<number, Record<number, boolean>>;
    compSubScores: Record<number, Record<number, boolean>>;
  };
} | null {
  try {
    const raw = localStorage.getItem(MOCK_EXAM_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.paper &&
      Array.isArray(parsed.paper.singleChoices) &&
      Array.isArray(parsed.paper.trueFalse) &&
      Array.isArray(parsed.paper.calculations) &&
      parsed.paper.comprehensive &&
      (parsed.examStatus === 'testing' || parsed.examStatus === 'submitted')
    ) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export const MockExamCanvas: React.FC<MockExamCanvasProps> = ({
  onFinishExam,
}) => {
  const initialDraft = useMemo(() => loadMockExamDraft(), []);

  const [examStatus, setExamStatus] = useState<'idle' | 'testing' | 'submitted'>(
    initialDraft?.examStatus || 'idle'
  );
  const [timeLeft, setTimeLeft] = useState<number>(initialDraft?.timeLeft ?? 120 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(initialDraft?.examStatus === 'testing');
  const [paper, setPaper] = useState<ExamPaper | null>(initialDraft?.paper || null);
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState<boolean>(false);

  const [answers, setAnswers] = useState<ExamUserAnswers>(
    initialDraft?.answers || {
      singleChoices: {},
      trueFalse: {},
      shortAnswers: {},
      calculations: {},
      comprehensiveSubAnswers: {},
    }
  );

  const [subjectiveScores, setSubjectiveScores] = useState<{
    shortAnswerScores: Record<number, Record<number, boolean>>;
    calcScores: Record<number, Record<number, boolean>>;
    compSubScores: Record<number, Record<number, boolean>>;
  }>(
    initialDraft?.subjectiveScores || {
      shortAnswerScores: {},
      calcScores: {},
      compSubScores: {},
    }
  );

  useEffect(() => {
    if (!paper || examStatus === 'idle') return;
    try {
      localStorage.setItem(
        MOCK_EXAM_DRAFT_KEY,
        JSON.stringify({
          examStatus,
          timeLeft,
          paper,
          answers,
          subjectiveScores,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [examStatus, timeLeft, paper, answers, subjectiveScores]);

  const startNewPaper = (mode: 'random' | 'core' = 'core') => {
    const newPaper = generateMockExamPaper(mode);
    setPaper(newPaper);
    setTimeLeft(120 * 60);
    setTimerRunning(true);
    setAnswers({
      singleChoices: {},
      trueFalse: {},
      shortAnswers: {},
      calculations: {},
      comprehensiveSubAnswers: {},
    });
    setSubjectiveScores({
      shortAnswerScores: {},
      calcScores: {},
      compSubScores: {},
    });
    setExamStatus('testing');
  };

  useEffect(() => {
    if (!submitConfirmOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSubmitConfirmOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitConfirmOpen]);

  useEffect(() => {
    if (examStatus !== 'testing') return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [examStatus]);

  useEffect(() => {
    let interval: any = null;
    if (timerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setTimerRunning(false);
            setExamStatus('submitted');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft]);

  const formatCountdown = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const scoreResults = useMemo(() => {
    if (!paper) return null;

    // 1. Single Choice (20 * 1.5 = 30)
    let singleScore = 0;
    paper.singleChoices.forEach((q) => {
      if (answers.singleChoices[q.id] === q.correctKey) singleScore += 1.5;
    });

    // 2. True/False (10 * 1.5 = 15)
    let tfScore = 0;
    paper.trueFalse.forEach((q) => {
      if (answers.trueFalse[q.id] === q.isCorrect) tfScore += 1.5;
    });

    // 3. Short Answers (2 * 7 = 14)
    let shortScore = 0;
    paper.shortAnswers.forEach((q) => {
      const qScores = subjectiveScores.shortAnswerScores[q.id] || {};
      q.rubricPoints.forEach((r, idx) => {
        if (qScores[idx]) shortScore += r.score;
      });
    });

    // 4. Calculations (2 * 13 = 26)
    let calcScore = 0;
    paper.calculations.forEach((q) => {
      const qScores = subjectiveScores.calcScores[q.id] || {};
      q.rubricPoints.forEach((r, idx) => {
        if (qScores[idx]) calcScore += r.score;
      });
    });

    // 5. Comprehensive Analysis (1 * 15 = 15)
    let compScore = 0;
    paper.comprehensive.subQuestions.forEach((sq, sIdx) => {
      const subScores = subjectiveScores.compSubScores[sIdx] || {};
      sq.rubricPoints.forEach((r, rIdx) => {
        if (subScores[rIdx]) compScore += r.score;
      });
    });

    const total = singleScore + tfScore + shortScore + calcScore + compScore;

    return {
      singleScore,
      tfScore,
      shortScore,
      calcScore,
      compScore,
      total,
    };
  }, [paper, answers, subjectiveScores]);

  const confirmSubmitExam = () => {
    setSubmitConfirmOpen(false);
    setTimerRunning(false);
    setExamStatus('submitted');
    if (onFinishExam && scoreResults) {
      onFinishExam({
        id: paper?.id || `exam-${Date.now()}`,
        timestamp: Date.now(),
        durationMinutes: Math.max(1, Math.round((120 * 60 - timeLeft) / 60)),
        score: scoreResults.total,
        details: {
          singleChoiceScore: scoreResults.singleScore,
          trueFalseScore: scoreResults.tfScore,
          shortAnswerScore: scoreResults.shortScore,
          calculationScore: scoreResults.calcScore,
          comprehensiveScore: scoreResults.compScore,
        },
      });
    }
  };

  if (examStatus === 'idle') {
    return (
      <div className="flex-1 w-full h-full overflow-y-auto px-4 py-10 flex flex-col items-center bg-transparent">
        <div className="book-stage w-full max-w-3xl my-auto">
          <div className="book-page p-8 sm:p-10 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Award className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              证券投资学 期末模考全真试卷
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 max-w-lg mx-auto mb-4">
              120 分钟 · 满分 100 分（严格同步最新五大期末题型配比）
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-700 dark:text-sky-300 text-xs font-bold mb-7">
              <Calculator className="w-3.5 h-3.5" />
              <span>考试允许携带计算器 · 计算与分析重理解非死背</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 max-w-lg mx-auto mb-8 text-left text-xs border-y border-dashed border-stone-300/80 dark:border-stone-700/80 py-5">
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">一、单项选择题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">20题 · 30分 (每题1.5分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">二、判断题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">10题 · 15分 (每题1.5分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">三、简答题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">2题 · 14分 (每题7分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">四、计算题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">2题 · 26分 (每题13分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">五、综合分析题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">1题 · 15分 (情境理解)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">卷面总分</span>
                <span className="font-bold text-amber-700 dark:text-amber-400">35题 · 合计 100 分</span>
              </div>
            </div>

            <p className="text-xs text-stone-500 dark:text-stone-400 max-w-lg mx-auto mb-6 leading-relaxed">
              单选与判断题交卷后自动判分（精确计 1.5 分/题）；简答、计算与综合分析题附有原理直觉、计算器按键提示及采分点核对清单。
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => startNewPaper('core')}
                className="px-6 py-3 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm transition-colors cursor-pointer"
              >
                生成高频重点模考卷
              </button>
              <button
                type="button"
                onClick={() => startNewPaper('random')}
                className="px-6 py-3 rounded-md border border-amber-600/60 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 font-bold text-sm transition-colors cursor-pointer"
              >
                全库随机组卷
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!paper) return null;

  return (
    <div className="flex-1 w-full h-full flex flex-col overflow-hidden bg-transparent">
      {/* Top Exam Header */}
      <div className="bg-[var(--paper-surface,#fbf8f1)]/95 dark:bg-[#191815]/95 border-b border-stone-300/70 dark:border-stone-800 px-4 xl:px-6 py-3 shrink-0 flex items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="p-2 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
            <Timer className="w-5 h-5" />
          </div>
          <div className="whitespace-nowrap">
            <div className="text-xs text-stone-500 dark:text-stone-400 font-medium flex items-center gap-2 whitespace-nowrap">
              <span>期末模考倒计时</span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-400 font-bold whitespace-nowrap">
                <Calculator className="w-3 h-3 shrink-0" /> 允许携带计算器
              </span>
            </div>
            <div
              className={`text-xl font-mono font-bold tabular-nums whitespace-nowrap ${
                timeLeft < 15 * 60
                  ? 'text-red-500 animate-pulse'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {formatCountdown(timeLeft)}
            </div>
          </div>
        </div>

        <div className="hidden lg:flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] xl:text-xs text-stone-600 dark:text-stone-400 font-medium">
          <span className="whitespace-nowrap">一·单选(30分)</span>
          <span className="whitespace-nowrap">二·判断(15分)</span>
          <span className="whitespace-nowrap">三·简答(14分)</span>
          <span className="whitespace-nowrap">四·计算(26分)</span>
          <span className="whitespace-nowrap">五·综合(15分)</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {examStatus === 'testing' ? (
            <button
              type="button"
              onClick={() => setSubmitConfirmOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>交卷评分</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startNewPaper('random')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>再练一套新卷</span>
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Exam Paper Body */}
      <div className="flex-1 w-full overflow-y-auto px-4 py-6">
        <div className="book-stage max-w-4xl mx-auto">
          <div className="book-page p-6 sm:p-10 space-y-10">
            {/* Score Summary */}
            {examStatus === 'submitted' && scoreResults && (
              <div className="pb-6 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      期末模考成绩单
                    </span>
                    <div className="text-3xl font-bold font-mono text-slate-900 dark:text-white mt-1 tabular-nums">
                      {scoreResults.total.toFixed(1)}{' '}
                      <span className="text-sm font-normal text-stone-500 dark:text-stone-400">/ 100 分</span>
                    </div>
                  </div>
                  <div className="text-xs text-stone-600 dark:text-stone-400 tabular-nums">
                    用时：{Math.floor((120 * 60 - timeLeft) / 60)} 分钟
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-dashed border-stone-300/70 dark:border-stone-700/70 text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-stone-500 block">一、单选题</span>
                    <span className="font-bold">{scoreResults.singleScore.toFixed(1)} / 30</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 block">二、判断题</span>
                    <span className="font-bold">{scoreResults.tfScore.toFixed(1)} / 15</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 block">三、简答题</span>
                    <span className="font-bold">{scoreResults.shortScore.toFixed(1)} / 14</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 block">四、计算题</span>
                    <span className="font-bold">{scoreResults.calcScore.toFixed(1)} / 26</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 block">五、综合分析</span>
                    <span className="font-bold">{scoreResults.compScore.toFixed(1)} / 15</span>
                  </div>
                </div>
              </div>
            )}

            {/* Section 1: Single Choice (20 * 1.5 = 30) */}
            <div id="sec-choice">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400">一、</span>
                  单项选择题 (共20小题，每小题1.5分，共30分)
                </h3>
              </div>

              <div className="space-y-6">
                {paper.singleChoices.map((q, idx) => {
                  const userChoice = answers.singleChoices[q.id] || '';
                  const isCorrect = userChoice === q.correctKey;

                  return (
                    <div
                      key={q.id}
                      className="pb-6 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0"
                    >
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                        <span className="font-mono text-indigo-700 dark:text-indigo-400 mr-1.5">
                          {idx + 1}.
                        </span>
                        <MathText text={q.stem} />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                          const isSelected = userChoice === optKey;
                          let optStyle =
                            'bg-transparent text-slate-700 dark:text-slate-300 border-stone-300/70 dark:border-stone-700 hover:bg-stone-100/50 dark:hover:bg-stone-800/40';

                          if (examStatus === 'testing') {
                            if (isSelected) optStyle = 'bg-indigo-600 text-white font-semibold border-indigo-600';
                          } else {
                            if (optKey === q.correctKey) optStyle = 'bg-emerald-600 text-white font-semibold border-emerald-600';
                            else if (isSelected && !isCorrect) optStyle = 'bg-red-600 text-white font-semibold border-red-600';
                          }

                          return (
                            <button
                              key={optKey}
                              type="button"
                              disabled={examStatus === 'submitted'}
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  singleChoices: { ...prev.singleChoices, [q.id]: optKey },
                                }))
                              }
                              className={`text-left px-3 py-2 rounded-md border transition flex items-start gap-2 cursor-pointer ${optStyle}`}
                            >
                              <span className="font-mono font-bold">{optKey}.</span>
                              <span className="flex-1"><MathText text={q.options[optKey]} /></span>
                            </button>
                          );
                        })}
                      </div>

                      {examStatus === 'submitted' && (
                        <div className="mt-3 text-xs text-stone-600 dark:text-stone-400 space-y-1">
                          <div className="font-bold">
                            {isCorrect ? (
                              <span className="text-emerald-600 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> 回答正确 (+1.5分)
                              </span>
                            ) : (
                              <span className="text-red-500 flex items-center gap-1">
                                <XCircle className="w-3.5 h-3.5" /> 正确答案：{q.correctKey}
                              </span>
                            )}
                          </div>
                          <div><MathText text={q.rationale} /></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 2: True / False (10 * 1.5 = 15) */}
            <div id="sec-tf">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-sky-700 dark:text-sky-400">二、</span>
                  判断题 (共10小题，每小题1.5分，共15分)
                </h3>
              </div>

              <div className="space-y-5">
                {paper.trueFalse.map((q, idx) => {
                  const userVal = answers.trueFalse[q.id];
                  const isCorrect = userVal === q.isCorrect;

                  return (
                    <div
                      key={q.id}
                      className="pb-5 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0 space-y-2.5"
                    >
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                        <span className="font-mono text-sky-700 dark:text-sky-400 mr-1.5">{idx + 1}.</span>
                        <MathText text={q.statement} />
                      </div>

                      <div className="flex items-center gap-2.5 text-xs">
                        {([
                          { val: true, label: '正确 ✓' },
                          { val: false, label: '错误 ✗' },
                        ] as const).map((opt) => {
                          const isSelected = userVal === opt.val;
                          let style =
                            'bg-transparent text-slate-700 dark:text-slate-300 border-stone-300/70 dark:border-stone-700 hover:bg-stone-100/50 dark:hover:bg-stone-800/40';
                          if (examStatus === 'testing') {
                            if (isSelected) style = 'bg-sky-600 text-white font-bold border-sky-600';
                          } else {
                            if (opt.val === q.isCorrect) style = 'bg-emerald-600 text-white font-bold border-emerald-600';
                            else if (isSelected && !isCorrect) style = 'bg-red-600 text-white font-bold border-red-600';
                          }
                          return (
                            <button
                              key={String(opt.val)}
                              type="button"
                              disabled={examStatus === 'submitted'}
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  trueFalse: { ...prev.trueFalse, [q.id]: opt.val },
                                }))
                              }
                              className={`px-4 py-1.5 rounded-md border transition cursor-pointer ${style}`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {examStatus === 'submitted' && (
                        <div className="mt-2 text-xs text-stone-600 dark:text-stone-400 space-y-1">
                          <div className="font-bold">
                            {isCorrect ? (
                              <span className="text-emerald-600 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> 判断正确 (+1.5分)
                              </span>
                            ) : (
                              <span className="text-red-500 flex items-center gap-1">
                                <XCircle className="w-3.5 h-3.5" /> 标准答案：{q.isCorrect ? '正确' : '错误'}
                              </span>
                            )}
                          </div>
                          <div><MathText text={q.explanation} /></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 3: Short Answers (2 * 7 = 14) */}
            <div id="sec-short">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">三、</span>
                  简答题 (共2小题，每小题7分，共14分)
                </h3>
              </div>

              <div className="space-y-6">
                {paper.shortAnswers.map((q, idx) => (
                  <div
                    key={q.id}
                    className="pb-6 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0 space-y-3"
                  >
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      <span className="font-mono text-emerald-700 dark:text-emerald-400 mr-1.5">{idx + 1}.</span>
                      <MathText text={q.question} />
                    </div>

                    <textarea
                      value={answers.shortAnswers[q.id] || ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          shortAnswers: { ...prev.shortAnswers, [q.id]: e.target.value },
                        }))
                      }
                      disabled={examStatus === 'submitted'}
                      placeholder="在此输入简答题核心要点..."
                      className="w-full h-24 p-3 rounded-lg bg-stone-50/70 dark:bg-stone-900/40 border border-stone-300/80 dark:border-stone-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />

                    {examStatus === 'submitted' && (
                      <div className="border-l-2 border-emerald-500/60 pl-4 space-y-3">
                        <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">参考答案：</div>
                        <MarkdownViewer content={q.sampleAnswer} maskKeywords={false} />
                        <div className="pt-2 border-t border-dashed border-stone-300/60 dark:border-stone-700/60 space-y-1.5">
                          <div className="text-xs font-bold text-amber-700 dark:text-amber-300">勾选已答出的采分点（共 7 分）：</div>
                          {q.rubricPoints.map((r, rIdx) => {
                            const checked = Boolean(subjectiveScores.shortAnswerScores[q.id]?.[rIdx]);
                            return (
                              <button
                                key={rIdx}
                                type="button"
                                onClick={() =>
                                  setSubjectiveScores((prev) => ({
                                    ...prev,
                                    shortAnswerScores: {
                                      ...prev.shortAnswerScores,
                                      [q.id]: {
                                        ...(prev.shortAnswerScores[q.id] || {}),
                                        [rIdx]: !checked,
                                      },
                                    },
                                  }))
                                }
                                className={`w-full text-left px-3 py-1.5 rounded border text-xs flex items-center justify-between gap-2 cursor-pointer ${
                                  checked
                                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                                    : 'border-stone-300/70 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  {checked ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5 rounded border border-stone-400 inline-block" />}
                                  <MathText text={r.point} />
                                </span>
                                <span className="font-mono font-bold text-amber-700 shrink-0">+{r.score}分</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: Calculations (2 * 13 = 26) */}
            <div id="sec-calc">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-400">四、</span>
                  计算题 (共2小题，每小题13分，共26分；允许使用计算器)
                </h3>
              </div>

              <div className="space-y-6">
                {paper.calculations.map((q, idx) => (
                  <div
                    key={q.id}
                    className="pb-6 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0 space-y-3"
                  >
                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{q.title}</div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                      <span className="font-mono text-amber-700 dark:text-amber-400 mr-1.5">{idx + 1}.</span>
                      <MathText text={q.question} /> <span className="font-mono text-xs text-amber-700">(13分)</span>
                    </div>

                    <textarea
                      value={answers.calculations[q.id] || ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          calculations: { ...prev.calculations, [q.id]: e.target.value },
                        }))
                      }
                      disabled={examStatus === 'submitted'}
                      placeholder="在此列式计算并写明投资决策结论..."
                      className="w-full h-28 p-3 rounded-lg bg-stone-50/70 dark:bg-stone-900/40 border border-stone-300/80 dark:border-stone-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    />

                    {examStatus === 'submitted' && (
                      <div className="border-l-2 border-amber-500/60 pl-4 space-y-3">
                        <div className="p-3 rounded-lg bg-amber-500/10 text-xs leading-relaxed text-stone-800 dark:text-stone-200">
                          <span className="font-bold text-amber-800 dark:text-amber-300 inline-flex items-center gap-1 mr-1">
                            <Lightbulb className="w-3.5 h-3.5" /> 底层直觉：
                          </span>
                          <MathText text={q.intuition} />
                        </div>
                        <div className="p-3 rounded-lg bg-sky-500/10 text-xs leading-relaxed text-stone-800 dark:text-stone-200">
                          <span className="font-bold text-sky-800 dark:text-sky-300 inline-flex items-center gap-1 mr-1">
                            <Calculator className="w-3.5 h-3.5" /> 计算器按法：
                          </span>
                          <MathText text={q.calculatorTip} />
                        </div>
                        <MarkdownViewer content={q.sampleAnswer} maskKeywords={false} />

                        <div className="pt-2 border-t border-dashed border-stone-300/60 dark:border-stone-700/60 space-y-1.5">
                          <div className="text-xs font-bold text-amber-700 dark:text-amber-300">勾选计算题采分点（共 13 分）：</div>
                          {q.rubricPoints.map((r, rIdx) => {
                            const checked = Boolean(subjectiveScores.calcScores[q.id]?.[rIdx]);
                            return (
                              <button
                                key={rIdx}
                                type="button"
                                onClick={() =>
                                  setSubjectiveScores((prev) => ({
                                    ...prev,
                                    calcScores: {
                                      ...prev.calcScores,
                                      [q.id]: {
                                        ...(prev.calcScores[q.id] || {}),
                                        [rIdx]: !checked,
                                      },
                                    },
                                  }))
                                }
                                className={`w-full text-left px-3 py-1.5 rounded border text-xs flex items-center justify-between gap-2 cursor-pointer ${
                                  checked
                                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                                    : 'border-stone-300/70 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  {checked ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5 rounded border border-stone-400 inline-block" />}
                                  <MathText text={r.point} />
                                </span>
                                <span className="font-mono font-bold text-amber-700 shrink-0">+{r.score}分</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Section 5: Comprehensive Analysis (1 * 15 = 15) */}
            <div id="sec-comp">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-purple-700 dark:text-purple-400">五、</span>
                  综合分析题 (共1题，共15分；注重情境理解与逻辑推理)
                </h3>
              </div>

              <div className="space-y-5">
                <div className="font-bold text-sm text-slate-900 dark:text-white">{paper.comprehensive.title}</div>
                <div className="p-4 rounded-lg bg-stone-100/70 dark:bg-stone-900/50 border border-stone-300/70 dark:border-stone-700/70 text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  <MathText text={paper.comprehensive.background} />
                </div>

                {examStatus === 'submitted' && (
                  <div className="p-3.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-xs leading-relaxed text-stone-800 dark:text-stone-200">
                    <span className="font-bold text-indigo-700 dark:text-indigo-300 mr-1">审题切入视角：</span>
                    <MathText text={paper.comprehensive.thinkingApproach} />
                  </div>
                )}

                {paper.comprehensive.subQuestions.map((sq, sIdx) => (
                  <div key={sIdx} className="pb-5 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 space-y-3">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      <span className="font-mono text-purple-700 dark:text-purple-400 mr-1.5">{sq.label}</span>
                      <MathText text={sq.prompt} />
                    </div>

                    <textarea
                      value={answers.comprehensiveSubAnswers[sIdx] || ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          comprehensiveSubAnswers: { ...prev.comprehensiveSubAnswers, [sIdx]: e.target.value },
                        }))
                      }
                      disabled={examStatus === 'submitted'}
                      placeholder={`在此输入第 ${sq.label} 问理解分析逻辑...`}
                      className="w-full h-28 p-3 rounded-lg bg-stone-50/70 dark:bg-stone-900/40 border border-stone-300/80 dark:border-stone-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                    />

                    {examStatus === 'submitted' && (
                      <div className="border-l-2 border-purple-500/60 pl-4 space-y-3">
                        <div className="text-xs font-bold text-purple-700 dark:text-purple-400">参考分析：</div>
                        <MarkdownViewer content={sq.sampleAnswer} maskKeywords={false} />
                        <div className="pt-2 border-t border-dashed border-stone-300/60 dark:border-stone-700/60 space-y-1.5">
                          <div className="text-xs font-bold text-amber-700 dark:text-amber-300">勾选小问采分点（共 {sq.points} 分）：</div>
                          {sq.rubricPoints.map((r, rIdx) => {
                            const checked = Boolean(subjectiveScores.compSubScores[sIdx]?.[rIdx]);
                            return (
                              <button
                                key={rIdx}
                                type="button"
                                onClick={() =>
                                  setSubjectiveScores((prev) => ({
                                    ...prev,
                                    compSubScores: {
                                      ...prev.compSubScores,
                                      [sIdx]: {
                                        ...(prev.compSubScores[sIdx] || {}),
                                        [rIdx]: !checked,
                                      },
                                    },
                                  }))
                                }
                                className={`w-full text-left px-3 py-1.5 rounded border text-xs flex items-center justify-between gap-2 cursor-pointer ${
                                  checked
                                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                                    : 'border-stone-300/70 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  {checked ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3.5 h-3.5 rounded border border-stone-400 inline-block" />}
                                  <MathText text={r.point} />
                                </span>
                                <span className="font-mono font-bold text-amber-700 shrink-0">+{r.score}分</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {submitConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-stone-300 dark:border-stone-700 max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold">
              <AlertTriangle className="w-5 h-5" />
              <span>确认交卷并开启评分？</span>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              交卷后将停止倒计时并自动判出单选题（30分）与判断题（15分）成绩，简答、计算与综合分析题将展开原理直觉与采分点供自评核分。
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSubmitConfirmOpen(false)}
                className="px-4 py-2 rounded-md text-xs font-bold border border-stone-300 dark:border-stone-700 cursor-pointer"
              >
                继续作答
              </button>
              <button
                type="button"
                onClick={confirmSubmitExam}
                className="px-4 py-2 rounded-md text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              >
                确认交卷
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
