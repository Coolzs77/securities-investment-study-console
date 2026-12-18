import { recitationQuestions } from '../src/data/recitation';
import { homeworkQuestions } from '../src/data/homework';
import {
  singleChoiceQuestions,
  trueFalseQuestions,
  shortAnswerQuestions,
  calculationQuestions,
  comprehensiveQuestions,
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

console.log('=== 《证券投资学》题库真实性、分值对齐与数学语法审计 ===');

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

for (const sc of singleChoiceQuestions) {
  if (!sc.stem.trim() || !sc.rationale.trim()) fail(`SingleChoice #${sc.id} empty stem/rationale`);
  if (sc.points !== 1.5) fail(`SingleChoice #${sc.id} points (${sc.points}) != 1.5`);
  if (!['A', 'B', 'C', 'D'].includes(sc.correctKey)) fail(`SingleChoice #${sc.id} invalid correctKey ${sc.correctKey}`);
  for (const k of ['A', 'B', 'C', 'D'] as const) {
    if (!sc.options[k]?.trim()) fail(`SingleChoice #${sc.id} missing option ${k}`);
  }
  checkBalancedMath(
    `SingleChoice #${sc.id}`,
    `${sc.stem} ${sc.options.A} ${sc.options.B} ${sc.options.C} ${sc.options.D} ${sc.rationale}`
  );
}

for (const tf of trueFalseQuestions) {
  if (!tf.statement.trim() || !tf.explanation.trim()) fail(`TrueFalse #${tf.id} empty statement/explanation`);
  if (tf.points !== 1.5) fail(`TrueFalse #${tf.id} points (${tf.points}) != 1.5`);
  if (typeof tf.isCorrect !== 'boolean') fail(`TrueFalse #${tf.id} isCorrect must be boolean`);
  checkBalancedMath(`TrueFalse #${tf.id}`, `${tf.statement}\n${tf.explanation}`);
}

for (const sa of shortAnswerQuestions) {
  if (!sa.question.trim() || !sa.sampleAnswer.trim()) fail(`ShortAnswer #${sa.id} empty`);
  if (sa.totalPoints !== 7) fail(`ShortAnswer #${sa.id} totalPoints (${sa.totalPoints}) != 7`);
  const rubricSum = sa.rubricPoints.reduce((s, r) => s + r.score, 0);
  if (Math.abs(rubricSum - sa.totalPoints) > 0.01) {
    fail(`ShortAnswer #${sa.id} rubric sum (${rubricSum}) != totalPoints (${sa.totalPoints})`);
  }
  checkBalancedMath(`ShortAnswer #${sa.id}`, `${sa.question}\n${sa.sampleAnswer}`);
}

for (const calc of calculationQuestions) {
  if (!calc.title.trim() || !calc.question.trim() || !calc.sampleAnswer.trim()) {
    fail(`Calculation #${calc.id} empty title/question/sampleAnswer`);
  }
  if (!calc.intuition.trim() || !calc.calculatorTip.trim()) {
    fail(`Calculation #${calc.id} missing comprehension intuition or calculatorTip`);
  }
  if (calc.totalPoints !== 13) fail(`Calculation #${calc.id} totalPoints (${calc.totalPoints}) != 13`);
  const rubricSum = calc.rubricPoints.reduce((s, r) => s + r.score, 0);
  if (Math.abs(rubricSum - calc.totalPoints) > 0.01) {
    fail(`Calculation #${calc.id} rubric sum (${rubricSum}) != totalPoints (${calc.totalPoints})`);
  }
  checkBalancedMath(
    `Calculation #${calc.id}`,
    `${calc.title}\n${calc.question}\n${calc.intuition}\n${calc.calculatorTip}\n${calc.sampleAnswer}`
  );
}

for (const comp of comprehensiveQuestions) {
  if (!comp.title.trim() || !comp.background.trim() || !comp.thinkingApproach.trim()) {
    fail(`Comprehensive #${comp.id} empty title/background/thinkingApproach`);
  }
  if (comp.totalPoints !== 15) fail(`Comprehensive #${comp.id} totalPoints (${comp.totalPoints}) != 15`);
  const subSum = comp.subQuestions.reduce((s, sq) => s + sq.points, 0);
  if (subSum !== comp.totalPoints) {
    fail(`Comprehensive #${comp.id} subQuestions sum (${subSum}) != totalPoints (${comp.totalPoints})`);
  }
  comp.subQuestions.forEach((sq, i) => {
    const rSum = sq.rubricPoints.reduce((s, r) => s + r.score, 0);
    if (Math.abs(rSum - sq.points) > 0.01) {
      fail(`Comprehensive #${comp.id} sub(${i + 1}) rubric sum (${rSum}) != points (${sq.points})`);
    }
    checkBalancedMath(`Comprehensive #${comp.id} sub(${i + 1})`, `${sq.prompt}\n${sq.sampleAnswer}`);
  });
  checkBalancedMath(`Comprehensive #${comp.id}`, `${comp.title}\n${comp.background}\n${comp.thinkingApproach}`);
}

if (errors > 0) {
  console.error(`\n[AUDIT RESULT] FAILED with ${errors} error(s).`);
  process.exit(1);
}

console.log(
  `[AUDIT PASS] Verified: Recitation=${recitationQuestions.length}, Homework=${homeworkQuestions.length}, SingleChoice=${singleChoiceQuestions.length}, TrueFalse=${trueFalseQuestions.length}, ShortAnswer=${shortAnswerQuestions.length}, Calculation=${calculationQuestions.length}, Comprehensive=${comprehensiveQuestions.length}. 0 errors.`
);
