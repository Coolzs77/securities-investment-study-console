import { chaptersMeta } from '../src/data/chapters';
import { recitationQuestions } from '../src/data/recitation';
import { homeworkQuestions } from '../src/data/homework';
import {
  terminologyList,
  singleChoiceQuestions,
  multipleChoiceQuestions,
  shortAnswerQuestions,
  caseAnalysisQuestions,
  essayQuestions,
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

console.log('=== Verify 《证券投资学》 Data Integrity ===');

assert(chaptersMeta.length === 8, `8 chapters defined (got ${chaptersMeta.length})`);
assert(recitationQuestions.length >= 60, `Recitation questions count >= 60 (got ${recitationQuestions.length})`);

recitationQuestions.forEach((q, idx) => {
  if (q.id !== idx + 1) {
    assert(false, `Recitation ID continuous at index ${idx}: expected ${idx + 1}, got ${q.id}`);
  }
});
assert(true, `All ${recitationQuestions.length} recitation IDs are continuous 1..${recitationQuestions.length}`);

const chSum = chaptersMeta.reduce((s, c) => s + c.totalQuestions, 0);
assert(chSum === recitationQuestions.length, `Chapter sums (${chSum}) === recitationQuestions.length (${recitationQuestions.length})`);

const ch6Hw = homeworkQuestions.filter((h) => h.chapterId === 6).length;
assert(homeworkQuestions.length >= 12 && ch6Hw >= 6, `Case & Valuation Study bank (${homeworkQuestions.length} items) heavily covers Ch6 (${ch6Hw} items)`);

assert(terminologyList.length === 38, `All 38 terminology items from Handout P27-P28 present (got ${terminologyList.length})`);
assert(singleChoiceQuestions.length === 50, `Single choice count === 50 (got ${singleChoiceQuestions.length})`);
assert(multipleChoiceQuestions.length === 30, `Multiple choice count === 30 (got ${multipleChoiceQuestions.length})`);
assert(shortAnswerQuestions.length === 20, `Short answer count === 20 (got ${shortAnswerQuestions.length})`);
assert(caseAnalysisQuestions.length === 6, `Case analysis count === 6 (got ${caseAnalysisQuestions.length})`);
assert(essayQuestions.length === 6, `Essay count === 6 (got ${essayQuestions.length})`);

for (const mode of ['2022-core', 'random'] as const) {
  const paper = generateMockExamPaper(mode);
  const singlePts = paper.singleChoices.reduce((s, q) => s + q.points, 0);
  const multiPts = paper.multipleChoices.reduce((s, q) => s + q.points, 0);
  const shortPts = paper.shortAnswers.reduce((s, q) => s + q.totalPoints, 0);
  const casePts = paper.caseAnalysis.totalPoints;
  const essayPts = paper.essay.totalPoints;
  const total = singlePts + multiPts + shortPts + casePts + essayPts;
  assert(
    paper.singleChoices.length === 20 &&
      paper.multipleChoices.length === 10 &&
      paper.shortAnswers.length === 5 &&
      total === 100,
    `Mock exam (${mode}): 20*1 + 10*2 + 5*5 + 1*25 + 1*10 = ${total} pts`
  );
}

if (failures > 0) process.exit(1);
console.log('All data integrity assertions passed!');
