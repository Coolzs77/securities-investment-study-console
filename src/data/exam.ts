// 《证券投资学》专项题库与模拟组卷聚合导出模块（最新5大题型）
import * as examData from './examData';
export * from './examData';

export const singleChoiceBank = examData.singleChoiceQuestions;
export const trueFalseBank = examData.trueFalseQuestions;
export const shortAnswerBank = examData.shortAnswerQuestions;
export const calculationBank = examData.calculationQuestions;
export const comprehensiveBank = examData.comprehensiveQuestions;
export const generateExamPaper = examData.generateMockExamPaper;

export const examQuestionBank = {
  singleChoices: examData.singleChoiceQuestions,
  trueFalse: examData.trueFalseQuestions,
  shortAnswers: examData.shortAnswerQuestions,
  calculations: examData.calculationQuestions,
  comprehensive: examData.comprehensiveQuestions,
};

export default examData;
