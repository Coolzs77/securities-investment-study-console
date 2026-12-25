import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PracticeCanvas, PracticeTab } from '../src/components/PracticeCanvas';
import { LeftSidebar } from '../src/components/LeftSidebar';
import { SyncModal } from '../src/components/SyncModal';
import { MarkdownViewer } from '../src/components/common/MarkdownViewer';
import { HandbookCanvas } from '../src/components/HandbookCanvas';
import {
  encodeSyncCode,
  decodeSyncCode,
  syncService,
} from '../src/services/syncService';
import {
  singleChoiceQuestions,
  trueFalseQuestions,
  shortAnswerQuestions,
  calculationQuestions,
  comprehensiveQuestions,
} from '../src/data/examData';
import { chaptersMeta } from '../src/data/chapters';
import { recitationQuestions } from '../src/data/recitation';
import { homeworkQuestions } from '../src/data/homework';
import { UserMasteryState } from '../data/types';

function assert(cond: unknown, msg: string) {
  if (!cond) {
    console.error(`[FAIL] ${msg}`);
    process.exit(1);
  }
}

const tabs: PracticeTab[] = ['choice', 'tf', 'short', 'calc', 'comp'];

console.log('=== SSR Render Verification for PracticeCanvas (5-tab), SyncModal, LeftSidebar & MarkdownViewer ===');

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
  assert(html && html.length >= 200, `PracticeCanvas SSR empty for tab=${tab}`);
  assert(!html.includes('<select'), `PracticeCanvas should not render native <select> in tab=${tab}`);
  assert(html.includes('aria-haspopup="listbox"'), `PracticeCanvas missing custom ChapterSelect in tab=${tab}`);
  assert(!html.includes('book-stage w-full max-w-4xl my-auto'), `PracticeCanvas still has my-auto clipping on .book-stage in tab=${tab}`);
  if (tab === 'tf') {
    assert(html.includes('正确') && html.includes('错误'), `PracticeCanvas tf tab missing 判断选项`);
  }
  if (tab === 'calc') {
    assert(html.includes('允许携带计算器') && html.includes('底层逻辑直觉'), `PracticeCanvas calc tab missing calculator notice or intuition block`);
  }
  if (tab === 'comp') {
    assert(html.includes('审题切入视角'), `PracticeCanvas comp tab missing 审题切入视角 block`);
  }
  assert(!html.includes('名词解释'), `PracticeCanvas still contains obsolete 名词解释 text in tab=${tab}`);
  console.log(`[PASS] PracticeCanvas SSR tab=${tab} (${html.length} chars)`);
}

// Verify choice saved answer restore + historical wrong count retained after correct redo
const q1 = singleChoiceQuestions[0];
const choiceRestoredHtml = renderToStaticMarkup(
  <PracticeCanvas
    singleChoices={singleChoiceQuestions}
    trueFalseList={trueFalseQuestions}
    shortAnswers={shortAnswerQuestions}
    calculations={calculationQuestions}
    comprehensiveList={comprehensiveQuestions}
    choiceMemorized={[q1.id]}
    practiceChoiceAnswers={{ [q1.id]: q1.correctKey }}
    practiceChoiceWrongCounts={{ [q1.id]: 2 }}
    activePracticeTab="choice"
  />
);
assert(choiceRestoredHtml.includes('重做本题'), 'Choice tab missing 重做本题 when answer persisted');
assert(choiceRestoredHtml.includes('错 2 次'), 'Choice tab missing 错 2 次 historical pill after correct redo');
assert(choiceRestoredHtml.includes('错题') && choiceRestoredHtml.includes('>1<'), 'Choice tab 错题 filter pill did not retain historical count=1');
console.log('[PASS] PracticeCanvas choice persistence & historical wrong count verified');

// Verify tf saved answer restore + historical wrong count retained after correct redo
const tf1 = trueFalseQuestions[0];
const tfRestoredHtml = renderToStaticMarkup(
  <PracticeCanvas
    singleChoices={singleChoiceQuestions}
    trueFalseList={trueFalseQuestions}
    shortAnswers={shortAnswerQuestions}
    calculations={calculationQuestions}
    comprehensiveList={comprehensiveQuestions}
    tfMemorized={[tf1.id]}
    practiceTfAnswers={{ [tf1.id]: tf1.isCorrect }}
    practiceTfWrongCounts={{ [tf1.id]: 3 }}
    activePracticeTab="tf"
  />
);
assert(tfRestoredHtml.includes('重做本题'), 'TF tab missing 重做本题 when answer persisted');
assert(tfRestoredHtml.includes('错 3 次'), 'TF tab missing 错 3 次 historical pill after correct redo');
assert(tfRestoredHtml.includes('错题') && tfRestoredHtml.includes('>1<'), 'TF tab 错题 filter pill did not retain historical count=1');
console.log('[PASS] PracticeCanvas tf persistence & historical wrong count verified');

