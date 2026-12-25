export type HandbookGroup = '导读' | '第一卷 核心精讲' | '第二卷 汇总与模拟';

export interface HandbookSectionMeta {
  id: string;
  badge: string;
  label: string;
  shortLabel: string;
  group: HandbookGroup;
}

export const HANDBOOK_GROUPS: HandbookGroup[] = [
  '导读',
  '第一卷 核心精讲',
  '第二卷 汇总与模拟',
];

export const HANDBOOK_SECTIONS: HandbookSectionMeta[] = [
  { id: 'overview', badge: '导读', label: '全书概述', shortLabel: '概述', group: '导读' },
  { id: 'ch1', badge: '01', label: '第一章 证券与证券投资', shortLabel: '证券与投资', group: '第一卷 核心精讲' },
  { id: 'ch2', badge: '02', label: '第二章 证券投资工具', shortLabel: '投资工具', group: '第一卷 核心精讲' },
  { id: 'ch3', badge: '03', label: '第三章 证券市场', shortLabel: '证券市场', group: '第一卷 核心精讲' },
  { id: 'ch4', badge: '04', label: '第四章 证券投资分析理论/技术分析', shortLabel: '分析与技术', group: '第一卷 核心精讲' },
  { id: 'ch7', badge: '07', label: '第七章 公司分析与财务比率', shortLabel: '公司分析', group: '第一卷 核心精讲' },
  { id: 'ch8', badge: '08', label: '第八章 行业分析', shortLabel: '行业分析', group: '第一卷 核心精讲' },
  { id: 'ch9', badge: '09', label: '第九章 宏观经济分析', shortLabel: '宏观分析', group: '第一卷 核心精讲' },
  { id: 'terms', badge: '名解', label: '第二部分 名词解释汇总', shortLabel: '名词解释汇总', group: '第二卷 汇总与模拟' },
  { id: 'exam', badge: '模拟', label: '第三部分 2022 学年期末模拟题', shortLabel: '期末模拟题', group: '第二卷 汇总与模拟' },
];

const VALID_SECTION_IDS = new Set(HANDBOOK_SECTIONS.map((s) => s.id));

/** 控制台第 1–8 章到讲义 sectionId 的精确映射 */
export const CHAPTER_TO_HANDBOOK_SECTION: Record<number, string> = {
  1: 'ch1',
  2: 'ch3',
  3: 'ch9',
  4: 'ch8',
  5: 'ch7',
  6: 'ch7',
  7: 'ch4',
  8: 'ch4',
};

export function mapConsoleChapterToHandbookSection(chapterId: number): string {
  return CHAPTER_TO_HANDBOOK_SECTION[chapterId] || 'overview';
}

export function resolveHandbookTarget(raw?: string): { sectionId: string; hash: string } {
  const clean = (raw || '').replace(/^#/, '').trim();
  if (!clean) return { sectionId: 'overview', hash: '' };
  if (VALID_SECTION_IDS.has(clean)) {
    return { sectionId: clean, hash: '' };
  }
  const chMatch = clean.match(/^ch([1-9])$/);
  if (chMatch && VALID_SECTION_IDS.has(clean)) {
    return { sectionId: clean, hash: '' };
  }
  if (/^sec|^term/.test(clean)) {
    return { sectionId: 'terms', hash: clean };
  }
  if (/^exam|^paper/.test(clean)) {
    return { sectionId: 'exam', hash: clean };
  }
  return { sectionId: 'overview', hash: clean };
}
