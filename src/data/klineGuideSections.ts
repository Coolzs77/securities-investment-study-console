export type KlineGuideSectionId = 'all' | 'sec1' | 'sec2' | 'sec3' | 'sec4' | 'sec5';

export interface KlineGuideSectionMeta {
  id: KlineGuideSectionId;
  badge: string;
  label: string;
  shortLabel: string;
}

export const KLINE_GUIDE_SECTIONS: KlineGuideSectionMeta[] = [
  { id: 'all', badge: 'ALL', label: '全部模块 (30 张图)', shortLabel: '全部模块' },
  { id: 'sec1', badge: '01', label: '单根 K 线 (9 种)', shortLabel: '单根 K 线' },
  { id: 'sec2', badge: '02', label: '五区域与 K 线组合', shortLabel: '五区域与组合' },
  { id: 'sec3', badge: '03', label: '支撑压力·趋势·道氏', shortLabel: '支撑·趋势·道氏' },
  { id: 'sec4', badge: '04', label: '四大技术指标', shortLabel: '四大技术指标' },
  { id: 'sec5', badge: '05', label: '反转与整理形态', shortLabel: '反转与整理形态' },
];
