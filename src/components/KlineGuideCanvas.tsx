import React, { useMemo } from 'react';
import { Printer, SearchX, TrendingUp } from 'lucide-react';
import { KLINE_GUIDE_SECTIONS, KlineGuideSectionId } from '../data/klineGuideSections';

export interface KlineGuideCanvasProps {
  activeSection: KlineGuideSectionId;
  onSelectSection: (section: KlineGuideSectionId) => void;
  searchQuery?: string;
}

interface GuideCard {
  id: string;
  section: Exclude<KlineGuideSectionId, 'all'>;
  title: string;
  badge?: string;
  badgeStyle?: React.CSSProperties;
  subtitle?: string;
  note?: string;
  keywords: string;
  colSpan?: 'full' | 'half' | 'third';
  svg: React.ReactNode;
}

const GRID_LINE = 'stroke-stone-300/80 dark:stroke-stone-700/80';
const AXIS_LINE = 'stroke-stone-500 dark:stroke-stone-400';

const CARDS: GuideCard[] = [
  // ===================== SECTION 1: 单根 K 线解剖与全部 9 种形态 =====================
  {
    id: 'anatomy',
    section: 'sec1',
    colSpan: 'full',
    title: '图 1-1：标准阳线与标准阴线结构解剖',
    subtitle: '上影线代表卖方压力；下影线代表买方支撑；实体越长，单边力量越强',
    keywords: '阳线 阴线 开盘价 收盘价 最高价 最低价 上影线 下影线 实体 解剖 单根 K线 Ch7 P13 P14',
    svg: (
      <svg viewBox="0 0 820 260" className="w-full h-auto block min-w-[600px]">
        <line x1="20" y1="36" x2="800" y2="36" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <line x1="20" y1="224" x2="800" y2="224" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <line x1="410" y1="20" x2="410" y2="245" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />

        {/* BULLISH */}
        <text x="205" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#dc2626">
          阳线（收盘价 &gt; 开盘价 · 涨）
        </text>
        <line x1="205" y1="36" x2="205" y2="224" stroke="#dc2626" strokeWidth="3" />
        <rect x="177" y="84" width="56" height="92" rx="3" fill="#dc2626" />
        <line x1="120" y1="36" x2="198" y2="36" strokeWidth="1.2" className={AXIS_LINE} />
        <text x="114" y="40" textAnchor="end" fontSize="12" fontWeight="700" fill="currentColor">最高价</text>
        <line x1="120" y1="60" x2="198" y2="60" strokeWidth="1.2" strokeDasharray="3 3" className={AXIS_LINE} />
        <text x="114" y="64" textAnchor="end" fontSize="12" fill="currentColor">上影线（卖压）</text>
        <line x1="120" y1="130" x2="173" y2="130" strokeWidth="1.2" className={AXIS_LINE} />
        <text x="114" y="134" textAnchor="end" fontSize="12" fontWeight="700" fill="currentColor">阳线实体</text>
        <line x1="120" y1="200" x2="198" y2="200" strokeWidth="1.2" strokeDasharray="3 3" className={AXIS_LINE} />
        <text x="114" y="204" textAnchor="end" fontSize="12" fill="currentColor">下影线（支撑）</text>
        <line x1="120" y1="224" x2="198" y2="224" strokeWidth="1.2" className={AXIS_LINE} />
        <text x="114" y="228" textAnchor="end" fontSize="12" fontWeight="700" fill="currentColor">最低价</text>
        <line x1="238" y1="84" x2="278" y2="84" stroke="#dc2626" strokeWidth="1.5" />
        <text x="284" y="88" fontSize="12" fontWeight="700" fill="#dc2626">收盘价（实体上沿）</text>
        <line x1="238" y1="176" x2="278" y2="176" stroke="#dc2626" strokeWidth="1.5" />
        <text x="284" y="180" fontSize="12" fontWeight="700" fill="#dc2626">开盘价（实体下沿）</text>

        {/* BEARISH */}
        <text x="615" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill="#16a34a">
          阴线（收盘价 &lt; 开盘价 · 跌）
        </text>
        <line x1="615" y1="36" x2="615" y2="224" stroke="#16a34a" strokeWidth="3" />
        <rect x="587" y="84" width="56" height="92" rx="3" fill="#16a34a" />
        <line x1="530" y1="36" x2="608" y2="36" strokeWidth="1.2" className={AXIS_LINE} />
        <text x="524" y="40" textAnchor="end" fontSize="12" fontWeight="700" fill="currentColor">最高价</text>
        <line x1="530" y1="60" x2="608" y2="60" strokeWidth="1.2" strokeDasharray="3 3" className={AXIS_LINE} />
        <text x="524" y="64" textAnchor="end" fontSize="12" fill="currentColor">上影线（卖压）</text>
        <line x1="530" y1="130" x2="583" y2="130" strokeWidth="1.2" className={AXIS_LINE} />
        <text x="524" y="134" textAnchor="end" fontSize="12" fontWeight="700" fill="currentColor">阴线实体</text>
        <line x1="530" y1="200" x2="608" y2="200" strokeWidth="1.2" strokeDasharray="3 3" className={AXIS_LINE} />
        <text x="524" y="204" textAnchor="end" fontSize="12" fill="currentColor">下影线（支撑）</text>
        <line x1="530" y1="224" x2="608" y2="224" strokeWidth="1.2" className={AXIS_LINE} />
        <text x="524" y="228" textAnchor="end" fontSize="12" fontWeight="700" fill="currentColor">最低价</text>
        <line x1="648" y1="84" x2="688" y2="84" stroke="#16a34a" strokeWidth="1.5" />
        <text x="694" y="88" fontSize="12" fontWeight="700" fill="#16a34a">开盘价（实体上沿）</text>
        <line x1="648" y1="176" x2="688" y2="176" stroke="#16a34a" strokeWidth="1.5" />
        <text x="694" y="180" fontSize="12" fontWeight="700" fill="#16a34a">收盘价（实体下沿）</text>

        <text x="410" y="250" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">
          注：不同时间周期可绘制日 K、周 K、月 K、30/60 分钟 K 线（Ch7 P14）
        </text>
      </svg>
    ),
  },
  {
    id: 'k1',
    section: 'sec1',
    colSpan: 'third',
    title: '1. 光头光脚阳线',
    badge: '极强',
    badgeStyle: { background: 'rgba(220,38,38,0.12)', color: '#dc2626' },
    note: '教材称长白色实体。极度强壮，常见于牛市持续或熊市底部反转组合（Ch7 P16）。',
    keywords: '光头光脚阳线 长白色实体 牛市 极强 单根',
    svg: (
      <svg viewBox="0 0 220 130" className="w-full h-auto block">
        <line x1="16" y1="20" x2="204" y2="20" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <line x1="16" y1="110" x2="204" y2="110" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <rect x="66" y="20" width="38" height="90" rx="2" fill="#dc2626" />
        <text x="116" y="26" fontSize="12" fill="currentColor">收盘 = 最高</text>
        <text x="116" y="69" fontSize="12" fill="currentColor" opacity="0.7">无上下影线</text>
        <text x="116" y="114" fontSize="12" fill="currentColor">开盘 = 最低</text>
      </svg>
    ),
  },
  {
    id: 'k2',
    section: 'sec1',
    colSpan: 'third',
    title: '2. 光头光脚阴线',
    badge: '极弱',
    badgeStyle: { background: 'rgba(22,163,74,0.12)', color: '#16a34a' },
    note: '教材称长黑色实体。极度脆弱，常见于熊市持续或顶部向下反转组合（Ch7 P16）。',
    keywords: '光头光脚阴线 长黑色实体 熊市 极弱 单根',
    svg: (
      <svg viewBox="0 0 220 130" className="w-full h-auto block">
        <line x1="16" y1="20" x2="204" y2="20" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <line x1="16" y1="110" x2="204" y2="110" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <rect x="66" y="20" width="38" height="90" rx="2" fill="#16a34a" />
        <text x="116" y="26" fontSize="12" fill="currentColor">开盘 = 最高</text>
        <text x="116" y="69" fontSize="12" fill="currentColor" opacity="0.7">无上下影线</text>
        <text x="116" y="114" fontSize="12" fill="currentColor">收盘 = 最低</text>
      </svg>
    ),
  },
  {
    id: 'k3',
    section: 'sec1',
    colSpan: 'third',
    title: '3. 秃头阳线（收盘无影）',
    badge: '强',
    badgeStyle: { background: 'rgba(220,38,38,0.12)', color: '#dc2626' },
    note: '盘中一度回落但尾盘收于最高价，买方完全占优（Ch7 P17）。',
    keywords: '秃头阳线 收盘无影线 探底回升 单根',
    svg: (
      <svg viewBox="0 0 220 130" className="w-full h-auto block">
        <line x1="16" y1="22" x2="204" y2="22" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <line x1="85" y1="74" x2="85" y2="112" stroke="#dc2626" strokeWidth="2.5" />
        <rect x="66" y="22" width="38" height="54" rx="2" fill="#dc2626" />
        <text x="116" y="28" fontSize="12" fill="currentColor">收盘 = 最高</text>
        <text x="116" y="74" fontSize="12" fill="currentColor">开盘价</text>
        <text x="116" y="112" fontSize="12" fill="currentColor" opacity="0.7">下影探底回升</text>
      </svg>
    ),
  },
  {
    id: 'k4',
    section: 'sec1',
    colSpan: 'third',
    title: '4. 光脚阴线（收盘无影）',
    badge: '弱',
    badgeStyle: { background: 'rgba(22,163,74,0.12)', color: '#16a34a' },
    note: '冲高受阻后一路下跌收于最低价，卖方控制全局（Ch7 P17）。',
    keywords: '光脚阴线 收盘无影线 冲高回落 单根',
    svg: (
      <svg viewBox="0 0 220 130" className="w-full h-auto block">
        <line x1="16" y1="110" x2="204" y2="110" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <line x1="85" y1="18" x2="85" y2="56" stroke="#16a34a" strokeWidth="2.5" />
        <rect x="66" y="56" width="38" height="54" rx="2" fill="#16a34a" />
        <text x="116" y="26" fontSize="12" fill="currentColor" opacity="0.7">上影冲高回落</text>
        <text x="116" y="62" fontSize="12" fill="currentColor">开盘价</text>
        <text x="116" y="112" fontSize="12" fill="currentColor">收盘 = 最低</text>
      </svg>
    ),
  },
  {
    id: 'k5',
    section: 'sec1',
    colSpan: 'third',
    title: '5. 光脚阳线（开盘无影）',
    badge: '较强',
    badgeStyle: { background: 'rgba(220,38,38,0.12)', color: '#dc2626' },
    note: '开盘即为最低价并向上推进，上方留有抛压影线（Ch7 P18）。',
    keywords: '光脚阳线 开盘无影线 强势 单根',
    svg: (
      <svg viewBox="0 0 220 130" className="w-full h-auto block">
        <line x1="16" y1="110" x2="204" y2="110" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <line x1="85" y1="18" x2="85" y2="56" stroke="#dc2626" strokeWidth="2.5" />
        <rect x="66" y="56" width="38" height="54" rx="2" fill="#dc2626" />
        <text x="116" y="28" fontSize="12" fill="currentColor" opacity="0.7">上影略遇抛压</text>
        <text x="116" y="62" fontSize="12" fill="currentColor">收盘价</text>
        <text x="116" y="112" fontSize="12" fill="currentColor">开盘 = 最低</text>
      </svg>
    ),
  },
  {
    id: 'k6',
    section: 'sec1',
    colSpan: 'third',
    title: '6. 秃头阴线（开盘无影）',
    badge: '较弱',
    badgeStyle: { background: 'rgba(22,163,74,0.12)', color: '#16a34a' },
    note: '开盘即最高价并向下打压，低位有少量买盘接盘（Ch7 P18）。',
    keywords: '秃头阴线 开盘无影线 弱市 单根',
    svg: (
      <svg viewBox="0 0 220 130" className="w-full h-auto block">
        <line x1="16" y1="22" x2="204" y2="22" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <line x1="85" y1="74" x2="85" y2="112" stroke="#16a34a" strokeWidth="2.5" />
        <rect x="66" y="22" width="38" height="54" rx="2" fill="#16a34a" />
        <text x="116" y="28" fontSize="12" fill="currentColor">开盘 = 最高</text>
        <text x="116" y="74" fontSize="12" fill="currentColor">收盘价</text>
        <text x="116" y="112" fontSize="12" fill="currentColor" opacity="0.7">下影略有承接</text>
      </svg>
    ),
  },
  {
    id: 'k7',
    section: 'sec1',
    colSpan: 'third',
    title: '7. 十字星（无实体线）',
    badge: '警示',
    badgeStyle: { background: 'rgba(217,119,6,0.14)', color: '#d97706' },
    note: '多空力量暂时均衡，出现于波段高点/低点暗示涨势/跌势结束（Ch7 P19）。',
    keywords: '十字星 无实体线 反转警告 开盘等于收盘 单根',
    svg: (
      <svg viewBox="0 0 220 130" className="w-full h-auto block">
        <line x1="16" y1="65" x2="204" y2="65" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <line x1="85" y1="30" x2="85" y2="100" stroke="currentColor" strokeWidth="2.5" />
        <line x1="62" y1="65" x2="108" y2="65" stroke="currentColor" strokeWidth="3.5" />
        <text x="118" y="36" fontSize="12" fill="currentColor" opacity="0.7">最高价</text>
        <text x="118" y="69" fontSize="12" fontWeight="700" fill="currentColor">开盘 = 收盘</text>
        <text x="118" y="102" fontSize="12" fill="currentColor" opacity="0.7">最低价</text>
      </svg>
    ),
  },
  {
    id: 'k8',
    section: 'sec1',
    colSpan: 'third',
    title: '8. 大无实体线（长十字）',
    badge: '变盘',
    badgeStyle: { background: 'rgba(217,119,6,0.14)', color: '#d97706' },
    note: '全天大起大落最终回到开盘价，多空分歧剧烈，是趋势改变警告（讲义 P13）。',
    keywords: '大无实体线 长十字 变盘 趋势改变 单根',
    svg: (
      <svg viewBox="0 0 220 130" className="w-full h-auto block">
        <line x1="16" y1="65" x2="204" y2="65" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <line x1="85" y1="12" x2="85" y2="118" stroke="currentColor" strokeWidth="2.5" />
        <line x1="60" y1="65" x2="110" y2="65" stroke="currentColor" strokeWidth="3.5" />
        <text x="118" y="22" fontSize="12" fill="currentColor" opacity="0.7">全天大幅冲高</text>
        <text x="118" y="69" fontSize="12" fontWeight="700" fill="currentColor">开盘 = 收盘</text>
        <text x="118" y="114" fontSize="12" fill="currentColor" opacity="0.7">全天大幅探底</text>
      </svg>
    ),
  },
  {
    id: 'k9',
    section: 'sec1',
    colSpan: 'third',
    title: '9. T 字线 / 倒 T 字线',
    badge: '极值',
    badgeStyle: { background: 'rgba(2,132,199,0.14)', color: '#0284c7' },
    note: '无实体线的两种极端形式：T 字线长下影支撑强；倒 T 字线长上影抛压重。',
    keywords: 'T字线 倒T字线 蜻蜓 墓碑 无实体 单根',
    svg: (
      <svg viewBox="0 0 220 130" className="w-full h-auto block">
        <line x1="62" y1="26" x2="62" y2="104" stroke="#dc2626" strokeWidth="2.5" />
        <line x1="42" y1="26" x2="82" y2="26" stroke="#dc2626" strokeWidth="3.5" />
        <text x="62" y="122" textAnchor="middle" fontSize="12" fill="currentColor">T字 (开=收=高)</text>
        <line x1="158" y1="26" x2="158" y2="104" stroke="#16a34a" strokeWidth="2.5" />
        <line x1="138" y1="104" x2="178" y2="104" stroke="#16a34a" strokeWidth="3.5" />
        <text x="158" y="122" textAnchor="middle" fontSize="12" fill="currentColor">倒T (开=收=低)</text>
      </svg>
    ),
  },

  // ===================== SECTION 2: 五区域划分与全部经典 K 线组合 =====================
  {
    id: 'five-zones',
    section: 'sec2',
    colSpan: 'full',
    title: '图 2-1：前一根 K 线的五个区域划分（Ch7 P20）',
    subtitle: '从区域 1 到区域 5：多方力量逐渐减弱，空方力量逐渐增强',
    keywords: '五区域 区域划分 组合分析 多方 空方 Ch7 P20',
    svg: (
      <svg viewBox="0 0 800 220" className="w-full h-auto block min-w-[580px]">
        <rect x="260" y="20" width="240" height="36" fill="#dc2626" fillOpacity="0.14" />
        <rect x="260" y="56" width="240" height="36" fill="#dc2626" fillOpacity="0.07" />
        <rect x="260" y="92" width="240" height="36" fill="#d97706" fillOpacity="0.09" />
        <rect x="260" y="128" width="240" height="36" fill="#16a34a" fillOpacity="0.07" />
        <rect x="260" y="164" width="240" height="36" fill="#16a34a" fillOpacity="0.14" />

        <line x1="185" y1="56" x2="185" y2="164" stroke="#dc2626" strokeWidth="3" />
        <rect x="167" y="92" width="36" height="36" rx="2" fill="#dc2626" />
        <text x="185" y="216" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">前一根参考 K 线</text>

        <line x1="150" y1="56" x2="500" y2="56" strokeWidth="1.2" strokeDasharray="5 4" className={AXIS_LINE} />
        <line x1="150" y1="92" x2="500" y2="92" strokeWidth="1.2" strokeDasharray="5 4" className={AXIS_LINE} />
        <line x1="150" y1="128" x2="500" y2="128" strokeWidth="1.2" strokeDasharray="5 4" className={AXIS_LINE} />
        <line x1="150" y1="164" x2="500" y2="164" strokeWidth="1.2" strokeDasharray="5 4" className={AXIS_LINE} />

        <text x="380" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">区域 1（高于最高价）— 极强多方</text>
        <text x="380" y="78" textAnchor="middle" fontSize="12" fill="currentColor">区域 2（上影线区间）— 偏多</text>
        <text x="380" y="114" textAnchor="middle" fontSize="12" fill="currentColor">区域 3（实体区间）— 中性拉锯</text>
        <text x="380" y="150" textAnchor="middle" fontSize="12" fill="currentColor">区域 4（下影线区间）— 偏空</text>
        <text x="380" y="186" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">区域 5（低于最低价）— 极强空方</text>

        <line x1="540" y1="36" x2="540" y2="188" stroke="currentColor" strokeWidth="2" />
        <polygon points="534,184 546,184 540,196" fill="currentColor" />
        <text x="560" y="56" fontSize="12" fontWeight="700" fill="currentColor">从区域 1 到区域 5：</text>
        <text x="560" y="82" fontSize="12" fill="currentColor">• 多方力量逐渐减弱</text>
        <text x="560" y="106" fontSize="12" fill="currentColor">• 空方力量逐渐增强</text>
        <text x="560" y="142" fontSize="12" fontWeight="700" fill="currentColor">判断口诀：</text>
        <text x="560" y="166" fontSize="12" fill="currentColor">后一根 K 线位置越高，越利涨；</text>
        <text x="560" y="188" fontSize="12" fill="currentColor">后一根 K 线位置越低，越利跌。</text>
      </svg>
    ),
  },
  {
    id: 'hammer',
    section: 'sec2',
    colSpan: 'half',
    title: '图 2-2：下降趋势中的锤形线（看涨反转）',
    badge: 'Ch7 P21–22',
    badgeStyle: { background: 'rgba(220,38,38,0.12)', color: '#dc2626' },
    keywords: '锤形线 下降趋势 看涨反转 下影线 确认',
    svg: (
      <svg viewBox="0 0 400 185" className="w-full h-auto block">
        <text x="52" y="20" fontSize="12" fill="currentColor" opacity="0.7">下降趋势</text>
        <line x1="42" y1="30" x2="42" y2="72" stroke="#16a34a" strokeWidth="2" />
        <rect x="34" y="34" width="16" height="34" fill="#16a34a" />
        <line x1="78" y1="54" x2="78" y2="100" stroke="#16a34a" strokeWidth="2" />
        <rect x="70" y="58" width="16" height="36" fill="#16a34a" />
        <line x1="114" y1="78" x2="114" y2="124" stroke="#16a34a" strokeWidth="2" />
        <rect x="106" y="84" width="16" height="34" fill="#16a34a" />
        <rect x="148" y="92" width="60" height="80" rx="6" fill="#d97706" fillOpacity="0.08" stroke="#d97706" strokeDasharray="4 3" />
        <line x1="178" y1="100" x2="178" y2="162" stroke="#dc2626" strokeWidth="2.5" />
        <rect x="167" y="102" width="22" height="14" rx="1" fill="#dc2626" />
        <text x="178" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#d97706">锤形线</text>
        <line x1="252" y1="50" x2="252" y2="106" stroke="#dc2626" strokeWidth="2.5" />
        <rect x="242" y="54" width="20" height="44" rx="1" fill="#dc2626" />
        <text x="252" y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">次日确认</text>
        <text x="282" y="72" fontSize="12" fill="currentColor">• 小实体偏上</text>
        <text x="282" y="94" fontSize="12" fill="currentColor">• 颜色不重要</text>
        <text x="282" y="116" fontSize="12" fill="currentColor">• 下影线长 2–3 倍</text>
        <text x="282" y="138" fontSize="12" fill="currentColor">• 几乎无上影线</text>
        <text x="282" y="160" fontSize="12" fill="currentColor" opacity="0.7">次日高开高收确认</text>
      </svg>
    ),
  },
  {
    id: 'hanging-man',
    section: 'sec2',
    colSpan: 'half',
    title: '图 2-3：上升趋势中的上吊线（看跌反转）',
    badge: 'Ch7 P23–24',
    badgeStyle: { background: 'rgba(22,163,74,0.12)', color: '#16a34a' },
    keywords: '上吊线 上升趋势 看跌反转 锤型线',
    svg: (
      <svg viewBox="0 0 400 185" className="w-full h-auto block">
        <text x="46" y="158" fontSize="12" fill="currentColor" opacity="0.7">上升趋势</text>
        <line x1="42" y1="100" x2="42" y2="144" stroke="#dc2626" strokeWidth="2" />
        <rect x="34" y="106" width="16" height="32" fill="#dc2626" />
        <line x1="78" y1="74" x2="78" y2="118" stroke="#dc2626" strokeWidth="2" />
        <rect x="70" y="78" width="16" height="34" fill="#dc2626" />
        <line x1="114" y1="48" x2="114" y2="92" stroke="#dc2626" strokeWidth="2" />
        <rect x="106" y="52" width="16" height="34" fill="#dc2626" />
        <rect x="148" y="24" width="60" height="82" rx="6" fill="#16a34a" fillOpacity="0.08" stroke="#16a34a" strokeDasharray="4 3" />
        <line x1="178" y1="34" x2="178" y2="98" stroke="#16a34a" strokeWidth="2.5" />
        <rect x="167" y="36" width="22" height="14" rx="1" fill="#16a34a" />
        <text x="178" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">上吊线</text>
        <line x1="252" y1="54" x2="252" y2="118" stroke="#16a34a" strokeWidth="2.5" />
        <rect x="242" y="60" width="20" height="48" rx="1" fill="#16a34a" />
        <text x="252" y="135" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">次日低开阴线</text>
        <text x="282" y="58" fontSize="12" fill="currentColor">• 外形同锤形线</text>
        <text x="282" y="80" fontSize="12" fill="currentColor">• 出现在高位顶部</text>
        <text x="282" y="102" fontSize="12" fill="currentColor">• 暴露疯狂卖出</text>
        <text x="282" y="124" fontSize="12" fill="currentColor">• 小阴线更危险</text>
        <text x="282" y="156" fontSize="12" fill="currentColor" opacity="0.7">注：P23 亦称上升趋势锤型线</text>
      </svg>
    ),
  },
  {
    id: 'shooting-star',
    section: 'sec2',
    colSpan: 'half',
    title: '图 2-4：射击之星（讲义 P13 · Ch7 P25–26）',
    badge: '看跌反转',
    badgeStyle: { background: 'rgba(22,163,74,0.12)', color: '#16a34a' },
    keywords: '射击之星 跳空高开 上影线 见顶 看跌反转',
    svg: (
      <svg viewBox="0 0 400 185" className="w-full h-auto block">
        <line x1="42" y1="108" x2="42" y2="152" stroke="#dc2626" strokeWidth="2" />
        <rect x="34" y="114" width="16" height="32" fill="#dc2626" />
        <line x1="82" y1="80" x2="82" y2="124" stroke="#dc2626" strokeWidth="2" />
        <rect x="74" y="86" width="16" height="32" fill="#dc2626" />
        <line x1="94" y1="84" x2="178" y2="84" stroke="#d97706" strokeWidth="1" strokeDasharray="3 3" />
        <text x="115" y="99" fontSize="12" fill="currentColor" opacity="0.7">跳空高开</text>
        <rect x="148" y="16" width="58" height="68" rx="6" fill="#16a34a" fillOpacity="0.08" stroke="#16a34a" strokeDasharray="4 3" />
        <line x1="177" y1="22" x2="177" y2="78" stroke="#16a34a" strokeWidth="2.5" />
        <rect x="166" y="64" width="22" height="12" rx="1" fill="#16a34a" />
        <line x1="242" y1="90" x2="242" y2="154" stroke="#16a34a" strokeWidth="2.5" />
        <rect x="232" y="96" width="20" height="48" rx="1" fill="#16a34a" />
        <text x="242" y="168" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">次日跳空低开</text>
        <text x="272" y="42" fontSize="12" fill="currentColor">• 上影线长 2–3 倍</text>
        <text x="272" y="64" fontSize="12" fill="currentColor">• 小实体处于低部</text>
        <text x="272" y="86" fontSize="12" fill="currentColor">• 几乎无下影线</text>
        <text x="272" y="108" fontSize="12" fill="currentColor">• 高价无法持续</text>
        <text x="272" y="132" fontSize="12" fill="currentColor" opacity="0.7">注：P25 幻灯片亦标上吊线</text>
      </svg>
    ),
  },
  {
    id: 'engulfing',
    section: 'sec2',
    colSpan: 'half',
    title: '图 2-5：鲸吞线 / 吞没形态（含成交量配合）',
    badge: 'Ch7 P27–28',
    badgeStyle: { background: 'rgba(2,132,199,0.14)', color: '#0284c7' },
    keywords: '鲸吞线 吞没 牛市鲸吞 熊市鲸吞 放量 成交量',
    svg: (
      <svg viewBox="0 0 400 185" className="w-full h-auto block">
        <text x="102" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">牛市鲸吞（底部看涨）</text>
        <line x1="40" y1="30" x2="40" y2="66" stroke="#16a34a" strokeWidth="2" />
        <rect x="33" y="34" width="14" height="28" fill="#16a34a" />
        <line x1="80" y1="68" x2="80" y2="104" stroke="#16a34a" strokeWidth="2" />
        <rect x="72" y="76" width="16" height="20" fill="#16a34a" />
        <line x1="116" y1="48" x2="116" y2="114" stroke="#dc2626" strokeWidth="2.5" />
        <rect x="106" y="54" width="20" height="52" rx="1" fill="#dc2626" />
        <line x1="154" y1="36" x2="154" y2="66" stroke="#dc2626" strokeWidth="2" />
        <rect x="146" y="40" width="16" height="22" fill="#dc2626" />
        <line x1="20" y1="168" x2="176" y2="168" strokeWidth="1.2" className={AXIS_LINE} />
        <rect x="72" y="154" width="16" height="14" fill="#16a34a" fillOpacity="0.6" />
        <rect x="106" y="128" width="20" height="40" fill="#dc2626" fillOpacity="0.85" />
        <rect x="146" y="142" width="16" height="26" fill="#dc2626" fillOpacity="0.6" />
        <text x="116" y="182" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">第2日须放大量</text>

        <line x1="200" y1="16" x2="200" y2="175" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />

        <text x="302" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">熊市鲸吞（顶部看跌）</text>
        <line x1="238" y1="68" x2="238" y2="108" stroke="#dc2626" strokeWidth="2" />
        <rect x="231" y="74" width="14" height="28" fill="#dc2626" />
        <line x1="278" y1="46" x2="278" y2="82" stroke="#dc2626" strokeWidth="2" />
        <rect x="270" y="54" width="16" height="20" fill="#dc2626" />
        <line x1="314" y1="36" x2="314" y2="104" stroke="#16a34a" strokeWidth="2.5" />
        <rect x="304" y="42" width="20" height="54" rx="1" fill="#16a34a" />
        <line x1="352" y1="78" x2="352" y2="112" stroke="#16a34a" strokeWidth="2" />
        <rect x="344" y="84" width="16" height="22" fill="#16a34a" />
        <line x1="220" y1="168" x2="380" y2="168" strokeWidth="1.2" className={AXIS_LINE} />
        <rect x="270" y="152" width="16" height="16" fill="#dc2626" fillOpacity="0.6" />
        <rect x="304" y="130" width="20" height="38" fill="#16a34a" fillOpacity="0.85" />
        <rect x="344" y="144" width="16" height="24" fill="#16a34a" fillOpacity="0.6" />
        <text x="302" y="182" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">实体完全包住前一日</text>
      </svg>
    ),
  },
  {
    id: 'harami',
    section: 'sec2',
    colSpan: 'full',
    title: '图 2-6：孕育型 / 孕线（牛市孕育 vs 熊市孕育 · 讲义 P13）',
    subtitle: '第 1 日长实体顺原趋势；第 2 日反向小实体完全包含在第 1 日实体内；第 3 日提供反转确认',
    keywords: '孕育型 孕线 牛市孕育 熊市孕育 讲义 P13',
    svg: (
      <svg viewBox="0 0 800 165" className="w-full h-auto block min-w-[580px]">
        <text x="195" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="#dc2626">牛市孕育型（下降趋势底部 · 看涨）</text>
        <line x1="115" y1="36" x2="115" y2="132" stroke="#16a34a" strokeWidth="2.5" />
        <rect x="97" y="42" width="36" height="84" rx="2" fill="#16a34a" />
        <text x="115" y="152" textAnchor="middle" fontSize="12" fill="currentColor">1. 长阴线</text>
        <rect x="148" y="42" width="56" height="84" rx="4" fill="none" stroke="#d97706" strokeDasharray="4 3" />
        <line x1="176" y1="68" x2="176" y2="102" stroke="#dc2626" strokeWidth="2.5" />
        <rect x="164" y="74" width="24" height="22" rx="1" fill="#dc2626" />
        <text x="176" y="152" textAnchor="middle" fontSize="12" fill="currentColor">2. 小阳孕入</text>
        <line x1="238" y1="36" x2="238" y2="86" stroke="#dc2626" strokeWidth="2.5" />
        <rect x="226" y="42" width="24" height="38" rx="1" fill="#dc2626" />
        <text x="238" y="152" textAnchor="middle" fontSize="12" fill="currentColor">3. 上涨确认</text>
        <text x="276" y="76" fontSize="12" fill="currentColor" opacity="0.7">次日放量超</text>
        <text x="276" y="96" fontSize="12" fill="currentColor" opacity="0.7">前一日更强</text>

        <line x1="400" y1="16" x2="400" y2="155" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />

        <text x="605" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="#16a34a">熊市孕育型（上升趋势顶部 · 看跌）</text>
        <line x1="515" y1="36" x2="515" y2="132" stroke="#dc2626" strokeWidth="2.5" />
        <rect x="497" y="42" width="36" height="84" rx="2" fill="#dc2626" />
        <text x="515" y="152" textAnchor="middle" fontSize="12" fill="currentColor">1. 长阳线</text>
        <rect x="548" y="42" width="56" height="84" rx="4" fill="none" stroke="#d97706" strokeDasharray="4 3" />
        <line x1="576" y1="68" x2="576" y2="102" stroke="#16a34a" strokeWidth="2.5" />
        <rect x="564" y="74" width="24" height="22" rx="1" fill="#16a34a" />
        <text x="576" y="152" textAnchor="middle" fontSize="12" fill="currentColor">2. 小阴孕入</text>
        <line x1="638" y1="84" x2="638" y2="134" stroke="#16a34a" strokeWidth="2.5" />
        <rect x="626" y="90" width="24" height="38" rx="1" fill="#16a34a" />
        <text x="638" y="152" textAnchor="middle" fontSize="12" fill="currentColor">3. 下跌确认</text>
        <text x="676" y="76" fontSize="12" fill="currentColor" opacity="0.7">多头动能枯竭</text>
        <text x="676" y="96" fontSize="12" fill="currentColor" opacity="0.7">警惕见顶反转</text>
      </svg>
    ),
  },

  // ===================== SECTION 3: 支撑压力、趋势线与道氏理论 =====================
  {
    id: 'sr-swap',
    section: 'sec3',
    colSpan: 'full',
    title: '图 3-1：支撑线、压力线角色互换（含有效突破 vs 假突破 · Ch7 P29–32）',
    subtitle: '支撑与压力源自多头、空头、旁观者三类群体的心理价位记忆；有效突破后角色互换',
    keywords: '支撑线 压力线 抵抗线 阻力线 假突破 有效突破 心理因素 互换 转化',
    svg: (
      <svg viewBox="0 0 820 250" className="w-full h-auto block min-w-[620px]">
        <line x1="30" y1="126" x2="790" y2="126" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="8 5" />
        <text x="38" y="116" fontSize="12" fontWeight="700" fill="#0284c7">原压力线（阻力位）</text>
        <text x="530" y="116" fontSize="12" fontWeight="700" fill="#dc2626">有效突破后 → 转化为新支撑线</text>
        <polyline
          points="35,208 95,130 145,186 215,128 265,172 315,104 352,146 392,164 445,86 500,52 548,122 610,64 662,124 745,42"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx="95" cy="126" r="5" fill="#16a34a" />
        <text x="95" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">A</text>
        <circle cx="215" cy="126" r="5" fill="#16a34a" />
        <text x="215" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">B</text>
        <circle cx="315" cy="104" r="5" fill="#d97706" />
        <text x="315" y="88" textAnchor="middle" fontSize="12" fontWeight="700" fill="#d97706">假突破</text>
        <text x="315" y="72" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">（很快跌回线下）</text>
        <circle cx="424" cy="126" r="6" fill="#dc2626" />
        <text x="458" y="152" fontSize="12" fontWeight="700" fill="#dc2626">有效突破</text>
        <text x="458" y="170" fontSize="12" fill="currentColor" opacity="0.7">（偏离足够远）</text>
        <circle cx="548" cy="126" r="5" fill="#dc2626" />
        <text x="548" y="152" textAnchor="middle" fontSize="12" fill="currentColor">回踩获支撑</text>
        <circle cx="662" cy="126" r="5" fill="#dc2626" />
        <text x="662" y="152" textAnchor="middle" fontSize="12" fill="currentColor">再次确认支撑</text>
        <line x1="30" y1="208" x2="290" y2="176" stroke="#16a34a" strokeWidth="1.6" strokeDasharray="5 4" />
        <text x="152" y="220" fontSize="12" fill="currentColor" opacity="0.7">前期多头增持/空头回补形成支撑心理价位</text>
      </svg>
    ),
  },
  {
    id: 'uptrend',
    section: 'sec3',
    colSpan: 'half',
    title: '图 3-2：上升趋势线（3 点验证 + 加速见顶 · Ch7 P35, P38）',
    keywords: '上升趋势线 三点验证 加速见顶 低点连线 支撑',
    svg: (
      <svg viewBox="0 0 400 215" className="w-full h-auto block">
        <polyline points="24,184 72,140 100,156 156,104 188,124 252,66 286,90 326,28 370,118" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <line x1="20" y1="186" x2="310" y2="82" stroke="#dc2626" strokeWidth="2.2" />
        <line x1="286" y1="90" x2="338" y2="18" stroke="#d97706" strokeWidth="2" strokeDasharray="5 4" />
        <circle cx="24" cy="184" r="4.5" fill="#dc2626" />
        <circle cx="100" cy="156" r="4.5" fill="#dc2626" />
        <circle cx="188" cy="124" r="4.5" fill="#dc2626" />
        <circle cx="286" cy="90" r="4.5" fill="#dc2626" />
        <text x="48" y="198" fontSize="12" fill="currentColor">低点 1</text>
        <text x="112" y="172" fontSize="12" fill="currentColor">低点 2</text>
        <text x="200" y="140" fontSize="12" fill="currentColor">点 3 验证</text>
        <text x="234" y="34" fontSize="12" fontWeight="700" fill="#d97706">斜率加速 → 即将见顶</text>
        <text x="312" y="140" fontSize="12" fontWeight="700" fill="#16a34a">跌破反转</text>
        <text x="20" y="24" fontSize="12" fill="currentColor" opacity="0.7">连接两个低点，起支撑作用（一底比一底高）</text>
      </svg>
    ),
  },
  {
    id: 'downtrend',
    section: 'sec3',
    colSpan: 'half',
    title: '图 3-3：下降趋势线（3 点验证 + 加速见底 · Ch7 P35, P39）',
    keywords: '下降趋势线 三点验证 加速见底 高点连线 压力',
    svg: (
      <svg viewBox="0 0 400 215" className="w-full h-auto block">
        <polyline points="24,42 66,86 104,70 150,118 190,99 246,154 276,129 318,186 368,94" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <line x1="18" y1="40" x2="318" y2="144" stroke="#16a34a" strokeWidth="2.2" />
        <line x1="276" y1="129" x2="328" y2="198" stroke="#d97706" strokeWidth="2" strokeDasharray="5 4" />
        <circle cx="24" cy="42" r="4.5" fill="#16a34a" />
        <circle cx="104" cy="70" r="4.5" fill="#16a34a" />
        <circle cx="190" cy="99" r="4.5" fill="#16a34a" />
        <circle cx="276" cy="129" r="4.5" fill="#16a34a" />
        <text x="26" y="30" fontSize="12" fill="currentColor">高点 1</text>
        <text x="108" y="58" fontSize="12" fill="currentColor">高点 2</text>
        <text x="194" y="88" fontSize="12" fill="currentColor">点 3 验证</text>
        <text x="208" y="198" fontSize="12" fontWeight="700" fill="#d97706">加速下挫 → 即将见底</text>
        <text x="312" y="82" fontSize="12" fontWeight="700" fill="#dc2626">突破反转</text>
        <text x="20" y="210" fontSize="12" fill="currentColor" opacity="0.7">连接两个高点，起压力作用（一顶比一顶低）</text>
      </svg>
    ),
  },
  {
    id: 'dow-volume',
    section: 'sec3',
    colSpan: 'full',
    title: '图 3-4：道氏理论三种趋势 + 顶放天量/底极缩量配合图（Ch7 P8–11 · 讲义 P14）',
    subtitle: '道氏理论：收盘价最重要、成交量确认趋势、结论滞后；见顶放历史天量，见底极度缩量',
    keywords: '道氏理论 主要趋势 次要趋势 短暂趋势 成交量 天量 缩量 夏新电子 量价关系',
    svg: (
      <svg viewBox="0 0 820 265" className="w-full h-auto block min-w-[620px]">
        <line x1="40" y1="162" x2="430" y2="34" stroke="#dc2626" strokeWidth="2" strokeDasharray="7 5" />
        <line x1="430" y1="34" x2="770" y2="156" stroke="#16a34a" strokeWidth="2" strokeDasharray="7 5" />
        <text x="190" y="72" fontSize="12" fontWeight="700" fill="#dc2626">主要上升趋势（持续最长）</text>
        <text x="615" y="72" fontSize="12" fontWeight="700" fill="#16a34a">主要下降趋势</text>
        <polyline
          points="40,162 110,118 140,136 225,84 260,110 355,48 390,72 430,34 475,86 520,62 595,124 635,100 725,152 770,156"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <rect x="220" y="84" width="54" height="32" rx="4" fill="none" stroke="#d97706" strokeDasharray="3 2" />
        <text x="278" y="122" fontSize="12" fill="#d97706">次要趋势（中期回调）</text>
        <text x="360" y="142" fontSize="12" fill="currentColor" opacity="0.7">短暂趋势 = 次要趋势中的短期波动（收盘价最重要，信号滞后）</text>
        <line x1="30" y1="178" x2="790" y2="178" strokeWidth="1.2" className={AXIS_LINE} />
        <text x="34" y="196" fontSize="12" fill="currentColor" opacity="0.7">成交量（Volume）</text>
        <rect x="52" y="232" width="12" height="18" fill="#16a34a" />
        <rect x="96" y="218" width="12" height="32" fill="#dc2626" />
        <rect x="140" y="234" width="12" height="16" fill="#16a34a" />
        <rect x="208" y="210" width="12" height="40" fill="#dc2626" />
        <rect x="256" y="230" width="12" height="20" fill="#16a34a" />
        <rect x="342" y="200" width="12" height="50" fill="#dc2626" />
        <rect x="424" y="182" width="14" height="68" fill="#dc2626" />
        <text x="431" y="262" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">见顶放历史天量</text>
        <rect x="478" y="220" width="12" height="30" fill="#16a34a" />
        <rect x="520" y="228" width="12" height="22" fill="#dc2626" />
        <rect x="595" y="230" width="12" height="20" fill="#16a34a" />
        <rect x="655" y="238" width="12" height="12" fill="#16a34a" />
        <rect x="720" y="242" width="12" height="8" fill="#16a34a" />
        <rect x="760" y="244" width="12" height="6" fill="#dc2626" />
        <text x="735" y="262" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">见底极度缩量</text>
        <line x1="30" y1="250" x2="790" y2="250" strokeWidth="1.2" className={AXIS_LINE} />
      </svg>
    ),
  },

  // ===================== SECTION 4: 四大技术指标 =====================
  {
    id: 'ma',
    section: 'sec4',
    colSpan: 'full',
    title: '图 4-1：移动平均线 MA（金叉买入 / 死叉卖出 / 中长期均线支撑阻力 · Ch8 P4–10）',
    subtitle: '大参数信号少但滞后、错误率低；60/90/120/150 日均线起中长期助涨助跌作用',
    keywords: 'MA 移动平均线 金叉 死叉 MA30 MA60 支撑 阻力',
    svg: (
      <svg viewBox="0 0 820 245" className="w-full h-auto block min-w-[620px]">
        <line x1="32" y1="22" x2="58" y2="22" stroke="currentColor" strokeWidth="2" />
        <text x="64" y="26" fontSize="12" fill="currentColor">股价曲线</text>
        <line x1="145" y1="22" x2="171" y2="22" stroke="#dc2626" strokeWidth="2.5" />
        <text x="177" y="26" fontSize="12" fill="#dc2626">MA30（快线）</text>
        <line x1="290" y1="22" x2="316" y2="22" stroke="#0284c7" strokeWidth="2.5" />
        <text x="322" y="26" fontSize="12" fill="#0284c7">MA60（慢线）</text>
        <line x1="30" y1="140" x2="790" y2="140" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <path d="M 35,197 Q 110,210 165,167 T 315,103 T 440,81 T 555,137 T 680,177 T 785,203" fill="none" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.7" />
        <path d="M 35,171 C 180,181 320,157 455,129 C 570,109 685,143 785,169" fill="none" stroke="#0284c7" strokeWidth="2.6" />
        <path d="M 35,193 C 145,201 235,137 370,99 C 460,77 520,101 588,153 C 660,199 725,193 785,201" fill="none" stroke="#dc2626" strokeWidth="2.6" />
        <circle cx="204" cy="169" r="7" fill="#dc2626" />
        <text x="204" y="207" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">金叉买入</text>
        <text x="204" y="224" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">MA30 上穿 MA60</text>
        <text x="340" y="54" textAnchor="middle" fontSize="12" fill="currentColor">大盘配合 + 放量阳线突破 60/90 日均线压制</text>
        <circle cx="534" cy="121" r="7" fill="#16a34a" />
        <text x="580" y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">死叉卖出</text>
        <text x="580" y="82" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">MA30 下穿 MA60</text>
        <line x1="539" y1="115" x2="564" y2="88" stroke="#16a34a" strokeWidth="1.2" strokeDasharray="3 3" />
      </svg>
    ),
  },
  {
    id: 'macd',
    section: 'sec4',
    colSpan: 'full',
    title: '图 4-2：MACD 指数平滑异同移动平均线（0 轴交叉 + 顶背离 / 底背离 · Ch8 P11–20）',
    subtitle: 'DIF = EMA(12)−EMA(26) ｜ DEA = MA(DIF, 9) ｜ 能量柱 = DIF−DEA',
    note: '提示：MACD 在单边趋势行情中准确率高，但在横盘震荡整理期金叉/死叉频繁，失误率较高（Ch8 P14, P16）。',
    keywords: 'MACD DIF DEA 0轴 能量柱 金叉 死叉 顶背离 底背离',
    svg: (
      <svg viewBox="0 0 820 355" className="w-full h-auto block min-w-[640px]">
        {/* Top panel: Price */}
        <text x="32" y="20" fontSize="12" fontWeight="700" fill="currentColor">主图：股价走势（对比创新高 / 创新低）</text>
        <path d="M 35,108 L 95,126 L 160,72 L 235,88 L 315,48 L 395,62 L 455,34 L 535,106 L 610,124 L 670,98 L 730,136 L 785,104" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
        <line x1="315" y1="44" x2="455" y2="30" stroke="#16a34a" strokeWidth="2" strokeDasharray="4 3" />
        <text x="385" y="24" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">顶背离：股价创新高 ↗</text>
        <line x1="610" y1="128" x2="730" y2="140" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" />
        <text x="670" y="154" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">底背离：股价创新低 ↘</text>

        {/* Separator & sub-panel header (generous whitespace below) */}
        <line x1="26" y1="168" x2="795" y2="168" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <text x="32" y="188" fontSize="12" fontWeight="700" fill="currentColor">副图：MACD 指标</text>
        <line x1="150" y1="184" x2="174" y2="184" stroke="#dc2626" strokeWidth="2.4" />
        <text x="180" y="188" fontSize="12" fill="#dc2626">DIF 快线</text>
        <line x1="252" y1="184" x2="276" y2="184" stroke="#0284c7" strokeWidth="2.4" />
        <text x="282" y="188" fontSize="12" fill="#0284c7">DEA 慢线</text>
        <rect x="356" y="179" width="12" height="10" fill="#dc2626" />
        <text x="374" y="188" fontSize="12" fill="currentColor">红柱(DIF&gt;DEA)</text>
        <rect x="480" y="179" width="12" height="10" fill="#16a34a" />
        <text x="498" y="188" fontSize="12" fill="currentColor">绿柱(DIF&lt;DEA)</text>

        {/* Zero line */}
        <line x1="30" y1="268" x2="780" y2="268" strokeWidth="1.2" className={AXIS_LINE} />
        <text x="786" y="272" fontSize="12" fontWeight="700" fill="currentColor">0 轴</text>

        {/* Histograms mathematically consistent with DIF - DEA */}
        {/* Wave 0 negative (x=65..125, DIF<DEA) */}
        <rect x="65" y="268" width="9" height="18" fill="#16a34a" fillOpacity="0.85" />
        <rect x="85" y="268" width="9" height="24" fill="#16a34a" fillOpacity="0.85" />
        <rect x="105" y="268" width="9" height="12" fill="#16a34a" fillOpacity="0.85" />
        {/* Wave 1 positive (tall peak at x=315, DIF>DEA) */}
        <rect x="220" y="256" width="9" height="12" fill="#dc2626" fillOpacity="0.85" />
        <rect x="255" y="246" width="9" height="22" fill="#dc2626" fillOpacity="0.85" />
        <rect x="290" y="232" width="9" height="36" fill="#dc2626" fillOpacity="0.85" />
        <rect x="311" y="220" width="9" height="48" fill="#dc2626" fillOpacity="0.85" />
        <rect x="332" y="238" width="9" height="30" fill="#dc2626" fillOpacity="0.85" />
        <rect x="368" y="256" width="9" height="12" fill="#dc2626" fillOpacity="0.85" />
        {/* Wave 2 positive (smaller peak at x=450 -> Top divergence!) */}
        <rect x="428" y="252" width="9" height="16" fill="#dc2626" fillOpacity="0.85" />
        <rect x="448" y="244" width="9" height="24" fill="#dc2626" fillOpacity="0.85" />
        <rect x="468" y="254" width="9" height="14" fill="#dc2626" fillOpacity="0.85" />
        {/* Wave 3 negative (deep at x=605) */}
        <rect x="570" y="268" width="9" height="28" fill="#16a34a" fillOpacity="0.85" />
        <rect x="595" y="268" width="9" height="42" fill="#16a34a" fillOpacity="0.85" />
        <rect x="615" y="268" width="9" height="36" fill="#16a34a" fillOpacity="0.85" />
        <rect x="640" y="268" width="9" height="18" fill="#16a34a" fillOpacity="0.85" />
        {/* Wave 4 negative (smaller at x=725 -> Bottom divergence!) */}
        <rect x="702" y="268" width="9" height="16" fill="#16a34a" fillOpacity="0.85" />
        <rect x="722" y="268" width="9" height="22" fill="#16a34a" fillOpacity="0.85" />
        <rect x="742" y="268" width="9" height="12" fill="#16a34a" fillOpacity="0.85" />

        {/* Mathematically aligned DIF (red, fast) & DEA (blue, slow) */}
        {/* Crosses:
            1. Golden cross below 0 at (150, 290)
            2. Between x=150..495 DIF >= DEA (red above blue -> matches red bars)
            3. Death cross above 0 at (495, 240)
            4. Between x=495..765 DIF <= DEA (red below blue -> matches green bars) */}
        <path
          d="M 40,294 L 90,308 L 150,290 L 225,256 L 315,214 L 385,244 L 452,226 L 495,240 L 545,274 L 605,310 L 675,282 L 726,294 L 772,262"
          fill="none"
          stroke="#dc2626"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M 40,280 L 90,288 L 150,290 L 225,270 L 315,248 L 385,252 L 452,246 L 495,240 L 545,260 L 605,280 L 675,276 L 726,282 L 772,272"
          fill="none"
          stroke="#0284c7"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Top divergence callout (clear space above peak at y=214..244) */}
        <line x1="315" y1="216" x2="452" y2="240" stroke="#16a34a" strokeWidth="1.8" strokeDasharray="4 3" />
        <text x="385" y="210" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">柱峰值变小（动能衰竭）</text>

        {/* Bottom divergence callout (clear space below y=310) */}
        <line x1="600" y1="315" x2="726" y2="296" stroke="#dc2626" strokeWidth="1.8" strokeDasharray="4 3" />
        <text x="668" y="338" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">绿柱缩窄/抬升（空头衰竭）</text>

        {/* Exact intersections for crosses */}
        <circle cx="150" cy="290" r="6" fill="#dc2626" />
        <line x1="150" y1="296" x2="150" y2="322" stroke="#dc2626" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="150" y="338" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">0 轴下金叉(强买)</text>

        <circle cx="495" cy="240" r="6" fill="#16a34a" />
        <line x1="500" y1="236" x2="526" y2="216" stroke="#16a34a" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="580" y="214" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">0 轴上死叉(强卖)</text>
      </svg>
    ),
  },
  {
    id: 'kdj',
    section: 'sec4',
    colSpan: 'half',
    title: '图 4-3：KDJ 随机震荡指标（Ch8 P21–28）',
    subtitle: 'RSV=(Pn−PL)/(PH−PL)×100 ｜ K=2/3K前+1/3RSV ｜ D=2/3D前+1/3K',
    note: '以近 9 根 K 线为基础，对价格非常灵敏，不用于判断大趋势，常与 MACD 配合寻找入场点。',
    keywords: 'KDJ 随机震荡 RSV 20轴 80轴 金叉 死叉 入场信号',
    svg: (
      <svg viewBox="0 0 400 205" className="w-full h-auto block">
        <rect x="38" y="20" width="330" height="36" fill="#16a34a" fillOpacity="0.10" />
        <rect x="38" y="140" width="330" height="36" fill="#dc2626" fillOpacity="0.10" />
        <line x1="38" y1="56" x2="368" y2="56" stroke="#16a34a" strokeWidth="1.3" strokeDasharray="5 4" />
        <line x1="38" y1="98" x2="368" y2="98" strokeWidth="1" strokeDasharray="4 4" className={GRID_LINE} />
        <line x1="38" y1="140" x2="368" y2="140" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="5 4" />
        <text x="32" y="60" textAnchor="end" fontSize="12" fontWeight="700" fill="#16a34a">80</text>
        <text x="32" y="102" textAnchor="end" fontSize="12" fill="currentColor" opacity="0.7">50</text>
        <text x="32" y="144" textAnchor="end" fontSize="12" fontWeight="700" fill="#dc2626">20</text>
        <path d="M 45,120 L 92,162 L 138,118 L 195,46 L 238,34 L 274,78 L 322,158 L 362,102" fill="none" stroke="#dc2626" strokeWidth="2.2" />
        <path d="M 45,112 L 105,148 L 155,114 L 210,58 L 252,48 L 288,82 L 336,144 L 362,118" fill="none" stroke="#0284c7" strokeWidth="2.2" />
        <circle cx="110" cy="144" r="6" fill="#dc2626" />
        <text x="115" y="194" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">20 轴附近金叉买入</text>
        <circle cx="252" cy="48" r="6" fill="#16a34a" />
        <text x="245" y="16" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">80 轴附近死叉卖出</text>
        <text x="320" y="38" fontSize="12" fill="currentColor" opacity="0.7">超买区</text>
        <text x="320" y="166" fontSize="12" fill="currentColor" opacity="0.7">超卖区</text>
      </svg>
    ),
  },
  {
    id: 'rsi',
    section: 'sec4',
    colSpan: 'half',
    title: '图 4-4：RSI 相对强弱指标（Ch8 P29–34）',
    subtitle: '取近 15 根 K 线收盘价（14 个涨跌差值），比较平均涨跌幅',
    note: '关键轴：50 轴为多空强弱分界线；从超买区跌回 70 轴代表上涨停滞，适合作为出场信号。',
    keywords: 'RSI 相对强弱 30轴 50轴 70轴 80轴 超买 超卖 顶背离',
    svg: (
      <svg viewBox="0 0 400 205" className="w-full h-auto block">
        <rect x="38" y="20" width="330" height="44" fill="#16a34a" fillOpacity="0.10" />
        <rect x="38" y="140" width="330" height="36" fill="#dc2626" fillOpacity="0.10" />
        <line x1="38" y1="44" x2="368" y2="44" stroke="#16a34a" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="38" y1="64" x2="368" y2="64" stroke="#16a34a" strokeWidth="1.3" strokeDasharray="5 4" />
        <line x1="38" y1="102" x2="368" y2="102" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" strokeOpacity="0.5" />
        <line x1="38" y1="140" x2="368" y2="140" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="5 4" />
        <text x="32" y="48" textAnchor="end" fontSize="12" fill="currentColor" opacity="0.7">80</text>
        <text x="32" y="68" textAnchor="end" fontSize="12" fontWeight="700" fill="#16a34a">70</text>
        <text x="32" y="106" textAnchor="end" fontSize="12" fontWeight="700" fill="currentColor">50</text>
        <text x="32" y="144" textAnchor="end" fontSize="12" fontWeight="700" fill="#dc2626">30</text>
        <path d="M 45,112 L 88,162 L 118,132 L 175,78 L 222,30 L 258,74 L 298,46 L 332,76 L 364,118" fill="none" stroke="#7c3aed" strokeWidth="2.6" />
        <line x1="222" y1="28" x2="298" y2="44" stroke="#16a34a" strokeWidth="1.8" strokeDasharray="4 3" />
        <text x="270" y="20" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">RSI 峰值降低（顶背离）</text>
        <circle cx="109" cy="140" r="6" fill="#dc2626" />
        <text x="118" y="194" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">拐头上穿 30 轴买入</text>
        <circle cx="318" cy="64" r="6" fill="#16a34a" />
        <text x="312" y="92" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">跌破 70 轴出场</text>
      </svg>
    ),
  },

  // ===================== SECTION 5: 反转形态与整理形态 =====================
  {
    id: 'hs-top',
    section: 'sec5',
    colSpan: 'half',
    title: '图 5-1：头肩顶（反转看跌 · 包钢股份）',
    badge: 'Ch8 P44–45',
    badgeStyle: { background: 'rgba(22,163,74,0.12)', color: '#16a34a' },
    keywords: '头肩顶 反转 颈线 左肩 头部 右肩 缩量 包钢股份',
    svg: (
      <svg viewBox="0 0 400 220" className="w-full h-auto block">
        <line x1="60" y1="126" x2="365" y2="126" stroke="#0284c7" strokeWidth="2" strokeDasharray="6 4" />
        <text x="64" y="142" fontSize="12" fontWeight="700" fill="#0284c7">颈线（两谷底连线）</text>
        <polyline points="26,164 80,78 124,126 178,28 232,126 276,84 318,126 364,174" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <text x="80" y="68" textAnchor="middle" fontSize="12" fill="currentColor">左肩</text>
        <text x="178" y="20" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">头部</text>
        <text x="276" y="74" textAnchor="middle" fontSize="12" fill="currentColor">右肩（未创新高）</text>
        <circle cx="318" cy="126" r="6" fill="#16a34a" />
        <text x="352" y="114" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">跌破卖出</text>
        <line x1="24" y1="204" x2="376" y2="204" strokeWidth="1.2" className={AXIS_LINE} />
        <rect x="73" y="176" width="14" height="28" fill="#dc2626" fillOpacity="0.7" />
        <rect x="171" y="182" width="14" height="22" fill="#dc2626" fillOpacity="0.55" />
        <rect x="269" y="191" width="14" height="13" fill="#16a34a" fillOpacity="0.6" />
        <text x="200" y="218" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">成交量递减：左肩 → 头部 → 右肩缩量</text>
      </svg>
    ),
  },
  {
    id: 'hs-bottom',
    section: 'sec5',
    colSpan: 'half',
    title: '图 5-2：头肩底（反转看涨 · 万华化学）',
    badge: 'Ch8 P46–47',
    badgeStyle: { background: 'rgba(220,38,38,0.12)', color: '#dc2626' },
    keywords: '头肩底 反转 颈线 放量突破 万华化学',
    svg: (
      <svg viewBox="0 0 400 220" className="w-full h-auto block">
        <line x1="60" y1="86" x2="365" y2="86" stroke="#0284c7" strokeWidth="2" strokeDasharray="6 4" />
        <text x="64" y="76" fontSize="12" fontWeight="700" fill="#0284c7">颈线（两峰顶连线）</text>
        <polyline points="26,38 80,126 124,86 178,162 232,86 276,120 318,86 364,34" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <text x="80" y="144" textAnchor="middle" fontSize="12" fill="currentColor">左肩</text>
        <text x="178" y="176" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">头部（最低）</text>
        <text x="276" y="140" textAnchor="middle" fontSize="12" fill="currentColor">右肩（未创新低）</text>
        <circle cx="318" cy="86" r="6" fill="#dc2626" />
        <text x="352" y="104" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">放量突破</text>
        <line x1="24" y1="204" x2="376" y2="204" strokeWidth="1.2" className={AXIS_LINE} />
        <rect x="73" y="188" width="14" height="16" fill="#16a34a" fillOpacity="0.55" />
        <rect x="171" y="191" width="14" height="13" fill="#16a34a" fillOpacity="0.5" />
        <rect x="269" y="182" width="14" height="22" fill="#dc2626" fillOpacity="0.7" />
        <rect x="311" y="168" width="14" height="36" fill="#dc2626" />
        <text x="200" y="218" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">右肩成交量回升，突破颈线需显著放量确认</text>
      </svg>
    ),
  },
  {
    id: 'm-top',
    section: 'sec5',
    colSpan: 'half',
    title: '图 5-3：双重顶 / M 顶（反转看跌 · 上汽集团）',
    badge: 'Ch8 P48–49',
    badgeStyle: { background: 'rgba(22,163,74,0.12)', color: '#16a34a' },
    keywords: '双重顶 M顶 反转 颈线 缩量 上汽集团',
    svg: (
      <svg viewBox="0 0 400 220" className="w-full h-auto block">
        <line x1="50" y1="114" x2="365" y2="114" stroke="#0284c7" strokeWidth="2" strokeDasharray="6 4" />
        <text x="54" y="130" fontSize="12" fontWeight="700" fill="#0284c7">颈线</text>
        <polyline points="26,158 106,38 186,114 266,42 328,114 366,164" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
        <text x="106" y="28" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">峰 1（放量）</text>
        <text x="266" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">峰 2（量较峰 1 少）</text>
        <circle cx="328" cy="114" r="6" fill="#16a34a" />
        <text x="355" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">卖点</text>
        <line x1="24" y1="204" x2="376" y2="204" strokeWidth="1.2" className={AXIS_LINE} />
        <rect x="99" y="168" width="14" height="36" fill="#dc2626" />
        <rect x="259" y="182" width="14" height="22" fill="#16a34a" fillOpacity="0.7" />
        <text x="200" y="218" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">第二峰成交量明显减弱，跌破颈线确认下跌</text>
      </svg>
    ),
  },
  {
    id: 'w-bottom',
    section: 'sec5',
    colSpan: 'half',
    title: '图 5-4：双重底 / W 底（反转看涨 · 中集集团）',
    badge: 'Ch8 P50–51',
    badgeStyle: { background: 'rgba(220,38,38,0.12)', color: '#dc2626' },
    keywords: '双重底 W底 反转 颈线 放量突破 中集集团',
    svg: (
      <svg viewBox="0 0 400 220" className="w-full h-auto block">
        <line x1="50" y1="88" x2="365" y2="88" stroke="#0284c7" strokeWidth="2" strokeDasharray="6 4" />
        <text x="54" y="78" fontSize="12" fontWeight="700" fill="#0284c7">颈线</text>
        <polyline points="26,38 106,154 186,88 266,150 328,88 366,34" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
        <text x="106" y="170" textAnchor="middle" fontSize="12" fill="currentColor">底 1（缩量）</text>
        <text x="266" y="166" textAnchor="middle" fontSize="12" fill="currentColor">底 2（缩量）</text>
        <circle cx="328" cy="88" r="6" fill="#dc2626" />
        <text x="355" y="106" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">买点</text>
        <line x1="24" y1="204" x2="376" y2="204" strokeWidth="1.2" className={AXIS_LINE} />
        <rect x="99" y="190" width="14" height="14" fill="#16a34a" fillOpacity="0.55" />
        <rect x="259" y="192" width="14" height="12" fill="#16a34a" fillOpacity="0.55" />
        <rect x="321" y="164" width="14" height="40" fill="#dc2626" />
        <text x="200" y="218" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">双底极度缩量，突破颈线须得到成交量激增配合</text>
      </svg>
    ),
  },
  {
    id: 'tri-asc',
    section: 'sec5',
    colSpan: 'half',
    title: '图 5-5：上升三角形整理（倾向向上突破 · 盐津铺子）',
    badge: 'Ch8 P52, P55',
    badgeStyle: { background: 'rgba(220,38,38,0.12)', color: '#dc2626' },
    keywords: '上升三角形 整理形态 向上突破 放量 盐津铺子',
    svg: (
      <svg viewBox="0 0 400 220" className="w-full h-auto block">
        <line x1="40" y1="68" x2="310" y2="68" stroke="#16a34a" strokeWidth="2" strokeDasharray="6 4" />
        <line x1="65" y1="158" x2="305" y2="72" stroke="#dc2626" strokeWidth="2" strokeDasharray="6 4" />
        <text x="160" y="56" textAnchor="middle" fontSize="12" fill="currentColor">水平阻力线（高点相近）</text>
        <text x="180" y="142" fontSize="12" fill="currentColor" opacity="0.7">低点逐步抬高</text>
        <polyline points="26,142 70,70 110,140 162,70 202,108 242,70 264,86 286,70 330,28 368,20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="286" cy="70" r="6" fill="#dc2626" />
        <text x="342" y="52" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">放量向上突破</text>
        <line x1="24" y1="204" x2="376" y2="204" strokeWidth="1.2" className={AXIS_LINE} />
        <rect x="65" y="176" width="12" height="28" fill="#16a34a" fillOpacity="0.6" />
        <rect x="115" y="182" width="12" height="22" fill="#dc2626" fillOpacity="0.55" />
        <rect x="165" y="187" width="12" height="17" fill="#16a34a" fillOpacity="0.55" />
        <rect x="215" y="191" width="12" height="13" fill="#dc2626" fillOpacity="0.5" />
        <rect x="282" y="162" width="14" height="42" fill="#dc2626" />
        <text x="200" y="218" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">整理期量能萎缩；向上突破必须伴随大成交量</text>
      </svg>
    ),
  },
  {
    id: 'tri-desc',
    section: 'sec5',
    colSpan: 'half',
    title: '图 5-6：下降三角形整理（倾向向下跌破 · 虹软/上汽）',
    badge: 'Ch8 P52–54',
    badgeStyle: { background: 'rgba(22,163,74,0.12)', color: '#16a34a' },
    keywords: '下降三角形 整理形态 向下跌破 虹软科技 上汽集团 无需放量',
    svg: (
      <svg viewBox="0 0 400 220" className="w-full h-auto block">
        <line x1="65" y1="36" x2="305" y2="122" stroke="#16a34a" strokeWidth="2" strokeDasharray="6 4" />
        <line x1="40" y1="126" x2="310" y2="126" stroke="#dc2626" strokeWidth="2" strokeDasharray="6 4" />
        <text x="192" y="64" fontSize="12" fill="currentColor" opacity="0.7">高点逐步下移</text>
        <text x="160" y="144" textAnchor="middle" fontSize="12" fill="currentColor">水平支撑线（低点相近）</text>
        <polyline points="26,52 70,124 110,54 162,124 202,86 242,124 264,108 286,124 330,164 368,172" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="286" cy="124" r="6" fill="#16a34a" />
        <text x="342" y="114" textAnchor="middle" fontSize="12" fontWeight="700" fill="#16a34a">跌破无需放量</text>
        <line x1="24" y1="204" x2="376" y2="204" strokeWidth="1.2" className={AXIS_LINE} />
        <rect x="65" y="176" width="12" height="28" fill="#16a34a" fillOpacity="0.6" />
        <rect x="115" y="182" width="12" height="22" fill="#dc2626" fillOpacity="0.55" />
        <rect x="165" y="187" width="12" height="17" fill="#16a34a" fillOpacity="0.55" />
        <rect x="215" y="191" width="12" height="13" fill="#dc2626" fillOpacity="0.5" />
        <rect x="282" y="192" width="14" height="12" fill="#16a34a" />
        <text x="200" y="218" textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.7">整理期振幅与成交量萎缩；向下跌破不必放量</text>
      </svg>
    ),
  },
];

