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
    'src/data/singleChoiceBank.ts',
    'src/data/trueFalseBank.ts',
    'src/data/subjectiveBank.ts',
    'src/data/calculationBank.ts',
    'src/data/comprehensiveBank.ts',
    'src/data/examData.ts',
    'src/data/keywords.ts',
    'src/hooks/useStudyState.ts',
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
    'src/data/klineGuideSections.ts',
    'src/components/KlineGuideCanvas.tsx',
    'src/App.tsx',
    'src/index.css',
  ];

  for (const file of requiredFiles) {
    assert(fs.existsSync(path.join(ROOT_DIR, file)), `File exists: ${file}`);
  }

  const obsoleteFiles = [
    'src/data/terminology.ts',
    'src/data/multipleChoiceBank.ts',
  ];
  for (const file of obsoleteFiles) {
    assert(!fs.existsSync(path.join(ROOT_DIR, file)), `Obsolete file removed: ${file}`);
  }

  const headerCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/Header.tsx'), 'utf-8');
  assert(headerCode.includes('证券投资学') && !headerCode.includes('国际金融'), 'Header uses 证券投资学 title');
  assert(!/<header[^>]*\bborder-b\b/.test(headerCode), 'Header element has no bottom border (seamless chrome)');
  assert(headerCode.includes('sec-brand-bg') && headerCode.includes('polyline'), 'Header renders K-line trend brand SVG logo');

  assert(fs.existsSync(path.join(ROOT_DIR, 'public/favicon.svg')), 'File exists: public/favicon.svg');
  const htmlCode = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8');
  assert(htmlCode.includes('./favicon.svg') && !htmlCode.includes("rect width='20' height='12'"), 'index.html wires ./favicon.svg without legacy banknote icon');

  const appCode = fs.readFileSync(path.join(ROOT_DIR, 'src/App.tsx'), 'utf-8');
  assert(appCode.includes('sec_inv_nav_state') && !appCode.includes('if_nav_state'), 'App uses sec_inv_* storage keys');
  assert(appCode.includes('<RightSidebar'), 'RightSidebar mounted in App');

  const hookCode = fs.readFileSync(path.join(ROOT_DIR, 'src/hooks/useStudyState.ts'), 'utf-8');
  assert(hookCode.includes('sec_inv_study_state_v2'), 'useStudyState upgraded to v2 key');

  const mdCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/common/MarkdownViewer.tsx'), 'utf-8');
  assert(mdCode.includes('SECURITIES_KEYWORDS') && mdCode.includes('katex'), 'MarkdownViewer uses SECURITIES_KEYWORDS and KaTeX');
  assert(mdCode.includes('根据讲义'), 'MarkdownViewer supports Tier 4 根据讲义 lines');

  const leftCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/LeftSidebar.tsx'), 'utf-8');
  assert(leftCode.includes('案例与估值精讲') && !leftCode.includes('平时作业本'), 'LeftSidebar uses 案例与估值精讲');
  assert(leftCode.includes('K线与技术图解') && leftCode.includes('kline-guide'), 'LeftSidebar includes K线与技术图解 mode');

  const rightCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/RightSidebar.tsx'), 'utf-8');
  assert(!rightCode.includes('terminology') && !rightCode.includes('名词'), 'RightSidebar removed obsolete 名词 tab');
  assert(rightCode.includes("'题号'") && rightCode.includes("'大纲'"), 'RightSidebar keeps 2 tabs (题号 | 大纲)');

  const practiceCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/PracticeCanvas.tsx'), 'utf-8');
  assert(
    practiceCode.includes("'choice'") &&
      practiceCode.includes("'tf'") &&
      practiceCode.includes("'short'") &&
      practiceCode.includes("'calc'") &&
      practiceCode.includes("'comp'") &&
      !practiceCode.includes("'terms'") &&
      !practiceCode.includes("'multi'"),
    'PracticeCanvas has 5 aligned tabs (choice, tf, short, calc, comp) without terms/multi'
  );
  assert(!practiceCode.includes('题)'), 'PracticeCanvas tabs do not contain redundant (N题) counts');

  const mockCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/MockExamCanvas.tsx'), 'utf-8');
  assert(
    mockCode.includes('sec-choice') &&
      mockCode.includes('sec-tf') &&
      mockCode.includes('sec-short') &&
      mockCode.includes('sec-calc') &&
      mockCode.includes('sec-comp'),
    'MockExamCanvas has all 5 official section anchors (sec-choice, sec-tf, sec-short, sec-calc, sec-comp)'
  );
  assert(mockCode.includes('允许携带计算器'), 'MockExamCanvas displays calculator permission notice');

  const cssCode = fs.readFileSync(path.join(ROOT_DIR, 'src/index.css'), 'utf-8');
  assert(cssCode.includes('.paper-canvas::before') && cssCode.includes('.paper-canvas > header'), 'index.css enforces 3-zone SVG texture and header z-index guardrails');

  for (const id of ['overview', 'ch1', 'ch2', 'ch3', 'ch4', 'ch7', 'ch8', 'ch9', 'terms', 'exam']) {
    assert(fs.existsSync(path.join(ROOT_DIR, `public/handbook/sections/${id}.html`)), `Handbook section exists: sections/${id}.html`);
  }
  assert(fs.existsSync(path.join(ROOT_DIR, 'public/handbook/index.html')) && fs.existsSync(path.join(ROOT_DIR, 'public/handbook/handbook-section.css')), 'Handbook index.html and handbook-section.css exist');
  const hbCode = fs.readFileSync(path.join(ROOT_DIR, 'src/components/HandbookCanvas.tsx'), 'utf-8');
  assert(hbCode.includes('HANDBOOK_THEME_SYNC') && hbCode.includes('HANDBOOK_NAV') && hbCode.includes('handbook/sections/') && !hbCode.includes('<select'), 'HandbookCanvas uses sectioned HTML + HANDBOOK_THEME_SYNC/HANDBOOK_NAV with zero native <select>');
  assert(hbCode.includes('import.meta.env?.BASE_URL'), 'HandbookCanvas reads BASE_URL SSR-safely');

  console.log(`\nSummary: ${passedAssertions} passed, ${failedAssertions} failed.`);
  if (failedAssertions > 0) process.exit(1);
}

runTests();
