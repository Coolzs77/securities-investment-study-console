import { ExamPaper } from './types';
import { singleChoiceQuestions } from './singleChoiceBank';
import { trueFalseQuestions } from './trueFalseBank';
import { shortAnswerQuestions } from './subjectiveBank';
import { calculationQuestions } from './calculationBank';
import { comprehensiveQuestions } from './comprehensiveBank';

export {
  singleChoiceQuestions,
  trueFalseQuestions,
  shortAnswerQuestions,
  calculationQuestions,
  comprehensiveQuestions,
};

function pickRandom<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

/**
 * 按最新期末考试题型配比生成 100 分标准模考试卷（允许携带计算器）：
 * 单选 20×1.5=30 + 判断 10×1.5=15 + 简答 2×7=14 + 计算 2×13=26 + 综合分析 1×15=15 = 100 分
 */
export function generateMockExamPaper(mode: 'random' | 'core' = 'random'): ExamPaper {
  if (mode === 'core') {
    const singleChoices = [
      ...singleChoiceQuestions.slice(0, 10),
      ...pickRandom(singleChoiceQuestions.slice(10), 10),
    ];
    const trueFalse = [
      ...trueFalseQuestions.filter((q) => q.chapterId === 6).slice(0, 4),
      ...pickRandom(trueFalseQuestions.filter((q) => q.chapterId !== 6), 6),
    ];
    const shortAnswers = pickRandom(shortAnswerQuestions.slice(0, 5), 2).map((q) => ({
      ...q,
      totalPoints: 7,
    }));
    // 精选第6章核心估值计算 2 题（确保计算题重理解与估值实操）
    const ch6Calcs = calculationQuestions.filter((q) => q.chapterId === 6);
    const calculations = pickRandom(ch6Calcs, 2).map((q) => ({ ...q, totalPoints: 13 }));
    const comprehensive = comprehensiveQuestions[0];

    return {
      id: `sec-exam-core-${Date.now()}`,
      createdAt: Date.now(),
      durationMinutes: 120,
      singleChoices,
      trueFalse,
      shortAnswers,
      calculations,
      comprehensive,
      totalPoints: 100,
    };
  }

  return {
    id: `sec-exam-${Date.now()}`,
    createdAt: Date.now(),
    durationMinutes: 120,
    singleChoices: pickRandom(singleChoiceQuestions, 20),
    trueFalse: pickRandom(trueFalseQuestions, 10),
    shortAnswers: pickRandom(shortAnswerQuestions, 2).map((q) => ({ ...q, totalPoints: 7 })),
    calculations: pickRandom(calculationQuestions, 2).map((q) => ({ ...q, totalPoints: 13 })),
    comprehensive: pickRandom(comprehensiveQuestions, 1)[0],
    totalPoints: 100,
  };
}
