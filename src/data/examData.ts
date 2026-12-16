import { ExamPaper } from './types';
import { terminologyList } from './terminology';
import { singleChoiceQuestions } from './singleChoiceBank';
import { multipleChoiceQuestions } from './multipleChoiceBank';
import { shortAnswerQuestions, caseAnalysisQuestions, essayQuestions } from './subjectiveBank';

export { terminologyList };
export { singleChoiceQuestions };
export { multipleChoiceQuestions };
export { shortAnswerQuestions, caseAnalysisQuestions, essayQuestions };

function pickRandom<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

/**
 * 按讲义第 3 页官方题型分值生成 100 分标准模考试卷：
 * 单选 20×1=20 + 多选 10×2=20 + 简答 5×5=25 + 案例分析 1×25=25 + 论述 1×10=10 = 100 分
 */
export function generateMockExamPaper(mode: 'random' | '2022-core' = 'random'): ExamPaper {
  if (mode === '2022-core') {
    const singleChoices = [
      ...singleChoiceQuestions.slice(0, 10),
      ...pickRandom(singleChoiceQuestions.slice(10), 10),
    ];
    const multipleChoices = multipleChoiceQuestions.slice(0, 10);
    const shortAnswers = shortAnswerQuestions.slice(0, 5).map((q) => ({ ...q, totalPoints: 5 }));
    const caseAnalysis = caseAnalysisQuestions[0];
    const essay = essayQuestions[0];
    return {
      id: `sec-exam-2022-${Date.now()}`,
      createdAt: Date.now(),
      durationMinutes: 120,
      singleChoices,
      multipleChoices,
      shortAnswers,
      caseAnalysis,
      essay,
      totalPoints: 100,
    };
  }

  return {
    id: `sec-exam-${Date.now()}`,
    createdAt: Date.now(),
    durationMinutes: 120,
    singleChoices: pickRandom(singleChoiceQuestions, 20),
    multipleChoices: pickRandom(multipleChoiceQuestions, 10),
    shortAnswers: pickRandom(shortAnswerQuestions, 5).map((q) => ({ ...q, totalPoints: 5 })),
    caseAnalysis: pickRandom(caseAnalysisQuestions, 1)[0],
    essay: pickRandom(essayQuestions, 1)[0],
    totalPoints: 100,
  };
}
