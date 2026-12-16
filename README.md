# 《证券投资学》备考控制台 (Securities Investment Study Console)

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](file:///e:/workspace/securities-investment-study-console/package.json)
[![Updated](https://img.shields.io/badge/updated-2026--12--16-teal.svg)](file:///e:/workspace/securities-investment-study-console/DEV_JOURNAL.md)
[![React](https://img.shields.io/badge/React-18.3.1-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.4.6-646cff.svg)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4.19-38bdf8.svg)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](file:///e:/workspace/securities-investment-study-console/LICENSE)

《证券投资学》课程备考复习控制台，基于 React 18 + Vite 6 + TypeScript + Tailwind CSS + KaTeX 构建。题库与解析严格以《证券投资学26秋_复习课程讲义.pdf》（33 页，含考纲复习总结、38 条名词解释与 2022 学年期末模拟卷）及主讲教师第 1–8 章课件（共 425 页）为唯一数据来源（不包含《主动ETF》及课程实验报告）。

- **在线访问地址**：https://coolzs77.github.io/securities-investment-study-console/

---

## 📊 数据规模与模块分工

| 功能模块 | 数据规模 | 核心内容与交互特性 | 对应组件 |
| :--- | :--- | :--- | :--- |
| **全书速记** | 8 章 · 67 题 | 覆盖第 1–8 章完整知识树；支持 4 级色阶排版、KaTeX 公式、`Space` 键仅遮盖绿色小标题与关键词和纸胶带遮罩 | [RecitationCanvas](file:///e:/workspace/securities-investment-study-console/src/components/RecitationCanvas.tsx) |
| **案例与估值精讲** | 14 道大题（第 6 章占 7 题） | 聚焦第 6 章 PE/PB/PS/PEG、CAPM、DDM（宁沪高速/茅台）、自由现金流贴现（福耀玻璃安全边际）及 2022 模拟卷压轴案例 | [HomeworkCanvas](file:///e:/workspace/securities-investment-study-console/src/components/HomeworkCanvas.tsx) |
| **题型专项** | 6 大题型（150 题） | 单选题 50 题 + **多选题 30 题（交互复选与精准判分）** + 名词解释 38 题 + 简答题 20 题 + **案例分析 6 题** + 论述题 6 题 | [PracticeCanvas](file:///e:/workspace/securities-investment-study-console/src/components/PracticeCanvas.tsx) |
| **期末模考** | 100 分标准卷 | 严格按讲义第 3 页配比组卷（单选 20×1 + 多选 10×2 + 简答 5×5 + 案例 1×25 + 论述 1×10 = 100 分），120 分钟倒计时与采分点自评 | [MockExamCanvas](file:///e:/workspace/securities-investment-study-console/src/components/MockExamCanvas.tsx) |

---

## 🏗️ 系统架构与数据流转

```mermaid
flowchart LR
    subgraph Sources["本地真实数据源"]
        H["证券投资学26秋_复习课程讲义.pdf<br/>(33页: 考纲/38名词/2022模拟卷)"]
        S["课件 1~8 章 PDF<br/>(425页: 证券工具/市场/宏观/行业/财报/估值/技术分析)"]
    end

    subgraph Extract["数据提取与校准"]
        PY["scripts/extract_sources.py<br/>(pymupdf 逐页抽取)"]
        JSON["scripts/extracted/*.json"]
    end

    subgraph Data["TypeScript 题库层 (src/data/)"]
        R["chapters1to4Data & chapters5to8Data<br/>(8章 · 67道速记 + KaTeX公式)"]
        HW["homeworkData.ts<br/>(14道案例与第6章估值精讲)"]
        EX["terminology + singleChoice + multipleChoice + subjectiveBank<br/>(38名词 + 50单选 + 30多选 + 20简答 + 6案例 + 6论述)"]
    end

    subgraph App["前端三栏控制台 (src/)"]
        UI["Header / LeftSidebar / RightSidebar<br/>7套纸张纹理 · 7种字体 · A-/A+缩放"]
        Canvas["Recitation / Homework / Practice / MockExam<br/>多选判分 · 案例分问核对 · 100分模考"]
        State["useStudyState + syncService<br/>(sec_inv_* 本地存储 & 云同步)"]
    end

    H & S --> PY --> JSON --> R & HW & EX --> Canvas
    State <--> Canvas
    UI <--> Canvas
```

---

## 🖼️ 实机界面截图

| 案例与估值精讲（第 6 章） | 题型专项（多选题交互判分） |
| :---: | :---: |
| ![案例与估值精讲](docs/images/desktop_case_valuation.png) | ![题型专项多选题](docs/images/desktop_practice_multi.png) |

| 期末模考（100 分标准卷） | 移动端自适应与图标轨（375px 视口） |
| :---: | :---: |
| ![期末模考](docs/images/desktop_mock_exam.png) | ![移动端全书速记](docs/images/mobile_recitation.png) |

---

## 🛠️ 本地运行与校验命令

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器
npm run dev

# 3. 数据真实性与 QA 校验
npx tsx scripts/audit_exam_accuracy.ts
npx tsx tests/verifyData.ts
npx tsx tests/verifyHomeworkHierarchy.ts
npx tsx tests/verifyPracticeUI.tsx
node verify_suite.mjs

# 4. 构建生产包与双端无头 Chrome E2E 验收
npm run build
python scripts/e2e_verify.py

# 5. 一键部署至 GitHub Pages
npm run deploy
```

---

## 📝 更新日志 (Changelog)

| 版本 | 日期 | 变更摘要 |
| :--- | :--- | :--- |
| **v1.0.0** | 2026-12-16 | 完成《证券投资学》8 章速记（67 题）、第 6 章重点估值案例精讲（14 题）、6 大专项题库（含新增多选题与案例分析交互）及 100 分真实期末模考控制台构建、双端 E2E 验收与 GitHub Pages 部署 |
