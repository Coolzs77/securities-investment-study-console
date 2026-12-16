import fs from 'fs';
import path from 'path';

const ROOT_DIR = process.cwd();
let passedAssertions = 0;
let failedAssertions = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passedAssertions++;
  } else {
    console.error(`  [FAIL] ${message}`);
    failedAssertions++;
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('  Securities Investment Study Console - QA Suite    ');
  console.log('====================================================\n');

  const requiredFiles = [
    'src/data/types.ts',
    'src/data/chapters.ts',
    'src/data/recitation.ts',
    'src/data/homework.ts',
    'src/data/terminology.ts',
    'src/data/singleChoiceBank.ts',
    'src/data/multipleChoiceBank.ts',
    'src/data/subjectiveBank.ts',
    'src/data/examData.ts',
    'src/data/keywords.ts',
    'src/services/syncService.ts',
    'src/components/common/MarkdownViewer.tsx',
    'src/components/common/ClayQuestionNav.tsx',
    'src/components/Header.tsx',
    'src/components/LeftSidebar.tsx',
    'src/components/RightSidebar.tsx',
    'src/components/RecitationCanvas.tsx',
    'src/components/HomeworkCanvas.tsx',
    'src/components/PracticeCanvas.tsx',
    'src/components/MockExamCanvas.tsx',
    'src/components/SyncModal.tsx',
    'src/App.tsx',
    'src/index.css',
  ];

  for (const file of requiredFiles) {
    assert(fs.existsSync(path.join(ROOT_DIR, file)), `File exists: ${file}`);
  }

  const headerCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/Header.tsx'), 'utf-8');
  assert(headerCode.includes('证券投资学') && !headerCode.includes('国际金融'), 'Header uses 证券投资学 title');
  assert(!/<header[^>]*\bborder-b\b/.test(headerCode), 'Header element has no bottom border (seamless chrome)');

  const appCode = fs.readFileSync(path.join(ROOT_DIR, 'src/App.tsx'), 'utf-8');
  assert(appCode.includes('sec_inv_nav_state') && !appCode.includes('if_nav_state'), 'App uses sec_inv_* storage keys');
  assert(appCode.includes('<RightSidebar'), 'RightSidebar mounted in App');

  const mdCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/common/MarkdownViewer.tsx'), 'utf-8');
  assert(mdCode.includes('SECURITIES_KEYWORDS') && mdCode.includes('katex'), 'MarkdownViewer uses SECURITIES_KEYWORDS and KaTeX');
  assert(mdCode.includes('根据讲义'), 'MarkdownViewer supports Tier 4 根据讲义 lines');

  const leftCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/LeftSidebar.tsx'), 'utf-8');
  assert(leftCode.includes('案例与估值精讲') && !leftCode.includes('平时作业本'), 'LeftSidebar uses 案例与估值精讲');

  const practiceCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/PracticeCanvas.tsx'), 'utf-8');
  assert(
    practiceCode.includes("'choice'") &&
      practiceCode.includes("'multi'") &&
      practiceCode.includes("'terms'") &&
      practiceCode.includes("'short'") &&
      practiceCode.includes("'case'") &&
      practiceCode.includes("'essay'"),
    'PracticeCanvas has all 6 tabs (choice, multi, terms, short, case, essay)'
  );
  assert(!practiceCode.includes('题)'), 'PracticeCanvas tabs do not contain redundant (N题) counts');

  const mockCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/MockExamCanvas.tsx'), 'utf-8');
  assert(
    mockCode.includes('sec-choice') &&
      mockCode.includes('sec-multi') &&
      mockCode.includes('sec-short') &&
      mockCode.includes('sec-case') &&
      mockCode.includes('sec-essay'),
    'MockExamCanvas has all 5 official section anchors'
  );

  const cssCode = fs.readFileSync(path.join(ROOT_DIR, 'src/index.css'), 'utf-8');
  assert(cssCode.includes('.paper-canvas::before') && cssCode.includes('.paper-canvas > header'), 'index.css enforces 3-zone SVG texture and header z-index guardrails');

  console.log(`\nSummary: ${passedAssertions} passed, ${failedAssertions} failed.`);
  if (failedAssertions > 0) process.exit(1);
}

runTests();
