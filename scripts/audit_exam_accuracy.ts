import { recitationQuestions } from '../src/data/recitation';
import { homeworkQuestions } from '../src/data/homework';
import {
  terminologyList,
  singleChoiceQuestions,
  multipleChoiceQuestions,
  shortAnswerQuestions,
  caseAnalysisQuestions,
  essayQuestions,
} from '../src/data/examData';

let errors = 0;

function fail(msg: string) {
  console.error(`[AUDIT FAIL] ${msg}`);
  errors++;
}

function checkBalancedMath(label: string, text: string) {
  const doubleMatches = text.match(/\$\$/g);
  if (doubleMatches && doubleMatches.length % 2 !== 0) {
    fail(`${label}: Unbalanced $$ math delimiters (count=${doubleMatches.length})`);
  }
  const forbidden = ['主动ETF', '实验报告'];
  for (const f of forbidden) {
    if (text.includes(f)) {
      fail(`${label}: Contains excluded source reference "${f}"`);
    }
  }
}

console.log('=== 《证券投资学》题库真实性与数学语法审计 ===');

for (const q of recitationQuestions) {
  if (!q.title.trim() || !q.content.trim()) fail(`Recitation #${q.id} empty title/content`);
  if (q.chapterId < 1 || q.chapterId > 8) fail(`Recitation #${q.id} invalid chapterId ${q.chapterId}`);
  checkBalancedMath(`Recitation #${q.id}`, `${q.title}\n${q.content}`);
}

for (const h of homeworkQuestions) {
  if (!h.question.trim() || !h.answer.trim()) fail(`Homework #${h.id} empty question/answer`);
  if (!h.keywords || h.keywords.length < 3) fail(`Homework #${h.id} has < 3 keywords`);
  checkBalancedMath(`Homework #${h.id}`, `${h.question}\n${h.answer}`);
}

for (const t of terminologyList) {
  if (!t.term.trim() || !t.definition.trim()) fail(`Term #${t.id} empty term/definition`);
  checkBalancedMath(`Term #${t.id}`, `${t.term}\n${t.definition}`);
}

for (const sc of singleChoiceQuestions) {
  if (!sc.stem.trim() || !sc.rationale.trim()) fail(`SingleChoice #${sc.id} empty stem/rationale`);
  if (!['A', 'B', 'C', 'D'].includes(sc.correctKey)) fail(`SingleChoice #${sc.id} invalid correctKey ${sc.correctKey}`);
  for (const k of ['A', 'B', 'C', 'D'] as const) {
    if (!sc.options[k]?.trim()) fail(`SingleChoice #${sc.id} missing option ${k}`);
  }
  checkBalancedMath(`SingleChoice #${sc.id}`, `${sc.stem} ${sc.options.A} ${sc.options.B} ${sc.options.C} ${sc.options.D} ${sc.rationale}`);
}

for (const mc of multipleChoiceQuestions) {
  if (!mc.stem.trim() || !mc.rationale.trim()) fail(`MultiChoice #${mc.id} empty stem/rationale`);
  if (!Array.isArray(mc.correctKeys) || mc.correctKeys.length < 2) {
    fail(`MultiChoice #${mc.id} must have >= 2 correctKeys`);
  }
  const uniq = new Set(mc.correctKeys);
  if (uniq.size !== mc.correctKeys.length) fail(`MultiChoice #${mc.id} duplicate correctKeys`);
  for (const k of mc.correctKeys) {
    if (!['A', 'B', 'C', 'D'].includes(k)) fail(`MultiChoice #${mc.id} invalid key ${k}`);
  }
  checkBalancedMath(`MultiChoice #${mc.id}`, `${mc.stem} ${mc.options.A} ${mc.options.B} ${mc.options.C} ${mc.options.D} ${mc.rationale}`);
}

for (const sa of shortAnswerQuestions) {
  if (!sa.question.trim() || !sa.sampleAnswer.trim()) fail(`ShortAnswer #${sa.id} empty`);
  const rubricSum = sa.rubricPoints.reduce((s, r) => s + r.score, 0);
  if (Math.abs(rubricSum - sa.totalPoints) > 0.01) {
    fail(`ShortAnswer #${sa.id} rubric sum (${rubricSum}) != totalPoints (${sa.totalPoints})`);
  }
  checkBalancedMath(`ShortAnswer #${sa.id}`, `${sa.question}\n${sa.sampleAnswer}`);
}

for (const ca of caseAnalysisQuestions) {
  if (!ca.title.trim() || !ca.background.trim()) fail(`Case #${ca.id} empty`);
  const subSum = ca.subQuestions.reduce((s, sq) => s + sq.points, 0);
  if (subSum !== ca.totalPoints || ca.totalPoints !== 25) {
    fail(`Case #${ca.id} subQuestions sum (${subSum}) != totalPoints (${ca.totalPoints}) or != 25`);
  }
  ca.subQuestions.forEach((sq, i) => {
    const rSum = sq.rubricPoints.reduce((s, r) => s + r.score, 0);
    if (Math.abs(rSum - sq.points) > 0.01) {
      fail(`Case #${ca.id} sub(${i + 1}) rubric sum (${rSum}) != points (${sq.points})`);
    }
    checkBalancedMath(`Case #${ca.id} sub(${i + 1})`, `${sq.prompt}\n${sq.sampleAnswer}`);
  });
}

for (const es of essayQuestions) {
  if (!es.question.trim() || !es.sampleAnswer.trim()) fail(`Essay #${es.id} empty`);
  const dimSum =
    es.rubric.theory.score +
    es.rubric.mechanism.score +
    es.rubric.practice.score +
    es.rubric.conclusion.score;
  if (dimSum !== es.totalPoints || es.totalPoints !== 10) {
    fail(`Essay #${es.id} rubric sum (${dimSum}) != totalPoints (${es.totalPoints}) or != 10`);
  }
  checkBalancedMath(`Essay #${es.id}`, `${es.question}\n${es.sampleAnswer}`);
}

if (errors > 0) {
  console.error(`\n[AUDIT RESULT] FAILED with ${errors} error(s).`);
  process.exit(1);
}

console.log(
  `[AUDIT PASS] Verified: Recitation=${recitationQuestions.length}, Homework=${homeworkQuestions.length}, Terms=${terminologyList.length}, SingleChoice=${singleChoiceQuestions.length}, MultiChoice=${multipleChoiceQuestions.length}, ShortAnswer=${shortAnswerQuestions.length}, Case=${caseAnalysisQuestions.length}, Essay=${essayQuestions.length}. 0 errors.`
);