const SECTION_META: Record<
  Exclude<KlineGuideSectionId, 'all'>,
  { heading: string; desc: string; borderColor: string }
> = {
  sec1: {
    heading: '一、第 7 章 · 单根 K 线解剖与全部 9 种形态（Ch7 P13–P19 · 讲义 P12–P13）',
    desc: '三大假设：① 市场行为包容一切（基石）；② 价格以趋势方式演变（核心）；③ 历史会重演。单根 K 线记录周期内 4 个价格：开盘价、收盘价、最高价、最低价。',
    borderColor: '#0284c7',
  },
  sec2: {
    heading: '二、第 7 章 · 五区域划分与全部经典 K 线组合（Ch7 P20–P28 · 讲义 P13）',
    desc: '组合分析两步法：① 逐一分析每根 K 线的实体与影线；② 看最后一根 K 线处于前一根 K 线划分的哪一个区域。',
    borderColor: '#d97706',
  },
  sec3: {
    heading: '三、第 7 章 · 支撑/压力线互换、趋势线与道氏理论（Ch7 P8–11, P29–39 · 讲义 P14）',
    desc: '支撑与压力源自多头、空头、旁观者三类群体的心理价位记忆；趋势线需至少 3 个点验证。',
    borderColor: '#0d9488',
  },
  sec4: {
    heading: '四、第 8 章 · 四大技术指标全图解（Ch8 P3–P34）',
    desc: '核心分工：MA、MACD 属于趋势指标（判定大方向）；KDJ 属于震荡指标（寻找具体入场时机）；RSI 衡量买卖双方强弱与超买超卖。',
    borderColor: '#7c3aed',
  },
  sec5: {
    heading: '五、第 8 章 · 反转形态与整理形态全图解（Ch8 P35–P55）',
    desc: '反转形态预示原有大趋势终结（头肩顶/底、M 顶/W 底）；整理形态休整后多延续原趋势（上升/下降三角形）。向上突破必须放量，向下突破不必放量。',
    borderColor: '#dc2626',
  },
};

