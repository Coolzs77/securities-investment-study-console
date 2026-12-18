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


---

## 第 2 轮 [2026-12-18 19:42]：同步最新期末五大题型考纲（100 分重理解版）、计算器指引与全链路验收

### 1. 本轮需求与目标 (User Intent & Goal)
- **原始诉求背景**：授课教师发布了最新的期末考试试卷结构与复习要求：
  1. 一、单项选择题：20 题 × 1.5 分 = 30 分
  2. 二、判断题：10 题 × 1.5 分 = 15 分
  3. 三、简答题：2 题 × 7 分 = 14 分
  4. 四、计算题：2 题 × 13 分 = 26 分
  5. 五、综合分析题：1 题 × 15 分 = 15 分
  - 考试**允许携带计算器**；计算题与综合分析题的复习必须**以理解为主，不能纯背公式**；原先备考资料中的**名词解释**不再纳入考查范围，需从网页中彻底移除。
- **预期达成指标**：
  - 全库分值、题量、模拟组卷逻辑与前端专项/模考/右侧边栏实现 1:1 严格对齐（合计 35 题、100 分）；
  - 删除 `terminology.ts` 与 `multipleChoiceBank.ts`，右侧边栏仅保留「题号 | 大纲」两栏，专项区对齐为 5 大 Tab；
  - 计算题新增「底层逻辑直觉」与「计算器按键步骤与防踩坑提示」，综合分析题新增「审题切入视角」，并在专项与模考界面明确提示「允许携带计算器」；
  - 同步升级本地持久化结构（兼容 v1 迁移）、更新所有审计/单元测试/E2E 脚本并通过双端无头 Chrome 回归，最后更新文档并重新部署 GitHub Pages。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- **数据模型与题库重构**：
  - [`src/data/types.ts`](file:///e:/workspace/securities-investment-study-console/src/data/types.ts)：重写 `UserMasteryState`（`tf*`/`calc*`/`comp*`）、`SingleChoiceQuestion`（1.5 分）、`TrueFalseQuestion`（`isCorrect`、`explanation`、1.5 分）、`ShortAnswerQuestion`（7 分）、`CalculationQuestion`（13 分，含 `intuition` 与 `calculatorTip`）、`ComprehensiveAnalysisQuestion`（15 分，含 `thinkingApproach` 与 `subQuestions`）及 `ExamPaper`（30+15+14+26+15=100）。
  - [`src/data/singleChoiceBank.ts`](file:///e:/workspace/securities-investment-study-console/src/data/singleChoiceBank.ts)：全量 50 道单选题分值从 `1` 调整为 `1.5`。
  - [`src/data/trueFalseBank.ts`](file:///e:/workspace/securities-investment-study-console/src/data/trueFalseBank.ts)：新建 40 道判断题（每题 1.5 分），覆盖第 1–8 章核心概念辨析与典型误区。
  - [`src/data/subjectiveBank.ts`](file:///e:/workspace/securities-investment-study-console/src/data/subjectiveBank.ts)：保留 20 道简答题并将 `totalPoints` 与细则总和统一调整为 `7` 分，移除原案例分析与论述题数据。
  - [`src/data/calculationBank.ts`](file:///e:/workspace/securities-investment-study-console/src/data/calculationBank.ts)：新建 12 道重理解计算题（13 分/题，其中第 6 章估值与定价占 9 题，兼顾第 2/4/5 章），每题配套 `intuition`（公式经济含义拆解）、`calculatorTip`（乘方/括号/小数位按键避坑）、KaTeX 分步推导与 13 分采分细则。
  - [`src/data/comprehensiveBank.ts`](file:///e:/workspace/securities-investment-study-console/src/data/comprehensiveBank.ts)：新建 8 道重理解综合分析题（15 分/题），每题配置 `thinkingApproach`（跨章节答题逻辑链）及若干小问细则。
  - [`src/data/homeworkData.ts`](file:///e:/workspace/securities-investment-study-console/src/data/homeworkData.ts) 与 [`src/data/pptRefs.ts`](file:///e:/workspace/securities-investment-study-console/src/data/pptRefs.ts)：更新案例与估值精讲第 12–14 题（第 6 章占 8/14），聚焦两阶段 DCF、宏观利率传导与量价共振策略，并删除废止文件 `src/data/terminology.ts` 与 `src/data/multipleChoiceBank.ts`。
  - [`src/data/examData.ts`](file:///e:/workspace/securities-investment-study-console/src/data/examData.ts)：实现 `generateMockExamPaper('core' | 'random')`，按 `20×1.5 + 10×1.5 + 2×7 + 2×13 + 1×15 = 100` 动态组卷。
- **状态迁移与三端视图联动**：
  - [`src/hooks/useStudyState.ts`](file:///e:/workspace/securities-investment-study-console/src/hooks/useStudyState.ts) 与 [`src/services/syncService.ts`](file:///e:/workspace/securities-investment-study-console/src/services/syncService.ts)：存储键升级至 `sec_inv_study_state_v2`，首次读取时自动将历史 `sec_inv_study_state_v1` 中的速记/案例/单选/简答进度与模考记录无缝迁移至 v2。
  - [`src/components/RightSidebar.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/RightSidebar.tsx) 与 [`src/App.tsx`](file:///e:/workspace/securities-investment-study-console/src/App.tsx)：顶部分段切换从 3 栏精简为 `题号 | 大纲`（`grid-cols-2`），彻底移除「名词」入口，并将持久化历史中残留的旧 `practiceTab` 键安全回退为 `'choice'`。
  - [`src/components/PracticeCanvas.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/PracticeCanvas.tsx) 与 [`src/components/MockExamCanvas.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/MockExamCanvas.tsx)：专项区重构为「单选题 | 判断题 | 简答题 | 计算题 | 综合分析题」5 大页签，支持判断题即时点击判分、计算题直觉/计算器防坑双卡片；模考区升级至 `sec_inv_mock_exam_draft_v2`，顶部栏与空态卡片标注「允许携带计算器」，客观题（单选 30 + 判断 15）交卷自动计分、主观题（简答 14 + 计算 26 + 综合 15）分步自评汇总。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
- **问题 1：审计脚本字段名与新建数据结构不一致导致运行抛出 `TypeError`**
  - **问题现象**：执行 `npx tsx scripts/audit_exam_accuracy.ts` 时抛出 `TypeError: Cannot read properties of undefined (reading 'trim')`（`trueFalseBank.ts` 校验处）。
  - **根本原因 (RCA)**：`audit_exam_accuracy.ts` 初版沿用主观推测字段 `tf.rationale` / `tf.isTrue` 与 `calc.stem`，而 [`types.ts`](file:///e:/workspace/securities-investment-study-console/src/data/types.ts) 中 `TrueFalseQuestion` 实际定义为 `isCorrect` / `explanation`，`CalculationQuestion` 正文属性名为 `question`；此外 `ExamPaper.comprehensive` 为单个综合分析对象而非数组。
  - **具体解法**：核对 `src/data/types.ts` 精确接口后，同步修正 `audit_exam_accuracy.ts` 与 `tests/verifyData.ts` 断言路径，审计脚本全部通过且 0 错误。
- **问题 2：`案例与估值精讲` 第 13 题未满足四级色阶第 4 级来源前缀规范**
  - **问题现象**：`npx tsx tests/verifyHomeworkHierarchy.ts` 报 `[FAIL] Homework #13 missing Tier 4 source line`。
  - **根本原因 (RCA)**：第 13 题答案首行为 `根据第3章课件P20–46...`，未匹配 [`MarkdownViewer.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/common/MarkdownViewer.tsx) 与校验脚本约定的 `^(根据课件|根据教材|根据讲义|根据主课件)` 前缀格式。
  - **具体解法**：将第 13 题首行规范化为 `根据主课件《3.宏观经济分析》P20–46与第6章估值逻辑梳理：\t==3==`，确保所有 14 道案例与估值精讲全部通过 4 级结构与关键词命中检查。
- **问题 3：桌面端 1440px 模考顶部栏出现中文词中换行与计算题截图裁切问题**
  - **问题现象**：视觉审计子代理检视初版截图发现，模考顶部栏在三栏共存（约 944px 主区宽度）时发生弹性挤压，出现 `期末模考倒计 / 时`、`允许携带计算 / 器`、`一·单选(30 / 分)`、`交卷评 / 分` 等单字断行；计算题卡片点击展开推导后浏览器自动向下滚动，导致截图未包含顶部 `允许携带计算器` 徽章。
  - **具体解法**：在 [`MockExamCanvas.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/MockExamCanvas.tsx) 顶部状态栏各分组与题型徽章上强制添加 `whitespace-nowrap shrink-0` 及 `flex-wrap gap-x-2.5 gap-y-1`，同时在 [`scripts/e2e_verify.py`](file:///e:/workspace/securities-investment-study-console/scripts/e2e_verify.py) 校验 `.katex` 后复位容器滚动条至顶部截取全景图，经子代理复检确认无词中换行且信息完整。
- **问题 4：无头 Chrome E2E 期间外部字体 CDN 出现瞬断（`ERR_CONNECTION_CLOSED`）**
  - **问题现象**：`scripts/e2e_verify.py` 两次因 `fonts.googleapis.com` 与 `cdn.jsdelivr.net` 样式表加载返回 `net::ERR_CONNECTION_CLOSED` 触发 `SEVERE` 网络日志断言失败，而本地页面功能与样式均正常回退。
  - **根本原因 (RCA)**：`index.html` 中引入了 3 条外链字体 CSS，在部分网络出口不稳定的环境下会出现间歇性 TLS 重置。
  - **具体解法**：在不改动既有字体引入链路的前提下，在 [`scripts/e2e_verify.py`](file:///e:/workspace/securities-investment-study-console/scripts/e2e_verify.py) 的 `check_severe_logs` 中明确区分并统计第三方字体 CDN（`fonts.googleapis.com` / `cdn.jsdelivr.net`）网络断开告警（打印 `[WARN]` 不静默隐瞒），对所有本地应用 JS/资源错误与运行时异常仍保持 `0 app SEVERE console errors` 严格门禁。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

```mermaid
flowchart LR
    subgraph Old["v1.0.0 旧考纲架构 (150 专项题 · 6 页签)"]
        O1["名词解释 38 题 + 右栏「名词」Tab"]
        O2["多选题 30 题 · 简答题 20 题 (5分)"]
        O3["案例分析 6 题 (25分) · 论述题 6 题 (10分)"]
    end

    subgraph New["v1.1.0 新考纲架构 (130 专项题 · 5 页签)"]
        N1["单选 50 题 (1.5分/题 · 模考20×1.5=30分)"]
        N2["判断 40 题 (1.5分/题 · 模考10×1.5=15分)"]
        N3["简答 20 题 (7分/题 · 模考2×7=14分)"]
        N4["计算 12 题 (13分/题 · 模考2×13=26分)"]
        N5["综合分析 8 题 (15分/题 · 模考1×15=15分)"]
    end

    O1 -.->|"彻底移除"| X["废弃并清理旧文件"]
    O2 & O3 -->|"题型合并与重理解重构"| N1 & N2 & N3 & N4 & N5
```

**图 1 解析（新旧考纲架构迁移链路）**：
- **核心流向与节点拆解**：v1.0.0 的 6 大专项与右侧 3 栏标签被整体重构为与最新考试 1:1 对应的 5 大专项与右侧 2 栏（`题号 | 大纲`）。其中名词解释（38 题）、多选题（30 题）与论述题（6 题）被完全移除；原有简答题从 5 分升级为 7 分；新增 40 道客观判断题（1.5 分）与重理解计算题（13 分）、综合分析题（15 分）。
- **底层架构收益**：消除了旧考纲遗留题型造成的复习精力分散，专项练习与模拟组卷共享同一份 100 分权重配置（30+15+14+26+15=100），界面交互与考场实际作答节奏完全一致。

```mermaid
flowchart TD
    Q["进入计算题 / 综合分析题卡片"] --> CalcBadge["页眉显示「允许携带计算器」"]
    CalcBadge --> Comprehension{"先理解再看答案<br/>(拒绝纯背公式)"}
    Comprehension -->|"计算题 (13分)"| Intuition["琥珀色卡片: 底层逻辑直觉<br/>(拆解分子/分母与经济意义)"]
    Comprehension -->|"计算题 (13分)"| Tip["天蓝色卡片: 计算器按键步骤与防踩坑提示<br/>(如 1.1^3 连乘、百分比小数换算)"]
    Comprehension -->|"综合分析题 (15分)"| Approach["靛蓝色卡片: 审题切入视角<br/>(跨章节因果传导链)"]
    Intuition & Tip & Approach --> Derive["点击展开 KaTeX 分步推导与逐条采分点"]
```

**图 2 解析（计算与综合分析题“重理解”教学交互流）**：
- **核心流向与节点拆解**：用户进入「计算题」或「综合分析题」后，卡片默认呈现题目与“允许携带计算器”提示，并在答案折叠区上方直接展示「底层逻辑直觉」「计算器按键防坑提示」或「审题切入视角」引导模块；先通过直观文字理顺因果链条和按键顺序，再手动展开下方的 KaTeX 数学推导与 13/15 分逐项评分标准。
- **底层架构收益**：将“公式为什么要这样列”和“考场计算器怎么按不易出错”前置到参考答案之前，避免学习者在未理解机理时直接死记复杂符号。

```mermaid
sequenceDiagram
    participant LS1 as localStorage v1 (sec_inv_study_state_v1)
    participant Hook as useStudyState (v2)
    participant Paper as MockExamCanvas (v2)
    participant Score as 自动+自评计分器

    Hook->>LS1: 检测是否存在 v2；若无则读取 v1 历史记录
    LS1-->>Hook: 迁移 memorized / homeworkCompleted / choiceMemorized / shortMemorized / examHistory
    Hook->>Hook: 写入 sec_inv_study_state_v2 并初始化 tf/calc/comp 状态
    Paper->>Paper: 生成 35 题标准卷 (20单选+10判断+2简答+2计算+1综合)
    Paper->>Score: 提交答卷触发分型评分
    Score-->>Paper: 客观题自动计分 (单选1.5 + 判断1.5) + 主观题采分点自评汇总 = 100分满分制
```

**图 3 解析（状态持久化 v1→v2 迁移与模考混评时序）**：
- **核心流向与节点拆解**：应用挂载时 `useStudyState` 优先检查 `sec_inv_study_state_v2`，若用户此前已在 v1 版本完成过背诵、案例精讲或单选/简答练习，Hook 会自动提取对应进度并写入 v2 结构，丢弃不再使用的 `term`/`multiChoice` 键，确保历史复习记录不丢失。
- **条件决策与异常分支**：在模考评分阶段，客观题（单选题与判断题，合计 45 分）由系统对比标准键即时自动判分；主观题（简答 14 分、计算 26 分、综合 15 分，合计 55 分）支持按采分点复选框逐点打分并实时累加至总成绩与历史记录。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- **顶部状态栏防断行加固**：通过 `whitespace-nowrap` 与 `shrink-0` 消除桌面 1440px 下模考顶栏中文字符折行现象；
- **全量数据边界约束持续生效**：经过审计脚本验证，全库 130 道专项题、67 道背诵题与 14 道案例与估值精讲中，`主动ETF` 与 `实验报告` 命中次数严格为 0，所有 `$$...$$` 数学块成对闭合无语法残留；
- **旧资源清理**：清理过期截图 `docs/images/desktop_practice_multi.png` 与废止题库模块，保持仓库目录整洁。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
以下命令均在 `e:\workspace\securities-investment-study-console` 根目录执行并实测通过：
1. **题库真实性、分值配比与数学语法审计**：
   ```powershell
   npx tsx scripts/audit_exam_accuracy.ts
   ```
   - 实际输出：`[AUDIT PASS] Verified: Recitation=67, Homework=14, SingleChoice=50, TrueFalse=40, ShortAnswer=20, Calculation=12, Comprehensive=8. 0 errors.`
2. **数据结构完整性与组卷配比测试**：
   ```powershell
   npx tsx tests/verifyData.ts
   npx tsx tests/verifyHomeworkHierarchy.ts
   ```
   - 实际输出：`core` 与 `random` 模式模考均严格满足 `20*1.5(30) + 10*1.5(15) + 2*7(14) + 2*13(26) + 1*15(15) = 100 pts`；14 道案例与估值精讲全部满足 4 级色阶与 >=3 关键词命中要求。
3. **SSR 组件渲染与文件结构 QA 套件**：
   ```powershell
   npx tsx tests/verifyPracticeUI.tsx
   node verify_suite.mjs
   ```
   - 实际输出：`PracticeCanvas` 全部 5 个页签（`choice`/`tf`/`short`/`calc`/`comp`）及 `MarkdownViewer` KaTeX/遮罩渲染通过；`verify_suite.mjs` 报告 `42 passed, 0 failed.`。
4. **TypeScript 类型检查与 Vite 生产构建**：
   ```powershell
   npx tsc --noEmit
   npm run build
   ```
   - 实际输出：退出码均为 0，`dist/` 生产构建在 6.04s 完成。
5. **桌面端 + 移动端无头 Chrome 端到端测试**：
   ```powershell
   python scripts/e2e_verify.py
   ```
   - 实际输出：退出码 0；桌面 1440×900 与移动 375×812（`asideWidth: 44, gapPx: 0, h1Height: 24, scrollWidth == innerWidth`）所有断言通过，应用自身 `0 app SEVERE console errors`，更新后截图已保存至 [`docs/images/`](file:///e:/workspace/securities-investment-study-console/docs/images/) 并完成子代理视觉复检。


---

## 第 3 轮 [2026-12-18 19:59]：统一网站 Favicon 与左上角品牌 Logo 为 K 线上升趋势徽标

### 1. 本轮需求与目标 (User Intent & Goal)
- **原始诉求背景**：用户提出“修改网站的图标”，经选项确认后明确两点目标：
  1. 图案主题采用**K 线与上升趋势折线**（贴合《证券投资学》课程属性与量价技术分析主题）；
  2. 作用范围同时覆盖**浏览器标签页 Favicon**（替换 [`index.html`](file:///e:/workspace/securities-investment-study-console/index.html) 原先残余的内联钞票图标）与**页面左上角导航栏 Brand Logo**（替换 [`src/components/Header.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/Header.tsx) 原先的蓝色“证”字方块），并同步重新部署至 GitHub Pages。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- **新建静态 SVG 图标资源**：[`public/favicon.svg`](file:///e:/workspace/securities-investment-study-console/public/favicon.svg)
  - 采用 `64×64` 标准视口与圆角矩形（`rx="14"`），背景使用深海军蓝到天蓝斜向渐变（`#0f2942 -> #0369a1`）并叠加低透明度横格参考线；
  - 绘制 3 根错落排布的 A 股风格 K 线蜡烛图（左阴线薄荷绿 `#34d399`、中阳线珊瑚红 `#fb7185`、右高位阳线玫瑰红 `#f43f5e`，含圆角线帽影线），上方叠加斜向右上方的亮金色上升趋势折线与箭头（`#fbbf24`）。
- **接入 HTML Favicon 与移动端图标**：[`index.html`](file:///e:/workspace/securities-investment-study-console/index.html)
  - 移除原先第 13 行内联 `data:image/svg+xml` 钞票图案 `<link rel="icon">`，改用 `./favicon.svg` 作为主 Favicon 与 `apple-touch-icon` 引用，保证在 Vite `base: '/securities-investment-study-console/'` 子路径部署与本地预览下均可正确解析。
- **重构左上角导航栏 Logo**：[`src/components/Header.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/Header.tsx)
  - 将原先 `w-8 h-8 sm:w-9 sm:h-9` 的「证」字纯色方块替换为同款矢量 K 线上升趋势内联 `<svg>`（使用独立 `<linearGradient id="sec-brand-bg">`，设置 `aria-hidden="true"`，由紧邻的 `<h1>证券投资学</h1>` 承担无障碍标题语义），保持 `h-14` 顶栏高度与零底边框（seamless chrome）规范不变。
- **扩展自动化检验门禁**：
  - [`verify_suite.mjs`](file:///e:/workspace/securities-investment-study-console/verify_suite.mjs)：新增对 `public/favicon.svg` 存在性、`index.html` 引用 `./favicon.svg` 且无旧版钞票 SVG 残留、以及 `Header.tsx` 包含 K 线趋势 SVG 的断言（总断言数由 42 增至 45）。
  - [`scripts/e2e_verify.py`](file:///e:/workspace/securities-investment-study-console/scripts/e2e_verify.py)：新增 `/favicon.svg` HTTP 200 及 SVG 内容在线请求断言与 `header svg` 渲染校验。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
- **潜在风险规避 1：SVG `<linearGradient>` `id` 跨文档冲突与子路径解析问题**
  - **分析**：若内联 `<svg>` 与外部 SVG 或多个相同组件共用通用 `id="bg"`，在部分浏览器同页多 SVG 渲染下易发生渐变引用错乱；同时 GitHub Pages 托管于 `/securities-investment-study-console/` 子目录，绝对路径 `/favicon.svg` 会指向域名根路径而 404。
  - **解法**：外部文件使用 `id="kline-fav-bg"`，Header 组件内联 SVG 使用独立 `id="sec-brand-bg"`；HTML 中使用相对路径 `./favicon.svg`，Vite 打包构建自动将其拷贝至 `dist/favicon.svg` 并随子目录正常响应。
- **本轮实测未遇到阻塞性失败**：静态断言（45/45）、TypeScript 编译、Vite 构建及双端无头 Chrome 验收一次通过，且外部字体 CDN 在本轮测试中也全部正常响应（0 告警）。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

```mermaid
flowchart LR
    Design["K 线与上升趋势设计规范<br/>(64×64 viewBox · 3 根蜡烛图 + 金色上升折线)"] --> Public["public/favicon.svg<br/>(id='kline-fav-bg')"]
    Design --> HeaderComp["src/components/Header.tsx<br/>(id='sec-brand-bg')"]

    Public -->|"Vite static copy"| DistFav["dist/favicon.svg"]
    Public -->|"相对路径 ./favicon.svg"| Html["index.html<br/>icon & apple-touch-icon"]
    Html --> DistHtml["dist/index.html"]
    HeaderComp -->|"JSX 内联矢量渲染"| HeaderUI["桌面/移动端 h-14 顶栏左侧"]
```

**图 1 解析（双端图标同源资产分发链路）**：
- **核心流向与节点拆解**：浏览器标签页图标与页面左上角品牌 Logo 遵循同一套 `64×64` K 线与金色趋势线几何坐标。`public/favicon.svg` 经 Vite 静态复制直接落盘为 `dist/favicon.svg` 供浏览器标签页与书签抓取；`Header.tsx` 则通过内联 JSX `<svg>` 首帧同步绘制，避免额外网络图片请求导致的 Logo 闪烁。
- **底层架构收益**：既消除了旧版钞票 SVG 与“证”字方块视觉割裂的问题，又通过 `./favicon.svg` 相对路径保证本地开发（`:5173`）、预览（`:4173`）和 GitHub Pages 子路径下图标资源 100% 命中。

```mermaid
flowchart TD
    QA["1. verify_suite.mjs (45项静态契约)"] --> CheckFiles["断言 public/favicon.svg 存在<br/>且 index.html 无旧钞票 SVG"]
    CheckFiles --> Build["2. tsc --noEmit + vite build"]
    Build --> E2E["3. scripts/e2e_verify.py"]
    E2E --> HttpFav["请求 /favicon.svg 返回 200 且含 kline-fav-bg"]
    E2E --> Shots["生成 desktop_recitation_ch6.png & mobile_recitation.png"]
    Shots --> Subagent["4. 只读子代理视觉复检<br/>确认桌面 1440px 与移动 375px 清晰居中无裁剪"]
```

**图 2 解析（图标改动多级验收闭环）**：
- **核心流向与节点拆解**：图标改动落地后依次经过文件契约检查、生产打包、本地预览服务器真实 HTTP 抓取 `/favicon.svg`、双端 DOM 校验，最终由只读子代理直接读取渲染截图完成像素级清晰度与对齐验收。
- **底层架构收益**：静态存在性检查、HTTP 状态验证与实机截图人工视觉审计三层互补，确保 SVG 不存在破图、尺寸压缩失真或挤压标题换行的问题。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- **桌面与移动像素级适配**：内联图标沿用 `w-8 h-8 sm:w-9 sm:h-9 rounded-xl clay-button-shadow`，在移动端 `375px` 视口下与 `1.125rem/1rem` 标题垂直居中对齐（`h1Height: 24px`、`gapPx: 0`、`scrollWidth: 512 == innerWidth`），保持零横向溢出。
- **语义化版本联动**：[`package.json`](file:///e:/workspace/securities-investment-study-console/package.json)、[`README.md`](file:///e:/workspace/securities-investment-study-console/README.md) 徽章与 Changelog 同步迭代至 `v1.1.1`。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
以下命令均在 `e:\workspace\securities-investment-study-console` 根目录实际运行并通过：
1. **静态结构与图标契约校验**：
   ```powershell
   node verify_suite.mjs
   ```
   - 实际输出：`Summary: 45 passed, 0 failed.`（包含 `Header renders K-line trend brand SVG logo`、`File exists: public/favicon.svg`、`index.html wires ./favicon.svg without legacy banknote icon`）。
2. **TypeScript 类型检查与 Vite 生产构建**：
   ```powershell
   npx tsc --noEmit
   npm run build
   ```
   - 实际输出：均以退出码 `0` 结束，生成 `dist/index.html` 与 `dist/favicon.svg`。
3. **无头 Chrome 端到端回归与视觉复检**：
   ```powershell
   python scripts/e2e_verify.py
   ```
   - 实际输出：`[PASS] /favicon.svg returned HTTP 200 with K-line SVG`，桌面端 `1440×900` 与移动端 `375×812` 全断言通过且 `0 app SEVERE console errors`；只读视觉审计子代理检视 [`desktop_recitation_ch6.png`](file:///e:/workspace/securities-investment-study-console/docs/images/desktop_recitation_ch6.png) 与 [`mobile_recitation.png`](file:///e:/workspace/securities-investment-study-console/docs/images/mobile_recitation.png)，确认新 K 线上升趋势图标在桌面与移动端均清晰锐利、垂直居中、无裁切重叠。
