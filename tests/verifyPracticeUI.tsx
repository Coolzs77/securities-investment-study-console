import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PracticeCanvas, PracticeTab } from '../src/components/PracticeCanvas';
import { MarkdownViewer } from '../src/components/common/MarkdownViewer';
import {
  singleChoiceQuestions,
  trueFalseQuestions,
  shortAnswerQuestions,
  calculationQuestions,
  comprehensiveQuestions,
} from '../src/data/examData';
import { recitationQuestions } from '../src/data/recitation';

const tabs: PracticeTab[] = ['choice', 'tf', 'short', 'calc', 'comp'];

console.log('=== SSR Render Verification for PracticeCanvas (5-tab) & MarkdownViewer ===');

for (const tab of tabs) {
  const html = renderToStaticMarkup(
    <PracticeCanvas
      singleChoices={singleChoiceQuestions}
      trueFalseList={trueFalseQuestions}
      shortAnswers={shortAnswerQuestions}
      calculations={calculationQuestions}
      comprehensiveList={comprehensiveQuestions}
      choiceMemorized={[1]}
      onToggleChoiceMemorized={() => {}}
      activePracticeTab={tab}
    />
  );
  if (!html || html.length < 200) {
    console.error(`[FAIL] PracticeCanvas SSR empty for tab=${tab}`);
    process.exit(1);
  }
  if (tab === 'tf' && (!html.includes('正确') || !html.includes('错误'))) {
    console.error(`[FAIL] PracticeCanvas tf tab missing 判断选项`);
    process.exit(1);
  }
  if (tab === 'calc' && (!html.includes('允许携带计算器') || !html.includes('底层逻辑直觉'))) {
    console.error(`[FAIL] PracticeCanvas calc tab missing calculator notice or intuition block`);
    process.exit(1);
  }
  if (tab === 'comp' && !html.includes('审题切入视角')) {
    console.error(`[FAIL] PracticeCanvas comp tab missing 审题切入视角 block`);
    process.exit(1);
  }
  if (html.includes('名词解释')) {
    console.error(`[FAIL] PracticeCanvas still contains obsolete 名词解释 text in tab=${tab}`);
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