export const KlineGuideCanvas: React.FC<KlineGuideCanvasProps> = ({
  activeSection,
  onSelectSection,
  searchQuery = '',
}) => {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleCards = useMemo(() => {
    return CARDS.filter((card) => {
      if (activeSection !== 'all' && card.section !== activeSection) return false;
      if (!normalizedQuery) return true;
      const hay = `${card.title} ${card.subtitle || ''} ${card.note || ''} ${card.keywords}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [activeSection, normalizedQuery]);

  const groupedSections = useMemo(() => {
    const order: Exclude<KlineGuideSectionId, 'all'>[] = ['sec1', 'sec2', 'sec3', 'sec4', 'sec5'];
    return order
      .map((sec) => ({ id: sec, cards: visibleCards.filter((c) => c.section === sec) }))
      .filter((g) => g.cards.length > 0);
  }, [visibleCards]);

  return (
    <div className="flex-1 w-full h-full overflow-y-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 bg-transparent">
      <div className="max-w-5xl mx-auto space-y-6 pb-12">
        {/* Top Banner */}
        <div className="book-page p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-400">
                <TrendingUp className="w-4 h-4" />
                <span>第 7–8 章 · K 线理论与技术分析全图解</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                30 张矢量图解速查手册
              </h2>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300/80 dark:border-stone-700 bg-[var(--paper-surface,#fbf8f1)] dark:bg-stone-800 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors cursor-pointer print:hidden"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>打印 / 导出 PDF</span>
            </button>
          </div>

          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
            严格依据《7.证券投资技术分析理论.pdf》《8.证券投资技术分析.pdf》与《复习课程讲义》P12–P14 绘制。注：原教材以白/黑实体区分阳阴线，本图解统一采用 A 股红涨绿跌配色。
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-stone-300/80 dark:border-stone-700 bg-white/70 dark:bg-stone-900/50 text-stone-800 dark:text-stone-200">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#dc2626]" />
              阳线（红涨 · 收盘 &gt; 开盘）
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-stone-300/80 dark:border-stone-700 bg-white/70 dark:bg-stone-900/50 text-stone-800 dark:text-stone-200">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#16a34a]" />
              阴线（绿跌 · 收盘 &lt; 开盘）
            </span>
          </div>
        </div>

        {/* Module Filter Strip */}
        <div
          role="tablist"
          aria-label="K线图解模块筛选"
          className="flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-1 print:hidden"
        >
          {KLINE_GUIDE_SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectSection(sec.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                    : 'bg-[var(--paper-surface,#fbf8f1)]/90 dark:bg-[#191815]/90 text-stone-700 dark:text-stone-300 border-stone-300/80 dark:border-stone-700 hover:border-rose-400 dark:hover:border-rose-500'
                }`}
              >
                {sec.label}
              </button>
            );
          })}
        </div>

        {/* Empty Search State */}
        {groupedSections.length === 0 ? (
          <div className="book-page p-10 text-center flex flex-col items-center gap-3 text-stone-600 dark:text-stone-400">
            <SearchX className="w-10 h-10 text-stone-400" />
            <p className="text-sm font-medium">当前筛选条件下未找到匹配的图解卡片</p>
            <button
              type="button"
              onClick={() => onSelectSection('all')}
              className="px-4 py-1.5 rounded-md text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
            >
              查看全部模块
            </button>
          </div>
        ) : (
          groupedSections.map(({ id, cards }) => {
            const meta = SECTION_META[id];
            const isSingleRow = id === 'sec1';
            const fullCards = cards.filter((c) => c.colSpan === 'full');
            const halfCards = cards.filter((c) => c.colSpan === 'half');
            const thirdCards = cards.filter((c) => c.colSpan === 'third');

            return (
              <section key={id} id={`kline-${id}`} className="space-y-4">
                <div className="border-l-4 pl-3" style={{ borderColor: meta.borderColor }}>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-stone-100">
                    {meta.heading}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 leading-relaxed">
                    {meta.desc}
                  </p>
                </div>

                {fullCards.map((card) => (
                  <article
                    key={card.id}
                    className="rounded-xl border border-stone-300/80 dark:border-stone-700/80 bg-[var(--paper-surface,#fbf8f1)]/92 dark:bg-[#191815]/92 p-4 sm:p-5 space-y-2.5 text-slate-800 dark:text-stone-100"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold">{card.title}</h4>
                      {card.subtitle && (
                        <span className="text-xs text-stone-600 dark:text-stone-400 font-mono">
                          {card.subtitle}
                        </span>
                      )}
                    </div>
                    <div className="overflow-x-auto">{card.svg}</div>
                    {card.note && (
                      <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                        {card.note}
                      </p>
                    )}
                  </article>
                ))}

                {isSingleRow && thirdCards.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {thirdCards.map((card) => (
                      <article
                        key={card.id}
                        className="rounded-xl border border-stone-300/80 dark:border-stone-700/80 bg-[var(--paper-surface,#fbf8f1)]/92 dark:bg-[#191815]/92 p-4 flex flex-col gap-2 text-slate-800 dark:text-stone-100"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-bold">{card.title}</h4>
                          {card.badge && (
                            <span
                              className="text-xs px-2 py-0.5 rounded-full font-semibold shrink-0"
                              style={card.badgeStyle}
                            >
                              {card.badge}
                            </span>
                          )}
                        </div>
                        <div className="overflow-x-auto">{card.svg}</div>
                        {card.note && (
                          <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                            {card.note}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}

                {halfCards.length > 0 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {halfCards.map((card) => (
                      <article
                        key={card.id}
                        className="rounded-xl border border-stone-300/80 dark:border-stone-700/80 bg-[var(--paper-surface,#fbf8f1)]/92 dark:bg-[#191815]/92 p-4 flex flex-col gap-2 text-slate-800 dark:text-stone-100"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-bold">{card.title}</h4>
                          {card.badge && (
                            <span
                              className="text-xs px-2 py-0.5 rounded-full font-semibold shrink-0"
                              style={card.badgeStyle}
                            >
                              {card.badge}
                            </span>
                          )}
                        </div>
                        {card.subtitle && (
                          <p className="text-xs font-mono text-stone-600 dark:text-stone-400">
                            {card.subtitle}
                          </p>
                        )}
                        <div className="overflow-x-auto">{card.svg}</div>
                        {card.note && (
                          <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                            {card.note}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>
    </div>
  );
};
