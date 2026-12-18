import { chaptersMeta } from '../src/data/chapters';
import { recitationQuestions } from '../src/data/recitation';
import { homeworkQuestions } from '../src/data/homework';
import {
  singleChoiceQuestions,
  trueFalseQuestions,
  shortAnswerQuestions,
  calculationQuestions,
  comprehensiveQuestions,
  generateMockExamPaper,
} from '../src/data/examData';

let failures = 0;

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`[FAIL] ${msg}`);
    failures++;
  } else {
    console.log(`[PASS] ${msg}`);
  }
}

console.log('=== Verify 《证券投资学》 Data Integrity (New 100-pt Blueprint) ===');

assert(chaptersMeta.length === 8, `8 chapters defined (got ${chaptersMeta.length})`);
assert(recitationQuestions.length === 67, `Recitation questions count === 67 (got ${recitationQuestions.length})`);

recitationQuestions.forEach((q, idx) => {
  if (q.id !== idx + 1) {
    assert(false, `Recitation ID continuous at index ${idx}: expected ${idx + 1}, got ${q.id}`);
  }
});
assert(true, `All ${recitationQuestions.length} recitation IDs are continuous 1..${recitationQuestions.length}`);

const chSum = chaptersMeta.reduce((s, c) => s + c.totalQuestions, 0);
assert(chSum === recitationQuestions.length, `Chapter sums (${chSum}) === recitationQuestions.length (${recitationQuestions.length})`);

const ch6Hw = homeworkQuestions.filter((h) => h.chapterId === 6).length;
assert(homeworkQuestions.length === 14 && ch6Hw === 8, `Case & Valuation Study bank (${homeworkQuestions.length} items) heavily covers Ch6 (${ch6Hw} items)`);

assert(singleChoiceQuestions.length === 50, `Single choice count === 50 (got ${singleChoiceQuestions.length})`);
assert(trueFalseQuestions.length === 40, `True/False count === 40 (got ${trueFalseQuestions.length})`);
assert(shortAnswerQuestions.length === 20, `Short answer count === 20 (got ${shortAnswerQuestions.length})`);
assert(calculationQuestions.length === 12, `Calculation count === 12 (got ${calculationQuestions.length})`);
assert(comprehensiveQuestions.length === 8, `Comprehensive analysis count === 8 (got ${comprehensiveQuestions.length})`);

for (const mode of ['core', 'random'] as const) {
  const paper = generateMockExamPaper(mode);
  const singlePts = paper.singleChoices.reduce((s, q) => s + q.points, 0);
  const tfPts = paper.trueFalse.reduce((s, q) => s + q.points, 0);
  const shortPts = paper.shortAnswers.reduce((s, q) => s + q.totalPoints, 0);
  const calcPts = paper.calculations.reduce((s, q) => s + q.totalPoints, 0);
  const compPts = paper.comprehensive.totalPoints;
  const total = singlePts + tfPts + shortPts + calcPts + compPts;
  assert(
    paper.singleChoices.length === 20 &&
      singlePts === 30 &&
      paper.trueFalse.length === 10 &&
      tfPts === 15 &&
      paper.shortAnswers.length === 2 &&
      shortPts === 14 &&
      paper.calculations.length === 2 &&
      calcPts === 26 &&
      Boolean(paper.comprehensive) &&
      compPts === 15 &&
      total === 100 &&
      paper.totalPoints === 100,
    `Mock exam (${mode}): 20*1.5(${singlePts}) + 10*1.5(${tfPts}) + 2*7(${shortPts}) + 2*13(${calcPts}) + 1*15(${compPts}) = ${total} pts`
  );
}

if (failures > 0) process.exit(1);
console.log('All data integrity assertions passed!');
