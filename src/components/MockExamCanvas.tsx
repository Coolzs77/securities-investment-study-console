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
  CheckSquare,
  Square,
} from 'lucide-react';
import {
  ExamPaper,
  ExamUserAnswers,
  SingleChoiceQuestion,
  MultipleChoiceQuestion,
  ShortAnswerQuestion,
  CaseAnalysisQuestion,
  EssayQuestion,
} from '../data/types';
import { generateMockExamPaper } from '../data/examData';

interface MockExamCanvasProps {
  singleChoicesBank: SingleChoiceQuestion[];
  multipleChoicesBank: MultipleChoiceQuestion[];
  shortAnswersBank: ShortAnswerQuestion[];
  caseAnalysesBank: CaseAnalysisQuestion[];
  essaysBank: EssayQuestion[];
  onFinishExam?: (record: any) => void;
}

const MOCK_EXAM_DRAFT_KEY = 'sec_inv_mock_exam_draft';

function loadMockExamDraft(): {
  examStatus: 'idle' | 'testing' | 'submitted';
  timeLeft: number;
  paper: ExamPaper | null;
  answers: ExamUserAnswers;
  subjectiveScores: {
    shortAnswerScores: Record<number, Record<number, boolean>>;
    caseSubScores: Record<number, Record<number, boolean>>;
    essayScores: { theory: number; mechanism: number; practice: number; conclusion: number };
  };
} | null {
  try {
    const raw = localStorage.getItem(MOCK_EXAM_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.paper &&
      Array.isArray(parsed.paper.multipleChoices) &&
      parsed.paper.caseAnalysis &&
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
      multipleChoices: {},
      shortAnswers: {},
      caseSubAnswers: {},
      essay: {},
    }
  );

  const [subjectiveScores, setSubjectiveScores] = useState<{
    shortAnswerScores: Record<number, Record<number, boolean>>;
    caseSubScores: Record<number, Record<number, boolean>>;
    essayScores: { theory: number; mechanism: number; practice: number; conclusion: number };
  }>(
    initialDraft?.subjectiveScores || {
      shortAnswerScores: {},
      caseSubScores: {},
      essayScores: { theory: 0, mechanism: 0, practice: 0, conclusion: 0 },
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

  const startNewPaper = (mode: 'random' | '2022-core' = 'random') => {
    const newPaper = generateMockExamPaper(mode);
    setPaper(newPaper);
    setTimeLeft(120 * 60);
    setTimerRunning(true);
    setAnswers({
      singleChoices: {},
      multipleChoices: {},
      shortAnswers: {},
      caseSubAnswers: {},
      essay: {},
    });
    setSubjectiveScores({
      shortAnswerScores: {},
      caseSubScores: {},
      essayScores: { theory: 0, mechanism: 0, practice: 0, conclusion: 0 },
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

    // 1. Single Choice (20 * 1 = 20)
    let singleScore = 0;
    paper.singleChoices.forEach((q) => {
      if (answers.singleChoices[q.id] === q.correctKey) singleScore += 1;
    });

    // 2. Multiple Choice (10 * 2 = 20, exact match required)
    let multiScore = 0;
    paper.multipleChoices.forEach((q) => {
      const userSel = answers.multipleChoices[q.id] || [];
      if (
        userSel.length === q.correctKeys.length &&
        [...userSel].sort().join('') === [...q.correctKeys].sort().join('')
      ) {
        multiScore += 2;
      }
    });

    // 3. Short Answers (5 * 5 = 25)
    let shortScore = 0;
    paper.shortAnswers.forEach((q) => {
      const qScores = subjectiveScores.shortAnswerScores[q.id] || {};
      q.rubricPoints.forEach((r, idx) => {
        if (qScores[idx]) shortScore += r.score;
      });
    });

    // 4. Case Analysis (1 * 25 = 25)
    let caseScore = 0;
    paper.caseAnalysis.subQuestions.forEach((sq, sIdx) => {
      const subScores = subjectiveScores.caseSubScores[sIdx] || {};
      sq.rubricPoints.forEach((r, rIdx) => {
        if (subScores[rIdx]) caseScore += r.score;
      });
    });

    // 5. Essay (1 * 10 = 10)
    const essayScore =
      subjectiveScores.essayScores.theory +
      subjectiveScores.essayScores.mechanism +
      subjectiveScores.essayScores.practice +
      subjectiveScores.essayScores.conclusion;

    const total = singleScore + multiScore + shortScore + caseScore + essayScore;

    return {
      singleScore,
      multiScore,
      shortScore,
      caseScore,
      essayScore,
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
          multipleChoiceScore: scoreResults.multiScore,
          shortAnswerScore: scoreResults.shortScore,
          caseAnalysisScore: scoreResults.caseScore,
          essayScore: scoreResults.essayScore,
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
            <p className="text-sm text-stone-600 dark:text-stone-400 max-w-lg mx-auto mb-8">
              120 分钟 · 满分 100 分（严格对齐讲义官方期末考试题型配比）
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 max-w-lg mx-auto mb-8 text-left text-xs border-y border-dashed border-stone-300/80 dark:border-stone-700/80 py-5">
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">一、单项选择题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">20题 · 20分 (每题1分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">二、多项选择题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">10题 · 20分 (每题2分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">三、简答题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">5题 · 25分 (每题5分)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">四、案例分析题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">1题 · 25分 (估值综合)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">五、论述题</span>
                <span className="font-bold text-slate-900 dark:text-slate-100">1题 · 10分 (综合论述)</span>
              </div>
              <div>
                <span className="text-stone-500 dark:text-stone-400 block mb-1">卷面总分</span>
                <span className="font-bold text-amber-700 dark:text-amber-400">合计 100 分</span>
              </div>
            </div>

            <p className="text-xs text-stone-500 dark:text-stone-400 max-w-lg mx-auto mb-6 leading-relaxed">
              试卷涵盖 2022 模拟卷全部原题及第 1–8 章高频核心考点，单选与多选题交卷后自动判分，简答、案例与论述支持按采分点逐项核对自评。
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => startNewPaper('2022-core')}
                className="px-6 py-3 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm transition-colors cursor-pointer"
              >
                生成 2022 模拟精选卷
              </button>
              <button
                type="button"
                onClick={() => startNewPaper('random')}
                className="px-6 py-3 rounded-md border border-amber-600/60 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 font-bold text-sm transition-colors cursor-pointer"
              >
                随机智能组卷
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
      <div className="bg-[var(--paper-surface,#fbf8f1)]/95 dark:bg-[#191815]/95 border-b border-stone-300/70 dark:border-stone-800 px-6 py-3 shrink-0 flex items-center justify-between gap-4 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-stone-500 dark:text-stone-400 font-medium">期末模考倒计时</div>
            <div
              className={`text-xl font-mono font-bold tabular-nums ${
                timeLeft < 15 * 60
                  ? 'text-red-500 animate-pulse'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {formatCountdown(timeLeft)}
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-3 text-xs text-stone-600 dark:text-stone-400 font-medium">
          <span>一·单选(20分)</span>
          <span>二·多选(20分)</span>
          <span>三·简答(25分)</span>
          <span>四·案例(25分)</span>
          <span>五·论述(10分)</span>
        </div>

        <div className="flex items-center gap-2">
          {examStatus === 'testing' ? (
            <button
              type="button"
              onClick={() => setSubmitConfirmOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>交卷评分</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startNewPaper('random')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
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
                    <span className="font-bold">{scoreResults.singleScore} / 20</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 block">二、多选题</span>
                    <span className="font-bold">{scoreResults.multiScore} / 20</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 block">三、简答题</span>
                    <span className="font-bold">{scoreResults.shortScore.toFixed(1)} / 25</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 block">四、案例分析</span>
                    <span className="font-bold">{scoreResults.caseScore.toFixed(1)} / 25</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-500 block">五、论述题</span>
                    <span className="font-bold">{scoreResults.essayScore.toFixed(1)} / 10</span>
                  </div>
                </div>
              </div>
            )}

            {/* Section 1: Single Choice (20 * 1 = 20) */}
            <div id="sec-choice">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400">一、</span>
                  单项选择题 (共20小题，每小题1分，共20分)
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
                                <CheckCircle2 className="w-3.5 h-3.5" /> 回答正确 (+1分)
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

            {/* Section 2: Multiple Choice (10 * 2 = 20) */}
            <div id="sec-multi">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-sky-700 dark:text-sky-400">二、</span>
                  多项选择题 (共10小题，每小题2分，共20分；全选对得2分)
                </h3>
              </div>

              <div className="space-y-6">
                {paper.multipleChoices.map((q, idx) => {
                  const userSel = answers.multipleChoices[q.id] || [];
                  const isExact =
                    userSel.length === q.correctKeys.length &&
                    [...userSel].sort().join('') === [...q.correctKeys].sort().join('');

                  return (
                    <div
                      key={q.id}
                      className="pb-6 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 last:pb-0"
                    >
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                        <span className="font-mono text-sky-700 dark:text-sky-400 mr-1.5">
                          {idx + 1}.
                        </span>
                        <MathText text={q.stem} />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                          const isSelected = userSel.includes(optKey);
                          const isCorOpt = q.correctKeys.includes(optKey);
                          let optStyle =
                            'bg-transparent text-slate-700 dark:text-slate-300 border-stone-300/70 dark:border-stone-700 hover:bg-stone-100/50 dark:hover:bg-stone-800/40';

                          if (examStatus === 'testing') {
                            if (isSelected) optStyle = 'bg-sky-600 text-white font-semibold border-sky-600';
                          } else {
                            if (isCorOpt && isSelected) optStyle = 'bg-emerald-600 text-white font-semibold border-emerald-600';
                            else if (isCorOpt && !isSelected) optStyle = 'bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-500 border-dashed';
                            else if (!isCorOpt && isSelected) optStyle = 'bg-red-600 text-white font-semibold border-red-600';
                          }

                          return (
                            <button
                              key={optKey}
                              type="button"
                              disabled={examStatus === 'submitted'}
                              onClick={() => {
                                setAnswers((prev) => {
                                  const curr = prev.multipleChoices[q.id] || [];
                                  const next = curr.includes(optKey)
                                    ? curr.filter((k) => k !== optKey)
                                    : [...curr, optKey];
                                  return {
                                    ...prev,
                                    multipleChoices: { ...prev.multipleChoices, [q.id]: next },
                                  };
                                });
                              }}
                              className={`text-left px-3 py-2 rounded-md border transition flex items-start gap-2 cursor-pointer ${optStyle}`}
                            >
                              <span className="mt-0.5 shrink-0">
                                {isSelected ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5 opacity-60" />}
                              </span>
                              <span className="font-mono font-bold">{optKey}.</span>
                              <span className="flex-1"><MathText text={q.options[optKey]} /></span>
                            </button>
                          );
                        })}
                      </div>

                      {examStatus === 'submitted' && (
                        <div className="mt-3 text-xs text-stone-600 dark:text-stone-400 space-y-1">
                          <div className="font-bold">
                            {isExact ? (
                              <span className="text-emerald-600 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> 回答完全正确 (+2分)
                              </span>
                            ) : (
                              <span className="text-red-500 flex items-center gap-1">
                                <XCircle className="w-3.5 h-3.5" /> 正确答案：{q.correctKeys.join('')}（你选择了 {userSel.sort().join('') || '未选'}）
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

            {/* Section 3: Short Answers (5 * 5 = 25) */}
            <div id="sec-short">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">三、</span>
                  简答题 (共5小题，每小题5分，共25分)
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
                      <MathText text={q.question} /> <span className="font-mono text-xs text-amber-700">({q.totalPoints}分)</span>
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
                      placeholder="在此输入简答题要点..."
                      className="w-full h-24 p-3 rounded-lg bg-stone-50/70 dark:bg-stone-900/40 border border-stone-300/80 dark:border-stone-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />

                    {examStatus === 'submitted' && (
                      <div className="border-l-2 border-emerald-500/60 pl-4 space-y-3">
                        <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">参考答案：</div>
                        <MarkdownViewer content={q.sampleAnswer} maskKeywords={false} />
                        <div className="pt-2 border-t border-dashed border-stone-300/60 dark:border-stone-700/60 space-y-1.5">
                          <div className="text-xs font-bold text-amber-700 dark:text-amber-300">勾选已答出的采分点：</div>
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

            {/* Section 4: Case Analysis (1 * 25 = 25) */}
            <div id="sec-case">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-400">四、</span>
                  案例分析题 (共1大题，共25分)
                </h3>
              </div>

              <div className="space-y-5">
                <div className="font-bold text-sm text-slate-900 dark:text-white">{paper.caseAnalysis.title}</div>
                <div className="p-4 rounded-lg bg-stone-100/70 dark:bg-stone-900/50 border border-stone-300/70 dark:border-stone-700/70 text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  <MathText text={paper.caseAnalysis.background} />
                </div>

                {paper.caseAnalysis.subQuestions.map((sq, sIdx) => (
                  <div key={sIdx} className="pb-5 border-b border-dashed border-stone-300/70 dark:border-stone-700/70 last:border-b-0 space-y-3">
                    <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      <span className="font-mono text-amber-700 dark:text-amber-400 mr-1.5">{sq.label}</span>
                      <MathText text={sq.prompt} />
                    </div>

                    <textarea
                      value={answers.caseSubAnswers[sIdx] || ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          caseSubAnswers: { ...prev.caseSubAnswers, [sIdx]: e.target.value },
                        }))
                      }
                      disabled={examStatus === 'submitted'}
                      placeholder={`在此输入第 ${sq.label} 问分析与计算过程...`}
                      className="w-full h-28 p-3 rounded-lg bg-stone-50/70 dark:bg-stone-900/40 border border-stone-300/80 dark:border-stone-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    />

                    {examStatus === 'submitted' && (
                      <div className="border-l-2 border-amber-500/60 pl-4 space-y-3">
                        <div className="text-xs font-bold text-amber-700 dark:text-amber-400">参考分步解答：</div>
                        <MarkdownViewer content={sq.sampleAnswer} maskKeywords={false} />
                        <div className="pt-2 border-t border-dashed border-stone-300/60 dark:border-stone-700/60 space-y-1.5">
                          <div className="text-xs font-bold text-amber-700 dark:text-amber-300">勾选小问采分点（共 {sq.points} 分）：</div>
                          {sq.rubricPoints.map((r, rIdx) => {
                            const checked = Boolean(subjectiveScores.caseSubScores[sIdx]?.[rIdx]);
                            return (
                              <button
                                key={rIdx}
                                type="button"
                                onClick={() =>
                                  setSubjectiveScores((prev) => ({
                                    ...prev,
                                    caseSubScores: {
                                      ...prev.caseSubScores,
                                      [sIdx]: {
                                        ...(prev.caseSubScores[sIdx] || {}),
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

            {/* Section 5: Essay (1 * 10 = 10) */}
            <div id="sec-essay">
              <div className="flex items-center justify-between mb-5 pb-2.5 border-b-2 border-double border-stone-400/70 dark:border-stone-600/70">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono font-bold text-purple-700 dark:text-purple-400">五、</span>
                  论述题 (共1题，共10分)
                </h3>
              </div>

              <div className="space-y-4">
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  <MathText text={paper.essay.question} />
                </div>

                <textarea
                  value={answers.essay[paper.essay.id] || ''}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      essay: { ...prev.essay, [paper.essay.id]: e.target.value },
                    }))
                  }
                  disabled={examStatus === 'submitted'}
                  placeholder="在此组织论述框架与核心论点..."
                  className="w-full h-36 p-3 rounded-lg bg-stone-50/70 dark:bg-stone-900/40 border border-stone-300/80 dark:border-stone-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                />

                {examStatus === 'submitted' && (
                  <div className="border-l-2 border-purple-500/60 pl-4 space-y-4">
                    <div className="text-xs font-bold text-purple-700 dark:text-purple-400">参考论述要点：</div>
                    <MarkdownViewer content={paper.essay.sampleAnswer} maskKeywords={false} />

                    <div className="pt-3 border-t border-dashed border-stone-300/60 dark:border-stone-700/60 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {(['theory', 'mechanism', 'practice', 'conclusion'] as const).map((dim, idx) => {
                        const labels = ['一、理论基础', '二、机制对比', '三、适用范围', '四、结论对策'];
                        const max = paper.essay.rubric[dim].score;
                        return (
                          <div key={dim} className="p-3 rounded-lg border border-stone-300/70 dark:border-stone-700/70 space-y-2">
                            <div className="flex items-center justify-between font-bold">
                              <span>{labels[idx]}（满分 {max} 分）</span>
                              <select
                                value={subjectiveScores.essayScores[dim]}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value);
                                  setSubjectiveScores((prev) => ({
                                    ...prev,
                                    essayScores: { ...prev.essayScores, [dim]: val },
                                  }));
                                }}
                                className="px-2 py-1 rounded bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 font-mono"
                              >
                                <option value="0">0分</option>
                                {Array.from({ length: max }, (_, k) => k + 1).map((v) => (
                                  <option key={v} value={v}>
                                    {v}分
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="text-stone-600 dark:text-stone-400">{paper.essay.rubric[dim].desc}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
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
              交卷后将停止倒计时并自动判出单选题与多选题分数，简答、案例分析与论述题将展开采分点供自评核分。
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
