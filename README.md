# 《证券投资学》备考控制台 (Securities Investment Study Console)

[![Version](https://img.shields.io/badge/version-1.3.0-blue.svg)](file:///e:/workspace/securities-investment-study-console/package.json)
[![Updated](https://img.shields.io/badge/updated-2026--12--26-teal.svg)](file:///e:/workspace/securities-investment-study-console/DEV_JOURNAL.md)
[![React](https://img.shields.io/badge/React-18.3.1-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.4.6-646cff.svg)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4.19-38bdf8.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](file:///e:/workspace/securities-investment-study-console/LICENSE)

《证券投资学》课程备考复习控制台，基于 React 18 + Vite 6 + TypeScript + Tailwind CSS + KaTeX 构建。题库与解析严格以《证券投资学26秋_复习课程讲义.pdf》（33 页）及主讲教师第 1–8 章课件（共 425 页）为唯一数据来源（不包含《主动ETF》及课程实验报告）。

- **在线访问地址**：https://coolzs77.github.io/securities-investment-study-console/
- **最新考纲同步**：对齐最新期末考试通知（共 35 题、120 分钟、满分 100 分，**考试允许携带计算器**，计算题与综合分析题以**原理理解**为核心、不纯背公式；已移除「名词解释」「多选题」「论述题」）。

---

## 📊 数据规模与模块分工

| 功能模块 | 数据规模 | 核心内容与交互特性 | 对应组件 |
| :--- | :--- | :--- | :--- |
| **全书速记** | 8 章 · 67 题 | 覆盖第 1–8 章完整知识树；支持 4 级色阶排版、KaTeX 公式、`Space` 键仅遮盖绿色小标题与关键词和纸胶带遮罩 | [RecitationCanvas](file:///e:/workspace/securities-investment-study-console/src/components/RecitationCanvas.tsx) |
| **案例与估值精讲** | 14 道大题（第 6 章占 8 题） | 聚焦第 6 章两阶段 DCF、PE/PB/PS/PEG、CAPM、DDM（宁沪高速/茅台）、安全边际（福耀玻璃）及跨章综合传导 | [HomeworkCanvas](file:///e:/workspace/securities-investment-study-console/src/components/HomeworkCanvas.tsx) |
| **题型专项** | 5 大题型（130 题） | 单选题 50 题（1.5 分）+ 判断题 40 题（1.5 分，即时判分）+ 简答题 20 题（7 分）+ **计算题 12 题（13 分，附底层直觉与计算器按键防坑提示）** + **综合分析题 8 题（15 分，附审题切入视角与分问采分点）** | [PracticeCanvas](file:///e:/workspace/securities-investment-study-console/src/components/PracticeCanvas.tsx) |
| **期末模考** | 35 题 · 100 分标准卷 | 严格对齐最新配比：**单选 20×1.5（30分）+ 判断 10×1.5（15分）+ 简答 2×7（14分）+ 计算 2×13（26分）+ 综合分析 1×15（15分）= 100 分**，120 分钟倒计时，标明允许携带计算器 | [MockExamCanvas](file:///e:/workspace/securities-investment-study-console/src/components/MockExamCanvas.tsx) |
| **K线与技术图解** | 5 大模块 · 30 张矢量图 | 依据第 7–8 章课件与讲义 P12–P14 绘制：单根 K 线解剖与 9 种形态、五区域与 5 类经典组合、支撑压力互换/趋势线/道氏理论、MA/MACD/KDJ/RSI 四大指标及头肩/双顶底/三角形形态；支持关键词检索、模块筛选与打印导出 PDF | [KlineGuideCanvas](file:///e:/workspace/securities-investment-study-console/src/components/KlineGuideCanvas.tsx) |

---

## 🏗️ 系统架构与数据流转

```mermaid
flowchart LR
    subgraph Sources["本地真实数据源"]
        H["证券投资学26秋_复习课程讲义.pdf<br/>(33页: 考纲要点与概念体系)"]
        S["课件 1~8 章 PDF<br/>(425页: 工具/市场/宏观/行业/财报/估值/技术分析)"]
    end

    subgraph Extract["数据提取与校准"]
        PY["scripts/extract_sources.py<br/>(pymupdf 逐页抽取)"]
        JSON["scripts/extracted/*.json"]
    end

    subgraph Data["TypeScript 题库层 (src/data/)"]
        R["chapters1to4Data & chapters5to8Data<br/>(8章 · 67道速记 + KaTeX公式)"]
        HW["homeworkData.ts<br/>(14道案例与第6章估值精讲)"]
        EX["singleChoice + trueFalse + subjective + calculation + comprehensive<br/>(50单选 + 40判断 + 20简答 + 12计算 + 8综合 = 130题)"]
    end

    subgraph App["前端三栏控制台 (src/)"]
        UI["Header / LeftSidebar / RightSidebar (题号|大纲)<br/>7套纸张纹理 · 7种字体 · A-/A+缩放"]
        Canvas["Recitation / Homework / Practice (5Tab) / MockExam<br/>理解直觉面板 · 计算器提示 · 100分模考自动/自评判分"]
        State["useStudyState (v2兼容v1迁移) + syncService<br/>(sec_inv_* 本地存储 & 云同步)"]
    end

    H & S --> PY --> JSON --> R & HW & EX --> Canvas
    State <--> Canvas
    UI <--> Canvas
```

---

## 🖼️ 实机界面截图

| 案例与估值精讲（第 6 章） | 题型专项（判断题即时判分） |
| :---: | :---: |
| ![案例与估值精讲](docs/images/desktop_case_valuation.png) | ![题型专项判断题](docs/images/desktop_practice_tf.png) |

| 题型专项（计算题直觉与计算器防坑） | 期末模考（35 题 100 分新考纲） |
| :---: | :---: |
| ![题型专项计算题](docs/images/desktop_practice_calc.png) | ![期末模考](docs/images/desktop_mock_exam.png) |

| 桌面端第 6 章公式速记 | 移动端自适应与图标轨（375px 视口） |
| :---: | :---: |
| ![桌面端第6章速记](docs/images/desktop_recitation_ch6.png) | ![移动端全书速记](docs/images/mobile_recitation.png) |

| 第 7–8 章 K 线与技术分析全图解（30 张 SVG） |
| :---: |
| ![K线与技术图解](docs/images/desktop_kline_guide.png) |

---

## 🛠️ 本地运行与校验命令

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器
npm run dev

# 3. 数据真实性、分值配比与 QA 校验
npx tsx scripts/audit_exam_accuracy.ts
npx tsx tests/verifyData.ts
npx tsx tests/verifyHomeworkHierarchy.ts
npx tsx tests/verifyPracticeUI.tsx
node verify_suite.mjs

# 4. 类型检查、生产包构建与双端无头 Chrome E2E 验收
npx tsc --noEmit
npm run build
python scripts/e2e_verify.py

# 5. 一键部署至 GitHub Pages
npm run deploy
```

---

## 📝 更新日志 (Changelog)

| 版本 | 日期 | 变更摘要 |
| :--- | :--- | :--- |
| **v1.3.0** | 2026-12-26 | 新增「K线与技术图解」独立控制台模块（[`KlineGuideCanvas.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/KlineGuideCanvas.tsx)），涵盖第 7–8 章全部 30 张内联 SVG 矢量图解（单根 K 线、五区域与组合、支撑压力与道氏理论、MA/MACD/KDJ/RSI 四大指标、头肩/双顶底/三角形形态），支持模块筛选、搜索过滤与打印导出；同步输出离线单文件 HTML 手册 |
| **v1.1.1** | 2026-12-18 | 将浏览器标签页 Favicon（[`public/favicon.svg`](file:///e:/workspace/securities-investment-study-console/public/favicon.svg)）与左上角导航栏 Logo 统一升级为“K 线与上升趋势折线”SVG 徽标，替换旧版内联钞票 Favicon 与“证”字方块 |
| **v1.1.0** | 2026-12-18 | 对齐最新期末五大题型与分值（单选 20×1.5=30、判断 10×1.5=15、简答 2×7=14、计算 2×13=26、综合分析 1×15=15）；彻底移除名词解释、多选题与论述题；为计算题与综合分析题新增“底层逻辑直觉 / 计算器按键步骤与防踩坑提示 / 审题切入视角”理解型教学模块，标注允许携带计算器；升级本地存储至 `sec_inv_study_state_v2` 并保留 `v1` 自动迁移 |
| **v1.0.0** | 2026-12-16 | 完成《证券投资学》8 章速记（67 题）、第 6 章重点估值案例精讲（14 题）、6 大专项题库及 100 分模考控制台构建、双端 E2E 验收与 GitHub Pages 部署 |
