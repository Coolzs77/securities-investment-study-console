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


---

## 第 4 轮 [2026-12-20 15:16]：导出全量《证券投资学》单文件 Markdown 复习总稿

### 1. 本轮需求与目标 (User Intent & Goal)
- **原始诉求背景**：用户希望将备考控制台中的全部复习内容整理为一个独立的 `.md` 文件，便于离线查阅、打印或使用 Typora / Obsidian / VS Code 集中复习。
- **预期达成指标**：
  - 从 [`src/data/`](file:///e:/workspace/securities-investment-study-console/src/data/) 现有已验证 TypeScript 题库直接程序化无损导出，杜绝手工转录错漏；
  - 完整包含考纲配比表、目录、67 道全书速记、14 道案例与估值精讲以及 130 道五大专项题库（共计 211 条学习条目）；
  - 清洗前端专用的 `==3==` 等色阶标记，保留完整 KaTeX `$$...$$` 公式与层级列表，并验证 `$$` 成对闭合及无重复页码标注。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- **新增导出脚本**：[`scripts/export_review_md.ts`](file:///e:/workspace/securities-investment-study-console/scripts/export_review_md.ts)
  - 汇总导入 `chaptersMeta`、`recitationQuestions`、`homeworkQuestions`、`singleChoiceQuestions`、`trueFalseQuestions`、`shortAnswerQuestions`、`calculationQuestions`、`comprehensiveQuestions` 及 `RECITATION_PPT_REFS` / `HOMEWORK_PPT_REFS`；
  - 实现 `cleanMarkdown()` 清理前端 `MarkdownViewer` 专用的 `\t==\d+==` 标记并去除行尾多余空白；
  - 实现 `stripTrailingPptTag()` 去除速记题干末尾已有的页码括注，避免与 `RECITATION_PPT_REFS` 叠加重复；
  - 输出结构按「最新期末考纲配比表 -> 目录 -> 第一部分（8 章 67 题速记）-> 第二部分（14 题案例与估值精讲）-> 第三部分（单选 50 + 判断 40 + 简答 20 + 计算 12 + 综合分析 8）」组织。
- **生成复习总稿产物**：[`docs/证券投资学_期末复习全书汇总.md`](file:///e:/workspace/securities-investment-study-console/docs/证券投资学_期末复习全书汇总.md)（`255028` 字节、`3130` 行）。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
- **问题现象**：初版导出抽检第 48 行发现标题出现重复页码标注：`#### 1. 【核心必背】证券市场对经济、上市公司及个人的影响 (讲义p3)（讲义p3）`。
- **根本原因 (RCA)**：`recitation.ts` 部分条目的 `title` 本身已携带末尾页码括注，脚本直接追加 `RECITATION_PPT_REFS[q.id]` 后产生双重引用。
- **具体解法**：在 [`scripts/export_review_md.ts`](file:///e:/workspace/securities-investment-study-console/scripts/export_review_md.ts) 增加 `stripTrailingPptTag()` 正则清洗函数（与前端 `RecitationCanvas.tsx` 处理思路保持一致），重新生成后校验 `dupRefs: 0`，第 48 行恢复为 `#### 1. 【核心必背】证券市场对经济、上市公司及个人的影响（讲义p3）`。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

```mermaid
flowchart LR
    subgraph Data["src/data/ TypeScript 题库 (211 条)"]
        R["recitation.ts (67)"]
        H["homework.ts (14)"]
        EX["examData.ts (50+40+20+12+8=130)"]
        REF["pptRefs.ts (页码映射)"]
    end

    Script["scripts/export_review_md.ts<br/>(cleanMarkdown + stripTrailingPptTag)"]
    Out["docs/证券投资学_期末复习全书汇总.md<br/>(255,028 B · 3,130 行 · 668 个 $$)"]

    R & H & EX & REF --> Script --> Out
```

**图 1 解析（单文件 Markdown 无损导出流水线）**：
- **核心流向与节点拆解**：导出脚本直接消费前端网页使用的同一份 `src/data/` 源文件与 `pptRefs.ts` 映射，经统一清洗（去除渲染器私有 `==N==` 标记与重复页码括注）后拼接为标准 GitHub Flavored Markdown + KaTeX 公式文档。
- **底层架构收益**：网页端与离线复习文档共用单一数据源，后续若题库有修正只需重跑 `npx tsx scripts/export_review_md.ts` 即可同步刷新，避免多份文档内容漂移。

```mermaid
flowchart TD
    Top["标题 + 考纲配比表 (100分 · 允许携带计算器)"] --> TOC["交互目录 (锚点导航)"]
    TOC --> P1["第一部分: 8 章核心速记 (67 题)"]
    TOC --> P2["第二部分: 案例与估值精讲 (14 题 · 第6章 8 题)"]
    TOC --> P3["第三部分: 五大专项题库 (130 题)"]
    P3 --> T1["单选 50 (1.5分) & 判断 40 (1.5分)"]
    P3 --> T2["简答 20 (7分) & 计算 12 (13分·含直觉与按键提示)"]
    P3 --> T3["综合分析 8 (15分·含审题视角与分问细则)"]
```

**图 2 解析（复习总稿文档信息层级）**：
- **核心流向与节点拆解**：文档开篇交代最新期末分值配比与计算器说明，接着用章节目录串联速记、第 6 章重点估值案例与五大专项题库；计算题与综合分析题完整保留“底层逻辑直觉 / 计算器按键步骤 / 审题切入视角”引用块和逐项采分细则。
- **底层架构收益**：适配 Typora、Obsidian、VS Code 等常见 Markdown 阅读器的原生大纲与公式渲染，便于按题型或按章节快速检索及导出 PDF 打印。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- 清除全部前端私有排版标记（`==1==`、`==2==`、`==3==` 命中数均为 `0`）；
- 完整保留 `668` 个 `$$` 定界符并确认成对平衡（`balancedMath: true`）；
- 消除全部标题重复页码标注（`dupRefs: 0`）。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
在 `e:\workspace\securities-investment-study-console` 根目录执行：
```powershell
npx tsx scripts/export_review_md.ts
```
- **实际输出**：`[EXPORT PASS] Wrote E:\workspace\securities-investment-study-console\docs\证券投资学_期末复习全书汇总.md (255028 bytes, 3130 lines)`
- **完整性校验结果**：`recitation=67`、`hw=14`、`singleChoice+trueFalse=90`（50+40）、`short=20`、`calc=12`、`comp=8`（合计 `211` 条）；`doubleDollarCount=668`（`balancedMath: true`）；`==1==`/`==2==`/`==3==` 均为 `0`；`dupRefs=0`。正文题库不含《主动ETF》及课程实验报告（仅文档顶部数据范围说明中出现一次“不包含《主动ETF》及课程实验报告”）。


---

## 第 5 轮 [2026-12-20 15:24]：修复复习总稿 Markdown 行内数学公式定界符（`$$` → `$`）

### 1. 本轮需求与目标 (User Intent & Goal)
- **原始诉求与现象反馈**：用户打开上轮导出的 [`docs/证券投资学_期末复习全书汇总.md`](file:///e:/workspace/securities-investment-study-console/docs/证券投资学_期末复习全书汇总.md) 后截图反馈：行内公式（如 `FCF = CFO - CFI - 利息支出`、`g`、`r = R_f + \beta(R_m - R_f)`、`WACC`、`V`）全部被编辑器渲染成了独占一行的块级公式，且导致 `**资本资产定价模型（CAPM）**` 粗体解析断裂。
- **预期达成指标**：
  - 区分“正文行内公式”与“独立公式行”：正文中嵌入的 `$$...$$` 转为标准 Markdown 行内公式 `$...$`（同时避免误转义货币 `$`）；
  - 整行仅为单个公式的独立行继续保留 `$$...$$` 居中块级展示；
  - 重新导出并校验行内 `$` 与独立 `$$` 定界符 100% 成对平衡。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- **修改导出脚本**：[`scripts/export_review_md.ts`](file:///e:/workspace/securities-investment-study-console/scripts/export_review_md.ts)
  - 新增 `convertInlineMath(line)` 并接入 `cleanMarkdown()` 按行处理逻辑：
    - 若整行去首尾空白后满足 `/^\$\$[^$]+\$\$$/`，原样保留为块级公式 `$$...$$`；
    - 否则先用占位符 `\u0000MATH_i\u0000` 保护该行内所有 `$$...$$`（去除公式内部首尾空格并改为 `$...$`），再将残余裸单 `$` 转义为 `\$`，最后还原占位符，确保安全无误伤。
- **重新生成**：[`docs/证券投资学_期末复习全书汇总.md`](file:///e:/workspace/securities-investment-study-console/docs/证券投资学_期末复习全书汇总.md)（`254,448` 字节、`3,130` 行）。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
- **问题现象**：导出的 Markdown 在 Typora / Obsidian 等通用阅读器中，将原本写在句子中间的变量（如 `$g$`、`$WACC$`、`$V$`）全部渲染为居中独占一行的大公式，同时打断了同一行内的 `**...**` 加粗渲染。
- **根本原因 (RCA)**：前端网页 [`MarkdownViewer.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/common/MarkdownViewer.tsx) 为了避免货币符号（如 `$100`）误触发数学公式，在 `src/data/` 中统一采用 `$$...$$` 作为行内/块级共用定界符并在 DOM 层按上下文决定 `displayMode`；但标准 Markdown 解析器一律将 `$$...$$` 视为块级公式，导致直导直出出现换行错乱。
- **具体解法**：在导出脚本中增加 `convertInlineMath()` 做语义转换，只把纯公式行保留为 `$$...$$`，其余行内嵌套公式全部转为 `$...$`。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

```mermaid
flowchart TD
    Line["读取清洗后的单行文本"] --> Check{"是否匹配纯公式行?<br/>^\\$\\$[^$]+\\$\\$$"}
    Check -->|"是"| Keep["保留 $$...$$<br/>(独立块级居中公式)"]
    Check -->|"否"| HasDD{"是否含行内 $$...$$?"}
    HasDD -->|"否"| Plain["原样输出"]
    HasDD -->|"是"| Protect["占位符保护 $$inner$$ → $inner.trim()$"]
    Protect --> Escape["转义行内其余裸单 $ → \\$"]
    Escape --> Restore["还原占位符输出行内公式"]
```

**图 1 解析（按行公式定界符语义分流）**：
- **核心流向与节点拆解**：导出脚本逐行判断是否为独立公式行；独立公式行原样保留 `$$...$$`，正文混合行先用占位符暂存公式体并改为 `$...$`，防止与货币符号 `$` 冲突，最后还原文本。
- **底层架构收益**：既保留了网页端数据源零单 `$` 冲突的安全性，又让离线 Markdown 符合 Typora / Obsidian / VS Code / GitHub 的通用数学公式渲染标准。

```mermaid
flowchart LR
    Before["转换前: 668 个 $$ (全部块级化)<br/>**CAPM**计算... $$r=...$$ → 换行+断粗"] --> Fix["convertInlineMath()"]
    Fix --> After["转换后: 44 行独立 $$...$$<br/>+ 580 个行内 $ (290 对 $...$)"]
```

**图 2 解析（转换前后定界符分布对比）**：
- **核心流向与节点拆解**：原本混合在正文中的 290 对 `$$...$$` 全部收敛为标准行内 `$...$`，仅保留 44 个纯公式推演行为独立块级 `$$...$$`。
- **底层架构收益**：解决句子中间变量被迫换行与 Markdown 加粗标记外露的问题，大幅提升复习阅读与 PDF 排版紧凑度。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- 自动去除转换后行内公式首尾多余空格（如 `$$ g $$` → `$g$`），满足严格解析器（如 Pandoc / GitHub GFM）对行内 `$` 紧邻内容的要求；
- 经抽检用户截图对应段落（第 1158–1175 行），`FCF`、`g`、`r`、`WACC`、`V` 全部恢复为流畅行内渲染，`CAPM` 加粗正常闭合。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
在 `e:\workspace\securities-investment-study-console` 根目录执行：
```powershell
npx tsx scripts/export_review_md.ts
```
- **实际输出**：`[EXPORT PASS] Wrote E:\workspace\securities-investment-study-console\docs\证券投资学_期末复习全书汇总.md (254448 bytes, 3130 lines)`
- **正则平衡校验**：`displayEquationLines=44`、`badInlineDoubleCount=0`（无正文行残留 `$$`）、`singleDollarTotal=580`（`singleDollarBalanced=true`）、`oddSingleLineCount=0`（无单行 `$` 未闭合）。


---

## 第 6 轮 [2026-12-25 15:20]：对齐《国际金融》同步架构与 UI 交互规范（`dweet.cc` 云端同步、自定义章节选择器、客观题记忆与历史错题、沉浸模式、侧栏动态进度）

### 1. 本轮需求与目标 (User Intent & Goal)
- **原始诉求**：用户要求先将实测验证过的云端同步方案（基于 `https://dweet.cc` + 自定义短账号 + 直达快照二维码 + 离线口令兜底 + 挂载竞态防护）沉淀更新到 `/course-study-console` skill，同时把《证券投资学》备考控制台（`securities-investment-study-console`）的同步机制、章节筛选器、题型专项作答记忆与错题追踪、沉浸做题排版、Portal 弹窗以及左侧导航栏进度/折叠按钮样式全部对齐《国际金融》最新版设计原则。
- **兼容性边界**：保留既有 `sec_inv_study_state_v2` 本地存储键名与 `v1` 迁移逻辑、全部 8 章课程题库、5 大官方期末题型（单选/判断/简答/计算/综合分析）以及 `100` 分模考蓝图，仅新增向后兼容的可选字段。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- **Skill 规范同步更新**：
  - 更新 [`SKILL.md`](file:///C:/Users/86166/.gemini/config/skills/course-study-console/SKILL.md)、[`full-pipeline-runbook.md`](file:///C:/Users/86166/.gemini/config/skills/course-study-console/references/full-pipeline-runbook.md) 与 [`data-schema-and-qa.md`](file:///C:/Users/86166/.gemini/config/skills/course-study-console/references/data-schema-and-qa.md)，移除已失效的 `textdb.online` 方案，写入 `dweet.cc` 严格写校验、纯 JS `sha256Hex`、`didMountRef` 挂载防覆盖、直达快照二维码及判断题（`tf`）对称记忆规范。
- **云端同步与状态持久层重构**：
  - [`src/data/types.ts`](file:///e:/workspace/securities-investment-study-console/src/data/types.ts)：在 `UserMasteryState` 中新增可选字段 `practiceChoiceAnswers`、`practiceChoiceWrongCounts`、`practiceTfAnswers`、`practiceTfWrongCounts` 与 `practiceAttempted`。
  - [`src/services/syncService.ts`](file:///e:/workspace/securities-investment-study-console/src/services/syncService.ts)：完全移除 `textdb.online`，迁移至 `https://dweet.cc/dweet/for/` 与 `https://dweet.cc/get/latest/dweet/for/`；使用命名空间 `sec-inv-study-console-nwafu-v3:`、键前缀 `si_nwafu_`、离线口令前缀 `SI3:`；实现纯 JS `sha256Hex`、12s 超时控制、响应体载荷一致性校验（`this === 'succeeded' && content.p === encoded`）、`hasLocalStorage()` SSR 安全保护、`generateMobileDirectUrl`（优先直达快照 `?account=...&p=SI3:...`，超 2000 字符自动裁剪 `examHistory` 或回退 `sync=pull`）及 `checkUrlParamsOnStartup`。
  - [`src/hooks/useStudyState.ts`](file:///e:/workspace/securities-investment-study-console/src/hooks/useStudyState.ts)：增加 `didMountRef`（首帧仅调用 `syncService.markSyncedDigest`，杜绝新设备打开即覆盖云端），在 `importState` 与 `BroadcastChannel` 回调中同步刷新摘要；新增 `setChoiceAnswer`/`clearChoiceAnswer`/`clearAllChoiceAnswers`、`setTfAnswer`/`clearTfAnswer`/`clearAllTfAnswers` 与 `markPracticeAttempted`。历史错误次数仅累加，在重做、改对或清空作答记录时均保留。
- **Portal 弹窗、纸纹层级与自定义章节选择器**：
  - [`src/index.css`](file:///e:/workspace/securities-investment-study-console/src/index.css)：将 `.paper-canvas > :not(header)` 收窄为 `.paper-canvas > :not(header):not([data-portal-modal])`；将康奈尔方格纸（`grid`）回形针装饰移至 `left 4px top 0`、`18px 30px`，避免遮挡卡片眉题。
  - [`src/components/SyncModal.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/SyncModal.tsx)：改用 `createPortal(..., document.body)`（SSR 下安全降级）+ `data-portal-modal="true"`，采用暖纸双栏布局（左侧自定义账号、`备份到云端`/`从云端同步`、自绘 `role="switch"` 自动同步开关；右侧 `手机扫码直达` 二维码与直达链接复制；底部折叠 `SI3:` 离线口令复制/粘贴导入）。
  - 新增 [`src/components/common/ChapterSelect.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/common/ChapterSelect.tsx)，替换 [`src/components/RecitationCanvas.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/RecitationCanvas.tsx) 与 [`src/components/HomeworkCanvas.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/HomeworkCanvas.tsx) 中的原生 `<select>`，并在专项练习栏接入同款紧凑章节筛选。
- **题型专项与左侧目录栏联动**：
  - [`src/components/common/ClayQuestionNav.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/common/ClayQuestionNav.tsx)：支持 `compactIcons`、`attemptedItemIds`、`wrongItemIds`、`isImmersive` 与 `onToggleImmersive`，跳转抽屉支持绿/红/蓝/琥珀状态图例。
  - [`src/components/PracticeCanvas.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/PracticeCanvas.tsx)：接入 5 类题型章节筛选（综合分析题兼容 `chapterRange` 匹配）；单选与判断双双支持作答记忆、`错题` 筛选、`错 N 次` 徽章、`重做本题` 与一键清空作答记录；简答/计算/综合展开答案时写入 `practiceAttempted`；工具栏对齐 `max-w-4xl` 并启用 `compactIcons`；支持 `F` 键切换沉浸模式（隐藏顶栏、双侧栏及筛选条）；全部移除 `.book-stage` 上的 `my-auto` 改为 `mt-1 mb-6`。
  - [`src/components/LeftSidebar.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/LeftSidebar.tsx) 与 [`src/App.tsx`](file:///e:/workspace/securities-investment-study-console/src/App.tsx)：侧栏章节标题与统计随当前模式/题型动态切换，采用绿/红双段进度条（移除 `N错` 冗余文字）；折叠态底部快速筛选按钮统一为上下堆叠的实色填充图标+数字样式（移除右上角漂浮圆泡），在 `practice` 模式下原地过滤，在 `mock-exam` 模式下隐藏；启动时统一调用 `syncService.checkUrlParamsOnStartup(importState)`。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
- **问题 1：原 `textdb.online` 同步接口读空与假成功**
  - **现象与根因**：原 `syncService.ts` 向 `https://api.textdb.online/update/<hash>` 发送请求仅校验 `resp.ok`，未核对响应体；且 `textdb.online` 近期读取接口直接返回 0 字节空响应。同时 `useStudyState.ts` 在挂载首帧就会触发 `triggerAutoSync`，新设备打开页面可能用空状态覆盖云端。
  - **解法**：切换至实测 CORS 畅通且读写一致的 `https://dweet.cc`，写入时强制校验 `resJson.this === 'succeeded' && resJson.with.content.p === encoded`；在 `useStudyState.ts` 中加入 `didMountRef` 保护首帧不自动推送。
- **问题 2：Node SSR 环境下 `localStorage` 与 `document` 缺失报错**
  - **现象与根因**：`tests/verifyPracticeUI.tsx` 在 Node 环境下渲染 `SyncModal` 并导入 `syncService`，若直接访问 `localStorage` 或 `createPortal(..., document.body)` 会抛出运行时异常。
  - **解法**：增加 `hasLocalStorage()` 守卫，并用 `typeof document !== 'undefined'` 包裹 `createPortal`。
- **问题 3：Flexbox `my-auto` 导致长题卡片顶部被裁剪**
  - **现象与根因**：在 `flex-col overflow-y-auto` 容器内对 `.book-stage` 使用 `my-auto`，当卡片高度超过视口时会把卡片顶部（题号眉题）推出可滚动区域之外。
  - **解法**：全量替换为 `mt-1 mb-6`，保证长题始终可从顶部完整滚读。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

```mermaid
flowchart LR
    State["useStudyState (sec_inv_study_state_v2)<br/>含 choice/tf 作答 + 历史错次 + attempted"] --> Guard{"didMountRef<br/>是否首帧挂载?"}
    Guard -->|"是"| Mark["markSyncedDigest()<br/>跳过云端写入"]
    Guard -->|"否 (用户操作)"| Encode["encodeSyncCode() → SI3:<base64url>"]
    Encode --> Post["POST dweet.cc/dweet/for/si_nwafu_<sha256>"]
    Post --> Check{"响应校验<br/>succeeded && p === encoded?"}
    Check -->|"是"| Ok["更新 lastSyncedAt 与摘要"]
    Check -->|"否"| Err["报错提示，不写假成功"]
```

**图 1 解析（防覆盖云端同步写入与校验链路）**：
- **核心流向与节点拆解**：用户作答变更状态后经 `encodeSyncCode` 压缩为 `SI3:` 字符串，按纯 JS SHA-256 派生的 `si_nwafu_*` 通道写入 `dweet.cc`，最后校验回包载荷一致性后才更新同步时间戳。
- **条件决策与异常分支**：首帧挂载仅记录本地摘要不推送，避免新设备空白缓存覆盖已有云端进度；网络超时（12s）或回包不匹配时明确提示失败。
- **底层架构收益**：既消除了静默丢数据与挂载覆盖竞态，又不依赖 HTTPS `crypto.subtle`，可在本地 HTTP/生产 HTTPS/Node 测试中一致运行。

```mermaid
flowchart TD
    Action["用户在 PracticeCanvas 作答单选 / 判断"] --> Save["写入 practiceChoiceAnswers / practiceTfAnswers"]
    Save --> Att["加入 practiceAttempted"]
    Save --> Judge{"回答是否正确?"}
    Judge -->|"正确"| Mem["自动加入 choiceMemorized / tfMemorized"]
    Judge -->|"错误 (且未重复点击同选项)"| WC["历史错次 practice*WrongCounts[id] + 1"]
    Clear["重做本题 / 清空作答记录"] --> ResetAns["仅删除当前作答选择，保留历史错次"]
    WC --> Sidebar["LeftSidebar 绿/红双段进度条<br/>& 错题筛选 pills"]
    Mem --> Sidebar
```

**图 2 解析（客观题作答记忆、累加错次与侧栏动态进度流）**：
- **核心流向与节点拆解**：用户在单选或判断标签页作答后，答案与已练标记同步落盘；答对自动计入掌握，答错则对历史错误次数做严格累加，并实时驱动左侧目录栏的绿/红双段进度条与 `错题` 筛选计数。
- **条件决策与异常分支**：重做本题、改对或一键清空本类作答记录时，只重置当前作答高亮，不清空 `practice*WrongCounts`，确保曾经出错的薄弱题持续保留 `错 N 次` 提示。
- **底层架构收益**：学习反馈闭环完整且可跨刷新/跨设备同步，侧栏进度与当前复习题型严格对应。

```mermaid
sequenceDiagram
    actor Phone as 手机端浏览器
    participant QR as SyncModal 直达二维码
    participant App as App.tsx 启动钩子
    participant Sync as syncService
    participant Cloud as dweet.cc

    QR-->>Phone: 扫码打开 ?account=zsz&p=SI3:... (或 sync=pull)
    Phone->>App: 挂载触发 checkUrlParamsOnStartup()
    App->>Sync: 绑定账号并解析参数
    alt URL 含 p=SI3:... 直达快照
        Sync-->>App: 零网络即时解码恢复状态并 markSyncedDigest
        Sync->>Phone: history.replaceState 清理地址栏参数
    else URL 仅含 sync=pull
        Sync->>Cloud: GET /get/latest/dweet/for/si_nwafu_*
        Cloud-->>Sync: 返回最新 SI3: 备份
        Sync-->>App: 解码导入并清理地址栏参数
    end
```

**图 3 解析（手机扫码直达与回退拉取时序）**：
- **核心流向与节点拆解**：桌面端生成二维码时优先将紧凑 `SI3:` 状态直接编码进查询参数，手机扫码打开后由 `checkUrlParamsOnStartup` 即时还原并清理地址栏；若记录过长超过 2000 字符，则先移除 `examHistory` 重试，仍超长则回退为 `?account=...&sync=pull` 从云端拉取。
- **底层架构收益**：兼顾手机扫码免等待直开与大数据量场景下的可靠同步。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- 专项做题区顶栏与工具栏大幅收窄，`ClayQuestionNav` 启用 `28×28` 图标按钮并与卡片同宽对齐（`max-w-4xl`）；
- `F` 键沉浸模式同步隐藏 `Header`、`LeftSidebar`、桌面端 `RightSidebar` 及顶部题型/筛选栏，释放完整阅读视口；
- 全站消除浏览器原生章节 `<select>`，统一暖纸质感 `ChapterSelect`（支持键盘 `ArrowUp`/`ArrowDown`/`Enter`/`Escape`）。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
- `npx tsx tests/verifyData.ts` → 全部通过（8 章、67 速记、14 案例、50 单选、40 判断、20 简答、12 计算、8 综合、100 分模考）。
- `npx tsx tests/verifyHomeworkHierarchy.ts` → 全部 14 题满足 4 级层次及 `>= 3` 关键词。
- `npx tsx tests/verifyPracticeUI.tsx` → 全部通过（5 类题型 SSR、零原生 `<select>`、无 `my-auto`、`choice`/`tf` 持久化与历史错次保留、沉浸隐藏 `tablist`、`LeftSidebar` 动态进度/双段条/统一折叠按钮、`SI3:` 离线口令往返、`SyncModal` Portal SSR、KaTeX 与 `maskHeadings`）。
- `node verify_suite.mjs` → `Summary: 45 passed, 0 failed.`
- 真实 `dweet.cc` 端到端往返测试（账号 `si_verify_roundtrip_1798183192915`）→ `BACKUP: {"ok":true}`、`PULL ok/found: true true`、`DWEET LIVE SYNC ROUNDTRIP PASSED`。
- `npx tsc --noEmit && npm run build` → 0 报错，`vite build` 14.55s 完成打包（`dist/assets/index-S4NYLdoU.js` 632.33 kB、`SyncModal-Dn2G1FZV.js` 13.65 kB、`PracticeCanvas-qyMXNUz-.js` 37.15 kB）。


---

## 第 7 轮 [2026-12-25 19:42]：新增第 5 主模式「全本讲义」（10 个独立分章 HTML + 单层无横滚工具栏）

### 1. 本轮需求与目标 (User Intent & Goal)
- 将计量经济学控制台验证通过的分章独立展示版「全本讲义」同步升级到《证券投资学》备考控制台（`e:\workspace\securities-investment-study-console`），避免整本单页与双层重复工具栏问题。
- 接入 `sec_final.html` 拆分出的 10 个独立章节 HTML（`overview`、`ch1`–`ch4`、`ch7`–`ch9`、`terms`、`exam`）及整本备用版 `index.html`，预渲染 KaTeX 公式（跳过货币 `$`），支持 7 套纸张主题实时同步、零原生 `<select>` 与双端零横向溢出，并在各刷题卡片底部安全栏增加唯一「直达讲义」按钮。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- **静态讲义资产**（`public/handbook/`）：共享 `handbook-section.css`（41.7 KB）、20 个 KaTeX `.woff2` 字体、整本 `index.html`（112.7 KB）与 10 个分章 `sections/*.html`（合计 22 个 KaTeX 行内公式，0 报错、0 货币误判、0 残留定界符）。
- **前端第 5 主模式**：
  - 新增 [src/vite-env.d.ts](file:///e:/workspace/securities-investment-study-console/src/vite-env.d.ts) 与 [src/data/handbookSections.ts](file:///e:/workspace/securities-investment-study-console/src/data/handbookSections.ts)（10 节元数据、分组与控制台 1–8 章到讲义 sectionId 映射：`1→ch1, 2→ch3, 3→ch9, 4→ch8, 5→ch7, 6→ch7, 7→ch4, 8→ch4`）。
  - 新增 [src/components/HandbookCanvas.tsx](file:///e:/workspace/securities-investment-study-console/src/components/HandbookCanvas.tsx)：默认加载 `${base}handbook/sections/${sectionId}.html`（`import.meta.env?.BASE_URL || '/'` SSR 安全），单层工具栏含左侧自定义分组下拉（`role="listbox"`，零原生 `<select>`）+ 上/下一节与右侧 `整本`/`沉浸(F)`/`打印`/`新窗口打开`；双向 `HANDBOOK_THEME_SYNC` / `HANDBOOK_SCROLL_TO` / `HANDBOOK_NAV` / `HANDBOOK_SECTION_READY` + 暗黑模式 `MutationObserver`。
  - 更新 [src/components/LeftSidebar.tsx](file:///e:/workspace/securities-investment-study-console/src/components/LeftSidebar.tsx)、[src/App.tsx](file:///e:/workspace/securities-investment-study-console/src/App.tsx)（懒加载 `HandbookCanvas` 独立分包 11.35 kB，讲义模式隐藏 `RightSidebar`）以及 `RecitationCanvas.tsx` / `HomeworkCanvas.tsx` / `PracticeCanvas.tsx`（仅卡片底部安全栏新增唯一「直达讲义」按钮）。
- **QA 测试补齐**：在 [tests/verifyPracticeUI.tsx](file:///e:/workspace/securities-investment-study-console/tests/verifyPracticeUI.tsx) 与 [verify_suite.mjs](file:///e:/workspace/securities-investment-study-console/verify_suite.mjs) 新增 10 个分章 HTML、`handbook-section.css`、SSR `BASE_URL` 守卫、零原生 `<select>` 及 `HANDBOOK_THEME_SYNC`/`HANDBOOK_NAV` 契约断言。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
- **问题现象**：初版自动化脚本拉起 `sec_r2_qa.mjs` 时，`Start-Process` 后台预览进程未保活导致 `ERR_CONNECTION_REFUSED`，且 PowerShell `-Replace` 写入脚本出现 UTF-8 编码乱码。
- **根本原因 (RCA)**：Windows PowerShell 5.1 管道中直接用 `Start-Process cmd /c npx ...` 会随子 Shell 结束退出；脚本替换字符串未统一 UTF-8 读写。
- **具体解法**：改用独立 Python 生成脚本（显式 `encoding='utf-8'`）并以 `IsDaemon: true` 守护方式启动 `npx vite preview --host 127.0.0.1 --port 4175 --strictPort`，复测一次通过（`10 PASSED, 0 FAILED`）。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

```mermaid
flowchart LR
    Src["sec_final.html<br/>(110 KB, 10 色高亮)"] --> Split["KaTeX 静态预渲染<br/>(22 行内公式, 0 货币误判)"]
    Split --> CSS["handbook-section.css<br/>+ 20 个 .woff2"]
    Split --> Sec["10 个分章 sections/*.html<br/>(overview/ch1-4/ch7-9/terms/exam)"]
    Split --> Full["整本 index.html<br/>(112.7 KB 备用)"]
    Sec & Full -->|按需 iframe 加载| HC["HandbookCanvas.tsx<br/>(11.35 kB 独立分包)"]
```

**图 1 解析（讲义资产拆分与按需加载链路）**：
- **核心流向**：原始讲义经 KaTeX 预渲染后拆分为 10 个轻量分章 HTML（5–29 KB）与共享样式表，整本版保留供 `整本` 模式切换或整本打印。
- **工程收益**：按章浏览首屏仅加载数 KB 静态 HTML，避免重复目录/搜索栏，主包无多余讲义体积负担。

```mermaid
sequenceDiagram
    participant C as 控制台刷题卡片 (1-8章)
    participant A as App.tsx
    participant H as HandbookCanvas
    participant I as iframe (sections/*.html)
    C->>A: 点击底部「直达讲义」(chapterId)
    A->>H: mapConsoleChapterToHandbookSection (如 2→ch3)
    H->>I: 加载 sections/ch3.html
    I-->>H: HANDBOOK_SECTION_READY
    H->>I: HANDBOOK_THEME_SYNC (paperTheme, fontTheme, isDark)
    I-->>H: 用户点击页底「下一节」→ HANDBOOK_NAV (ch4)
    H->>I: 切换到 sections/ch4.html 并同步主题
```

**图 2 解析（控制台章节映射与 iframe 双向通信时序）**：
- **核心流向**：刷题区 1–8 章编号与原复习讲义章节号（1–4、7–9）存在差异，统一由 `mapConsoleChapterToHandbookSection` 映射；每次分章加载完成或切换纸张主题时重发 `HANDBOOK_THEME_SYNC`，页底导航按钮反向发送 `HANDBOOK_NAV` 保持外层序号一致。

```mermaid
flowchart TD
    Top["单层工具栏 (h 紧凑, 零横滚)"] --> L["左侧: 分组下拉 (role=listbox)<br/>+ 上一节 / 下一节 (N / 10)"]
    Top --> R["右侧: 整本 / 沉浸(F) / 打印 / 新窗口"]
    L & R --> D["桌面 1440×900: barOverflow=false, scrollW=1440"]
    L & R --> M["手机 375×812: 紧凑图标, scrollW=375"]
```

**图 3 解析（双端单层工具栏响应式约束）**：
- **核心流向**：桌面端与手机端共用同一套单行工具栏，窄屏自动隐藏按钮文字保留图标，彻底消除横向滚动条与文字截断。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- `HandbookCanvas` 独立分包 `11.35 kB`（gzip `3.76 kB`），桌面/移动零横向溢出、零原生 `<select>`、底部「直达讲义」彻底避开右上角印章区域。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
- `npx tsc --noEmit`：EXIT `0`
- `npx tsx tests/verifyData.ts`：PASS（8 章 / 67 速记 / 14 案例 / 50 单选 / 40 判断 / 20 简答 / 12 计算 / 8 综合 / 100 分模考）
- `npx tsx tests/verifyHomeworkHierarchy.ts`：PASS（14/14）
- `npx tsx tests/verifyPracticeUI.tsx`：PASS（含 `HandbookCanvas sectioned SSR verified`）
- `node verify_suite.mjs`：**`58 passed, 0 failed.`**
- `npm run build`：EXIT `0`（`dist/handbook/sections/` 10 个 HTML、`dist/handbook/fonts/` 20 个 `.woff2`）
- 真机 Chrome（`vite preview --port 4175`，`scratch/sec_r2_qa.mjs`）：**`10 PASSED, 0 FAILED`**（默认 `sections/overview.html`、下拉无 `<select>`、`ch3.html` 9 个 KaTeX、`ch4.html` 1 个 KaTeX、主题 `ivory`→`parchment` 实时同步、`整本` 切 `index.html#ch4`、手机 `375×812` `scrollW=375`、0 控制台错误）。


---

## 第 6 轮 [2026-12-26 19:08]：新增第 7–8 章 K 线理论与技术分析全 SVG 图解模块并接入备考控制台

### 1. 本轮需求与目标 (User Intent & Goal)
- **原始诉求背景**：用户要求依据课程第 7–8 章课件与讲义规范绘制完整的 K 线理论、技术指标与形态图解（使用 SVG），随后进一步要求将其直接**添加到《证券投资学》备考控制台**中，方便在网页端集中查图复习与打印。
- **预期达成指标**：
  - 完整覆盖第 7 章（单根 K 线解剖与 9 种形态、五区域划分、锤形/上吊/射击之星/鲸吞/孕育组合、支撑压力角色互换与假突破、上升/下降趋势线、道氏理论三趋势与量价）与第 8 章（MA、MACD 含 0 轴交叉与顶底背离、KDJ、RSI、头肩顶/底、M 顶/W 底、上升/下降三角形）；
  - 接入 `LeftSidebar` 与 `App.tsx` 作为独立「K线与技术图解」模式，自适应 7 套纸张主题与深色模式，支持模块筛选、搜索过滤与打印/导出 PDF；
  - 同步保留独立离线 HTML 手册与交互式 Artifact 预览，完成构建、E2E、子代理视觉复检并部署至 GitHub Pages。

### 2. 核心技术实现与代码改动 (Implementation & Changes)
- **新增数据目录与图解画布组件**：
  - [`src/data/klineGuideSections.ts`](file:///e:/workspace/securities-investment-study-console/src/data/klineGuideSections.ts)：定义 `KlineGuideSectionId` 与 5 大模块元数据（`ALL` / `01`–`05`）。
  - [`src/components/KlineGuideCanvas.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/KlineGuideCanvas.tsx)：内置全部 30 张标准矢量 SVG 图解（统一采用 A 股红涨 `#dc2626` / 绿跌 `#16a34a` 配色，标签使用 `currentColor` 自适应深浅主题，最小字号 `12px`），支持顶栏 `role="tablist"` 模块筛选、全局搜索关键词过滤与 `window.print()` 打印导出。
- **路由与侧边栏集成**：
  - [`src/components/LeftSidebar.tsx`](file:///e:/workspace/securities-investment-study-console/src/components/LeftSidebar.tsx)：扩展 `AppMode` 增加 `'kline-guide'`，新增「K线与技术图解」导航项（`TrendingUp` 图标）及展开态的 5 模块目录列表；折叠态自动隐藏刷题计数角标。
  - [`src/App.tsx`](file:///e:/workspace/securities-investment-study-console/src/App.tsx)：懒加载 `KlineGuideCanvas`，在 `sec_inv_nav_state` 中持久化 `klineSection`；进入 `'kline-guide'` 模式时隐藏 `RightSidebar` 为矢量图表留出完整阅读宽度。
- **离线单文件手册与校验脚本**：
  - [`docs/证券投资学_第7-8章K线与技术分析全图解.html`](file:///e:/workspace/securities-investment-study-console/docs/证券投资学_第7-8章K线与技术分析全图解.html)：零外部 CDN 依赖的离线 HTML 版本（含打印样式）。
  - [`verify_suite.mjs`](file:///e:/workspace/securities-investment-study-console/verify_suite.mjs)：新增图解数据/组件文件存在性与 `LeftSidebar` 入口断言（`61 passed, 0 failed`）。
  - [`scripts/e2e_verify.py`](file:///e:/workspace/securities-investment-study-console/scripts/e2e_verify.py)：新增点击「K线与技术图解」后的 SVG 可见性断言（`>=28` 可见 SVG）、模块切换检查与截图归档 [`docs/images/desktop_kline_guide.png`](file:///e:/workspace/securities-investment-study-console/docs/images/desktop_kline_guide.png)。

### 3. 遇到问题、根因分析与解决方案 (Issues, RCA & Fixes)
- **问题 1：`图 4-1 (MA)` 图例间距紧凑且「MA30 下穿 MA60」与股价线交叉**
  - **问题现象**：第一轮视觉审计子代理指出 `图 4-1` 中 `MA30 下穿 MA60` 文字压过灰色股价曲线，且顶部图例与“突破 60/90 日均线压制”标注间距过窄；同时「打印 / 导出 PDF」按钮半透明背景隐约透出底层纸张装饰印章。
  - **具体解法**：将 `图 4-1` 的 `viewBox` 高度由 `220` 扩至 `245` 并整体下移曲线 `25px`，为 `死叉卖出` 添加虚线引线并移至曲线右上方空白区；将打印按钮底色改为不透明 `bg-[var(--paper-surface,#fbf8f1)]` 并加 `relative z-10`。
- **问题 2：`图 4-2 (MACD)` 副图标题与红柱/快慢线重叠，且死叉圆点偏离交叉点**
  - **问题现象**：第二轮视觉审计指出 `图 4-2` 副图标题穿过高红柱和快慢线，绿点 `0 轴上死叉(强卖)` 悬空在曲线下方，且部分红柱区间 `DIF` 与 `DEA` 相对高低关系与柱体颜色不一致。
  - **根本原因 (RCA)**：手工估算的两条三次贝塞尔曲线未与能量柱位置严格对齐，且副图标题与曲线共享同一垂直区域。
  - **具体解法**：将 `viewBox` 扩充至 `820×355`，在副图顶部独立排布单行 `DIF / DEA / 红柱 / 绿柱` 图例带，改用精确分段折线定义 `DIF` 与 `DEA` 并保证：红柱区严格 `DIF > DEA`、绿柱区严格 `DIF < DEA`、金叉红点精确落在 `(150, 290)`、死叉绿点精确落在 `(495, 240)`。经第三轮子代理复检，4/4 检查项全部 `PASS`。

### 4. 架构与机制演进图 (Architectural Evolution Diagram)

```mermaid
flowchart LR
    Sources["课件第7章(39页) + 第8章(55页)<br/>+ 讲义 P12–P14"] --> SVG["30 张标准矢量 SVG 图解<br/>(A股红涨绿跌 · currentColor适配)"]
    SVG --> AppComp["src/components/KlineGuideCanvas.tsx<br/>(控制台第6模式 · 支持搜索/筛选/打印)"]
    SVG --> Offline["docs/证券投资学_第7-8章K线与技术分析全图解.html<br/>(零CDN离线单文件)"]
    SVG --> Art["会话 HTML Artifact<br/>(独立交互预览)"]
```

**图 1 解析（同源 SVG 资产三端交付拓扑）**：
- **核心流向与节点拆解**：以第 7–8 章原始课件与讲义为唯一依据设计的 30 张内联 SVG 图表，分别以 React 组件形式集成到线上备考控制台、以内联 CSS 形式输出为离线 HTML 手册，并以交互式 Artifact 交付于对话侧栏。
- **底层架构收益**：无需外部图片资源或图床，任意缩放倍率均保持矢量锐利，且在控制台内自动跟随 7 套纸张主题和深浅色切换。

```mermaid
flowchart TD
    Click["用户点击 LeftSidebar「K线与技术图解」"] --> Lazy["React.lazy 按需加载 KlineGuideCanvas"]
    Lazy --> Layout["隐藏 RightSidebar 释放全宽阅读空间"]
    Layout --> Filter{"筛选维度"}
    Filter -->|"模块 Tab (ALL/01–05)"| ShowSec["仅显示对应模块 SVG 卡片"]
    Filter -->|"顶栏全局搜索关键词"| SearchCard["匹配标题/说明/关键词实时过滤"]
    ShowSec & SearchCard --> Print["点击「打印 / 导出 PDF」调用 window.print()"]
```

**图 2 解析（控制台图解模式交互与渲染流）**：
- **核心流向与节点拆解**：进入图解模式后通过 `React.lazy` 按需拆包（`KlineGuideCanvas` 独立 chunk，不拖慢首屏），同时收起右侧题号矩阵给复杂双联副图（MACD/头肩顶底）提供足够横向宽度，并复用顶栏全局搜索输入实时筛选卡片。
- **底层架构收益**：保持既有速记/案例/专项/模考模块零耦合改动，同时为第 7–8 章技术分析提供低门槛的可视化速查入口。

### 5. 优化改进与体验打磨 (Improvements & Enhancements)
- 所有图表均采用 `min-w-[580px..640px]` + `overflow-x-auto` 容器，防止移动端窄屏把 SVG 标签挤压成不可读小字；
- `图 4-2 (MACD)` 修正后实现“红柱严格对应 `DIF > DEA`、绿柱严格对应 `DIF < DEA`、交叉点严格对齐”，消除教科书示意常见的数据自相矛盾；
- [`package.json`](file:///e:/workspace/securities-investment-study-console/package.json)、[`README.md`](file:///e:/workspace/securities-investment-study-console/README.md) 同步更新至 `v1.3.0`。

### 6. 验证结果与可复现方法 (Verification & Reproduction)
以下命令均在 `e:\workspace\securities-investment-study-console` 根目录执行并通过：
1. **静态 QA 套件**：`node verify_suite.mjs` → `Summary: 61 passed, 0 failed.`
2. **TypeScript 类型检查与生产构建**：`npx tsc --noEmit`（退出码 `0`）；`npm run build`（`dist/` 构建耗时 `5.05s`，生成独立 `KlineGuideCanvas-DpmkSb43.js` chunk）。
3. **无头 Chrome 双端 E2E**：`python scripts/e2e_verify.py` → `[PASS] K线与技术图解 rendered (32 visible SVGs) & tab switching verified`，桌面端 `1440×900` 与移动端 `375×812` 全断言通过且 `0 app SEVERE console errors`。
4. **视觉子代理多轮复检**：最终复检 [`kline_guide_ch8_macd.png`](file:///C:/Users/86166/.gemini/antigravity/brain/d15f79bc-dda9-490a-9f49-539fef96d7f3/scratch/kline_guide_ch8_macd.png) 确认 `图 4-2 (MACD)` 全部 4 项检查 `PASS`（零重叠、交叉圆点精确对齐、柱体颜色与快慢线严格一致）。