// Verify immersive mode hides top tablist
const immersiveHtml = renderToStaticMarkup(
  <PracticeCanvas
    singleChoices={singleChoiceQuestions}
    trueFalseList={trueFalseQuestions}
    shortAnswers={shortAnswerQuestions}
    calculations={calculationQuestions}
    comprehensiveList={comprehensiveQuestions}
    activePracticeTab="choice"
    isImmersive={true}
  />
);
assert(!immersiveHtml.includes('role="tablist"'), 'Immersive mode did not hide role="tablist"');
console.log('[PASS] PracticeCanvas immersive mode hides tablist');

// Verify LeftSidebar dynamic practice progress, green/rose bar, no '1错', unified collapsed pills
const wrongChoiceKey: 'A' | 'B' | 'C' | 'D' = q1.correctKey === 'A' ? 'B' : 'A';
const sidebarChoiceHtml = renderToStaticMarkup(
  <LeftSidebar
    currentMode="practice"
    onSelectMode={() => {}}
    chapters={chaptersMeta}
    selectedChapterId={q1.chapterId}
    onSelectChapter={() => {}}
    memorizedList={[]}
    recitationQuestions={recitationQuestions}
    homeworkCompleted={[]}
    homeworkQuestions={homeworkQuestions}
    practiceProgress={{
      tabLabel: '单选题',
      isObjectiveTab: true,
      items: singleChoiceQuestions,
      completedIds: [q1.id],
      wrongIds: [q1.id],
    }}
  />
);
assert(sidebarChoiceHtml.includes('章节 · 单选题'), 'LeftSidebar missing dynamic 章节 · 单选题 header');
assert(sidebarChoiceHtml.includes('bg-rose-500'), 'LeftSidebar missing rose segment for wrong question');
assert(!sidebarChoiceHtml.includes('1错'), 'LeftSidebar should not render noisy 1错 text label');

const sidebarTfHtml = renderToStaticMarkup(
  <LeftSidebar
    currentMode="practice"
    onSelectMode={() => {}}
    chapters={chaptersMeta}
    selectedChapterId={tf1.chapterId}
    onSelectChapter={() => {}}
    memorizedList={[]}
    recitationQuestions={recitationQuestions}
    homeworkCompleted={[]}
    homeworkQuestions={homeworkQuestions}
    practiceProgress={{
      tabLabel: '判断题',
      isObjectiveTab: true,
      items: trueFalseQuestions,
      completedIds: [tf1.id],
      wrongIds: [],
    }}
  />
);
assert(sidebarTfHtml.includes('章节 · 判断题'), 'LeftSidebar missing dynamic 章节 · 判断题 header');

const collapsedPracticeHtml = renderToStaticMarkup(
  <LeftSidebar
    currentMode="practice"
    onSelectMode={() => {}}
    chapters={chaptersMeta}
    selectedChapterId={null}
    onSelectChapter={() => {}}
    memorizedList={[]}
    recitationQuestions={recitationQuestions}
    homeworkCompleted={[]}
    homeworkQuestions={homeworkQuestions}
    isCollapsed={true}
    practiceProgress={{
      tabLabel: '单选题',
      isObjectiveTab: true,
      items: singleChoiceQuestions,
      completedIds: [q1.id],
      wrongIds: [q1.id],
    }}
  />
);
assert(!collapsedPracticeHtml.includes('-top-1 -right-1'), 'Collapsed LeftSidebar still has floating corner bubble');

const collapsedMockHtml = renderToStaticMarkup(
  <LeftSidebar
    currentMode="mock-exam"
    onSelectMode={() => {}}
    chapters={chaptersMeta}
    selectedChapterId={null}
    onSelectChapter={() => {}}
    memorizedList={[]}
    recitationQuestions={recitationQuestions}
    homeworkCompleted={[]}
    homeworkQuestions={homeworkQuestions}
    isCollapsed={true}
  />
);
assert(!collapsedMockHtml.includes('筛选'), 'Collapsed LeftSidebar should hide quick-filter buttons in mock-exam mode');
console.log('[PASS] LeftSidebar dynamic progress, segmented bar & collapsed rail verified');

