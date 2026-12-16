// 《证券投资学》专项题库与模拟组卷聚合导出模块
import * as examData from './examData';
export * from './examData';

export const termsBank = examData.terminologyList;
export const singleChoiceBank = examData.singleChoiceQuestions;
export const multipleChoiceBank = examData.multipleChoiceQuestions;
export const shortAnswerBank = examData.shortAnswerQuestions;
export const caseAnalysisBank = examData.caseAnalysisQuestions;
export const essayBank = examData.essayQuestions;
export const generateExamPaper = examData.generateMockExamPaper;

export const examQuestionBank = {
  terms: examData.terminologyList,
  singleChoices: examData.singleChoiceQuestions,
  multipleChoices: examData.multipleChoiceQuestions,
  shortAnswers: examData.shortAnswerQuestions,
  caseAnalyses: examData.caseAnalysisQuestions,
  essays: examData.essayQuestions,
};

export default examData;
