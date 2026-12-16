import { homeworkQuestions } from '../src/data/homework';

let failures = 0;

function check(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`[FAIL] ${msg}`);
    failures++;
  }
}

console.log('=== Verify Homework (案例与估值精讲) 4-Tier Hierarchy ===');

for (const q of homeworkQuestions) {
  const lines = q.answer.split('\n');
  const hasIntro = /^(根据课件|根据教材|根据讲义|根据主课件)/.test(lines[0].trim());
  check(hasIntro, `Homework #${q.id} missing Tier 4 source line`);

  const hasGreenSubheading = lines.some((l) => /^\*\（[一二三四五六七八九十]+\）[^*]+\*/.test(l.trim()));
  check(hasGreenSubheading, `Homework #${q.id} missing Tier 1 emerald subheading *（一）...*`);

  const hasIndentedLead = lines.some((l) => /^\s{2}-\s+\*\*[^*]+\*\*/.test(l));
  check(hasIndentedLead, `Homework #${q.id} missing Tier 2 indented bullet   - **...**`);

  const kws = q.keywords || [];
  const matched = kws.filter((k) => q.answer.includes(k));
  check(matched.length >= 3, `Homework #${q.id} has only ${matched.length} matched keywords (< 3)`);
}

if (failures > 0) {
  console.error(`Failed with ${failures} hierarchy issue(s).`);
  process.exit(1);
}
console.log(`[PASS] All ${homeworkQuestions.length} homework items satisfy 4-tier hierarchy and >= 3 matched keywords.`);
