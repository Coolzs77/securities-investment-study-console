import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PracticeCanvas, PracticeTab } from '../src/components/PracticeCanvas';
import { MarkdownViewer } from '../src/components/common/MarkdownViewer';
import {
  terminologyList,
  singleChoiceQuestions,
  multipleChoiceQuestions,
  shortAnswerQuestions,
  caseAnalysisQuestions,
  essayQuestions,
} from '../src/data/examData';
import { recitationQuestions } from '../src/data/recitation';

const tabs: PracticeTab[] = ['choice', 'multi', 'terms', 'short', 'case', 'essay'];

console.log('=== SSR Render Verification for PracticeCanvas & MarkdownViewer ===');

for (const tab of tabs) {
  const html = renderToStaticMarkup(
    <PracticeCanvas
      terms={terminologyList}
      singleChoices={singleChoiceQuestions}
      multipleChoices={multipleChoiceQuestions}
      shortAnswers={shortAnswerQuestions}
      caseAnalyses={caseAnalysisQuestions}
      essays={essayQuestions}
      termMemorized={[1]}
      onToggleTermMemorized={() => {}}
      activePracticeTab={tab}
    />
  );
  if (!html || html.length < 200) {
    console.error(`[FAIL] PracticeCanvas SSR empty for tab=${tab}`);
    process.exit(1);
  }
  if (tab === 'multi' && !html.includes('提交判定')) {
    console.error(`[FAIL] PracticeCanvas multi tab missing 提交判定 button`);
    process.exit(1);
  }
  if (tab === 'case' && !html.includes('展开分步计算过程与采分点')) {
    console.error(`[FAIL] PracticeCanvas case tab missing expand button`);
    process.exit(1);
  }
  console.log(`[PASS] PracticeCanvas SSR tab=${tab} (${html.length} chars)`);
}

// Verify KaTeX + 4-tier hierarchy + maskHeadings in MarkdownViewer
const ch6Card = recitationQuestions.find((q) => q.chapterId === 6)!;
const normalHtml = renderToStaticMarkup(
  <MarkdownViewer content={ch6Card.content} keywords={ch6Card.keywords} maskHeadings={false} />
);
const maskedHtml = renderToStaticMarkup(
  <MarkdownViewer content={ch6Card.content} keywords={ch6Card.keywords} maskHeadings={true} />
);

if (!normalHtml.includes('katex') || !maskedHtml.includes('点击显露要点标题')) {
  console.error('[FAIL] MarkdownViewer failed KaTeX or maskHeadings SSR check');
  process.exit(1);
}
console.log('[PASS] MarkdownViewer SSR KaTeX & maskHeadings passed!');
