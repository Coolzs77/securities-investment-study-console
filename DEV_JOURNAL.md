# 《证券投资学》备考控制台 研发实录 (DEV_JOURNAL)

## 第 1 轮 [2026-12-16 11:20]：从零提取 8 章课件与复习讲义，构建《证券投资学》备考控制台并完成双端 E2E 验收与部署

### 1. 本轮需求与目标 (User Intent & Goal)
- **原始诉求**：参考《国际金融》备考控制台（`international-finance-study-console`）的三栏物理书页交互架构与 `course-study-console` 流水线，严格以 `E:\Downloads\文档类\第二学位\证券投资学\hs\证券投资学26秋_复习课程讲义.pdf`（33 页）及 `E:\Downloads\文档类\第二学位\证券投资学\课件\1~8.pdf`（425 页）为真实数据源，制作《证券投资学》网页应用并同步部署至 GitHub Pages。
- **边界约束**：
  1. 明确不纳入 `0.主动ETF.pdf` 与 `实验报告/` 目录下的 7 份 `.docx`；
  2. 将原“平时作业本”槽位改造为 **「案例与估值精讲」**，重点突出第 6 章《股票估值方法》的各类估值计算与真实企业案例；
  3. 题型专项与期末模考 100% 对齐讲义第 3 页公布的官方期末题型与分值（单选 `20×1=20`、多选 `10×2=20`、简答 `5×5=25`、案例分析 `1×25=25`、论述 `1×10=10`，合计 100 分）。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- **PDF 原文提取与校准**：编写 [`scripts/extract_sources.py`](file:///e:/workspace/securities-investment-study-console/scripts/extract_sources.py)，使用 `pymupdf` 的 `get_text("text", sort=True)` 抽取 `handout.json`（33 页，27,191 字符）与 `ch01.json`–`ch08.json`（425 页），随后生成章节目录索引与第 5–6 章计算例题原文片段。
- **类型扩展与四维题库**：
  - [`src/data/types.ts`](file:///e:/workspace/securities-investment-study-console/src/data/types.ts)：新增 `MultipleChoiceQuestion`、`CaseAnalysisSubQuestion`、`CaseAnalysisQuestion`，并将 `ExamPaper` / `ExamUserAnswers` / `ExamUserScores` 调整为“20 单选 + 10 多选 + 5 简答 + 1 案例 + 1 论述 = 100 分”。
  - [`src/data/chapters1to4Data.ts`](file:///e:/workspace/securities-investment-study-console/src/data/chapters1to4Data.ts) 与 [`src/data/chapters5to8Data.ts`](file:///e:/workspace/securities-investment-study-console/src/data/chapters5to8Data.ts)：整理 8 章共 67 道独立速记卡，内嵌 `$$...$$` KaTeX 数学公式（CAPM、DDM、两阶段 FCF、PE/PB/PS/PEG、DOL、MACD/KDJ/RSI、除权参考价）。
  - [`src/data/homeworkData.ts`](file:///e:/workspace/securities-investment-study-console/src/data/homeworkData.ts)：编写 14 道「案例与估值精讲」，其中第 1–7 题全部围绕第 6 章估值计算（2022 模拟卷 25 分压轴案例、大商股份 PE、茅台 vs 五粮液 PEG、宁沪高速 DDM+CAPM 敏感性四连算、茅台 DDM、福耀玻璃 FCF 安全边际对比万华/锦州港、两阶段 DCF 与回归求 β）。
  - [`src/data/terminology.ts`](file:///e:/workspace/securities-investment-study-console/src/data/terminology.ts)：完整收录讲义 P27–P28 全部 38 条名词解释。
  - [`src/data/singleChoiceBank.ts`](file:///e:/workspace/securities-investment-study-console/src/data/singleChoiceBank.ts)、[`src/data/multipleChoiceBank.ts`](file:///e:/workspace/securities-investment-study-console/src/data/multipleChoiceBank.ts)、[`src/data/subjectiveBank.ts`](file:///e:/workspace/securities-investment-study-console/src/data/subjectiveBank.ts)：建设 50 道单选、30 道多选、20 道简答、6 道 25 分案例分析与 6 道 10 分论述，置顶保留 2022 模拟卷全部原题。
- **交互与前端组件改造**：
  - [`src/components/PracticeCanvas.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/PracticeCanvas.tsx)：重构为单选题、多选题、名词解释、简答题、案例分析、论述题 6 个标签页；新增多选题复选与“提交判定”精确集合比对（标出漏选、错选与标准答案）以及案例分析分小题展开与采分点清单。
  - [`src/components/MockExamCanvas.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/MockExamCanvas.tsx)：支持“生成 2022 模拟精选卷”与“随机智能组卷”，实现单选/多选交卷自动判分及简答/案例分小问/论述四维度自评计分。
  - [`src/hooks/useStudyState.ts`](file:///e:/workspace/securities-investment-study-console/src/hooks/useStudyState.ts) 与 [`src/services/syncService.ts`](file:///e:/workspace/securities-investment-study-console/src/services/syncService.ts)：全面隔离使用 `sec_inv_*` 本地存储与同步命名空间。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
- **问题 1：LaTeX 公式定界符兼容问题**
  - **现象与根因**：检查 [`MarkdownViewer.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/common/MarkdownViewer.tsx) 源码发现，正则 `MATH_TOKEN_REGEX` 刻意仅匹配 `$$...$$` 与 `\(...\)`，不解析单 `$`，以防止中文金融文本中出现美元金额（如 `$100`）时误触发数学渲染。同时 Tier 4 灰字溯源行正则最初仅识别 `根据课件|根据教材`。
  - **解法**：所有题库公式统一使用 `$$...$$` 写法（独立成行自动按块级居中公式渲染，行内嵌写则按行内公式渲染），并在 `MarkdownViewer.tsx` 中扩展 `/^(根据课件|根据教材|根据讲义|根据主课件)/`，随后通过 `audit_exam_accuracy.ts` 检查所有 `$$` 成对闭合。
- **问题 2：讲义第 32–33 页模拟卷文本与真实边界核校**
  - **现象与根因**：原始 PDF 在 2022 模拟卷部分存在“单选第 1 题缺失 D 项”“单选第 10 题 CAPM 结果 `5.17%` 印为 `0.051`”“案例分析第 (2) 问给定 `r=3.77%` 而增速为 `3%、5%、8%`（当 `g >= r` 时单阶段永续公式不收敛）”等客观情况。
  - **解法**：严格忠实还原原题数字，不擅自篡改真题数据；在单选第 1 题补齐“完全垄断”干扰项并在解析说明，在案例分析第 (2)/(3) 问给出严格符号推导（如 $V_{3\%} \approx 133.77 \cdot FCF_0$、三年收益率 $\frac{46.305}{PE_0} - 1$）以及 `g >= r` 须切换两阶段模型的工程化解析。
- **问题 3：QA 校验拦截的两个细微缺陷**
  - **现象**：首次运行 `verifyHomeworkHierarchy.ts` 报第 4、7 题匹配关键词不足 3 个；`verify_suite.mjs` 报 `Header.tsx` 含 `border-b`。
  - **根因**：第 4、7 题答案中使用简称（如 `CAPM`）而 `keywords` 数组中填写了全称（`资本资产定价模型`）；`Header.tsx` 的 `border-black/15` 误命中了 `includes('border-b')` 子串匹配。
  - **解法**：对齐第 4、7 题关键词数组与正文用词，并将 `verify_suite.mjs` 改为正则 `/<header[^>]*\bborder-b\b/` 精确检测 `<header>` 标签本身，复测 100% 通过。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

```mermaid
flowchart TD
    PDF["10 份本地真实 PDF<br/>(讲义33p + 课件1~8章425p)"] --> Extract["extract_sources.py<br/>pymupdf sort=True 提取"]
    Extract --> VerifySrc{"排除规则检查<br/>0.主动ETF & 实验报告?"}
    VerifySrc -->|已剔除| Banks["TS 四维题库<br/>67速记 · 14估值案例 · 38名词 · 112专项"]
    Banks --> Audit["audit_exam_accuracy.ts<br/>校验 $$ 闭合 / 选项 / 采分点总分"]
    Audit --> Build["Vite 6 + React 18 生产构建"]
    Build --> E2E["Selenium 无头 Chrome<br/>1440×900 & 375×812 实机验收"]
```

**图 1 解析（数据溯源与工程校验流水线）**：
- **核心流向**：从本地 PDF 原文件经 Python 抽取后进入结构化 JSON，再映射到 TypeScript 题库，最终通过静态审计、SSR 渲染测试和浏览器端到端验收才允许部署上线。
- **条件决策与异常分支**：在抽取层后设置排除规则检查，通过 `audit_exam_accuracy.ts` 自动拦截任何含 `主动ETF` 或 `实验报告` 字样的条目、未闭合 `$$` 数学公式以及分值求和不等于 `25`/`10`/`100` 的配置错误。
- **底层工程收益**：把数据准确性问题前置到编译和测试阶段暴露，保证前端渲染和模拟考自动计分不出现运行时错算。

```mermaid
sequenceDiagram
    actor User as 考生
    participant App as PracticeCanvas / MockExamCanvas
    participant Math as MarkdownViewer (KaTeX)
    participant State as useStudyState (sec_inv_*)

    User->>App: 勾选多选题选项 (如 A, B, C) 并点击“提交判定”
    App->>App: 排序比对 selectedKeys === correctKeys
    App->>Math: 渲染题干/解析中的 $$...$$ 公式与 4 级色阶文本
    Math-->>User: 输出精确标色（绿=全对/琥珀=漏选/红=错选）与解析
    User->>App: 点击“掌握”或交卷提交 100 分模考
    App->>State: 写入 localStorage (sec_inv_study_state_v1) 并同步云端
```

**图 2 解析（多选题与 100 分模考交互判分时序）**：
- **核心流向**：考生在专项或模考面板选择多选答案后，由前端执行集合全等比对，随后通过 `MarkdownViewer` 渲染包含数学推导的解析与采分点，并将掌握状态或成绩历史持久化到本地命名空间 `sec_inv_*`。
- **条件决策与异常分支**：多选题必须完全匹配 `correctKeys` 才计满分（模考 +2 分），漏选与错选均不得分，同时在界面上用绿色实线、琥珀色虚线“漏选”标记与红色“错选”标记清晰反馈每项状态；存储键名独立于《国际金融》的 `if_*`，避免双课程并行复习时互相覆盖。
- **底层工程收益**：无后端即可实现完整的判分、历史成绩留存和多设备跨端同步体验。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- **第 6 章计算专题强化**：在「案例与估值精讲」中集中呈现 PE、PEG、宁沪高速 DDM 四情景敏感性、茅台 DDM vs FCF、福耀玻璃保守/激进 FCF 安全边际与 2022 模拟卷 25 分大题的完整分步 KaTeX 推导。
- **双端布局护栏达标**：桌面端 `1440×900` 字号按钮 `A+` 实测正文从 `21.08px` 缩放至 `22.32px`；移动端 `375×812` 下 `asideWidth = 44px`、`gapPx = 0`、`header h1` 高度 `24px`（单行不换行）、`scrollWidth === innerWidth`（无横向溢出），双端控制台 `SEVERE` 报错均为 0。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
- **可复现校验命令**：
  - `npx tsx scripts/audit_exam_accuracy.ts` → `[AUDIT PASS] Verified: Recitation=67, Homework=14, Terms=38, SingleChoice=50, MultiChoice=30, ShortAnswer=20, Case=6, Essay=6. 0 errors.`
  - `npx tsx tests/verifyData.ts` → 全部断言通过（8 章、38 名词、`2022-core` 与 `random` 模考卷总分均为 100 分）。
  - `npx tsx tests/verifyHomeworkHierarchy.ts` → 14 道案例与估值精讲全部满足 4 级层次与 >= 3 个关键词。
  - `npx tsx tests/verifyPracticeUI.tsx` → 6 大题型 Tab SSR 渲染及 KaTeX/标题遮罩全部通过。
  - `node verify_suite.mjs` → `Summary: 34 passed, 0 failed.`
  - `npx tsc --noEmit && npm run build` → `dist/` 打包成功（0 报错）。
  - `python scripts/e2e_verify.py` → 桌面端与移动端所有断言通过，`0 SEVERE` 报错，实机截图已归档至 [`docs/images/`](file:///e:/workspace/securities-investment-study-console/docs/images/)。