// Verify SI3 offline sync code round-trip + mobile direct URL + SyncModal SSR safety
const sampleState: UserMasteryState = {
  memorized: [1, 2],
  starred: [3],
  homeworkCompleted: [1],
  choiceMemorized: [q1.id],
  choiceStarred: [q1.id],
  tfMemorized: [tf1.id],
  tfStarred: [],
  shortMemorized: [1],
  shortStarred: [],
  calcMemorized: [1],
  calcStarred: [],
  compMemorized: [1],
  compStarred: [],
  practiceChoiceAnswers: { [q1.id]: wrongChoiceKey },
  practiceChoiceWrongCounts: { [q1.id]: 2 },
  practiceTfAnswers: { [tf1.id]: !tf1.isCorrect },
  practiceTfWrongCounts: { [tf1.id]: 1 },
  practiceAttempted: {
    choice: [q1.id],
    tf: [tf1.id],
    short: [1],
    calc: [1],
    comp: [1],
  },
  examHistory: [],
};
const code = encodeSyncCode(sampleState);
assert(code.startsWith('SI3:'), `encodeSyncCode should start with SI3:, got ${code.slice(0, 8)}`);
const decoded = decodeSyncCode(code);
assert(decoded !== null, 'decodeSyncCode returned null');
assert(decoded!.practiceChoiceAnswers?.[q1.id] === wrongChoiceKey, 'Decoded choice answer mismatch');
assert(decoded!.practiceChoiceWrongCounts?.[q1.id] === 2, 'Decoded choice wrong count mismatch');
assert(decoded!.practiceTfAnswers?.[tf1.id] === !tf1.isCorrect, 'Decoded tf answer mismatch');
assert(decoded!.practiceTfWrongCounts?.[tf1.id] === 1, 'Decoded tf wrong count mismatch');
assert(decoded!.practiceAttempted?.comp?.includes(1), 'Decoded attempted.comp mismatch');

const mobileUrl = syncService.generateMobileDirectUrl(sampleState, 'zsz');
assert(mobileUrl.includes('account=zsz') && mobileUrl.includes('p=SI3%3A'), `Unexpected mobile direct URL: ${mobileUrl}`);

const syncModalHtml = renderToStaticMarkup(
  <SyncModal isOpen={true} onClose={() => {}} state={sampleState} onImportState={() => {}} />
);
assert(syncModalHtml.includes('data-portal-modal="true"'), 'SyncModal missing data-portal-modal="true"');
assert(syncModalHtml.includes('备份到云端'), 'SyncModal missing 备份到云端');
assert(syncModalHtml.includes('从云端同步'), 'SyncModal missing 从云端同步');
assert(syncModalHtml.includes('手机扫码直达'), 'SyncModal missing 手机扫码直达');
assert(syncModalHtml.includes('role="switch"'), 'SyncModal missing custom role="switch"');
console.log('[PASS] SI3 sync code, direct URL & SyncModal SSR verified');

// Verify KaTeX + 4-tier hierarchy + maskHeadings in MarkdownViewer
const ch6Card = recitationQuestions.find((q) => q.chapterId === 6)!;
const normalHtml = renderToStaticMarkup(
  <MarkdownViewer content={ch6Card.content} keywords={ch6Card.keywords} maskHeadings={false} />
);
const maskedHtml = renderToStaticMarkup(
  <MarkdownViewer content={ch6Card.content} keywords={ch6Card.keywords} maskHeadings={true} />
);
assert(normalHtml.includes('katex') && maskedHtml.includes('点击显露要点标题'), 'MarkdownViewer failed KaTeX or maskHeadings SSR check');
console.log('[PASS] MarkdownViewer SSR KaTeX & maskHeadings passed!');

// Verify HandbookCanvas (sectioned single-line toolbar) SSR
const handbookHtml = renderToStaticMarkup(
  <HandbookCanvas anchor="ch3" paperTheme="ivory" fontTheme="system" isImmersive={false} onToggleImmersive={() => {}} />
);
assert(handbookHtml.includes('<iframe') && handbookHtml.includes('handbook/sections/ch3.html'), 'HandbookCanvas should load sections/ch3.html by default for anchor=ch3');
assert(!handbookHtml.includes('<select'), 'HandbookCanvas must not render native <select>');
assert(handbookHtml.includes('aria-haspopup="listbox"'), 'HandbookCanvas missing custom listbox section dropdown');
assert(handbookHtml.includes('上一节') && handbookHtml.includes('下一节'), 'HandbookCanvas missing 上一节/下一节');
assert(handbookHtml.includes('整本') && handbookHtml.includes('打印') && handbookHtml.includes('新窗口打开'), 'HandbookCanvas missing 整本/打印/新窗口打开 actions');
console.log('[PASS] HandbookCanvas sectioned SSR verified');
