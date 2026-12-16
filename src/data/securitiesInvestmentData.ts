import { ChapterMeta, RecitationQuestion } from './types';
import { chapters1to4Questions } from './chapters1to4Data';
import { chapters5to8Questions } from './chapters5to8Data';

export const recitationQuestions: RecitationQuestion[] = [
  ...chapters1to4Questions,
  ...chapters5to8Questions,
];

export const TOTAL_RECITATION_QUESTIONS = recitationQuestions.length;
export const TOTAL_RECITATION_POINTS = recitationQuestions.reduce((acc, q) => acc + q.points, 0);

const CHAPTER_ORDER = [
  { id: 1, title: '第一章 证券与证券投资工具' },
  { id: 2, title: '第二章 证券市场与股价指数' },
  { id: 3, title: '第三章 宏观经济分析' },
  { id: 4, title: '第四章 行业与产业分析' },
  { id: 5, title: '第五章 财务报表原理与公司分析' },
  { id: 6, title: '第六章 股票估值方法' },
  { id: 7, title: '第七章 技术分析理论基础' },
  { id: 8, title: '第八章 技术指标与形态分析' },
];

export const chaptersMeta: ChapterMeta[] = CHAPTER_ORDER.map((ch) => {
  const qs = recitationQuestions.filter((q) => q.chapterId === ch.id);
  const secMap = new Map<string, { id: string; title: string; questionCount: number; points: number }>();
  for (const q of qs) {
    const existing = secMap.get(q.sectionId);
    if (existing) {
      existing.questionCount += 1;
      existing.points += q.points;
    } else {
      secMap.set(q.sectionId, {
        id: q.sectionId,
        title: q.sectionTitle,
        questionCount: 1,
        points: q.points,
      });
    }
  }
  return {
    id: ch.id,
    title: ch.title,
    totalQuestions: qs.length,
    totalPoints: qs.reduce((s, q) => s + q.points, 0),
    sections: Array.from(secMap.values()),
  };
});
