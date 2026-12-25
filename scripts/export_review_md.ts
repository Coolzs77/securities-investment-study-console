import fs from 'fs';
import path from 'path';
import { chaptersMeta } from '../src/data/chapters';
import { recitationQuestions } from '../src/data/recitation';
import { homeworkQuestions } from '../src/data/homework';
import {
  singleChoiceQuestions,
  trueFalseQuestions,
  shortAnswerQuestions,
  calculationQuestions,
  comprehensiveQuestions,
} from '../src/data/examData';
import { RECITATION_PPT_REFS, HOMEWORK_PPT_REFS } from '../src/data/pptRefs';

const ROOT_DIR = process.cwd();
const OUT_DIR = path.join(ROOT_DIR, 'docs');
const OUT_FILE = path.join(OUT_DIR, '证券投资学_期末复习全书汇总.md');

function convertInlineMath(line: string): string {
  const trimmed = line.trim();
  // Pure standalone display equation line: keep $$...$$
  if (/^\$\$[^$]+\$\$$/.test(trimmed)) {
    return line;
  }
  if (!line.includes('$$')) {
    return line;
  }
  const mathParts: string[] = [];
  const withPlaceholders = line.replace(/\$\$([\s\S]*?)\$\$/g, (_, inner: string) => {
    const idx = mathParts.length;
    mathParts.push(`$${inner.trim()}$`);
    return `\u0000MATH_${idx}\u0000`;
  });
  const escaped = withPlaceholders.replace(/(?<!\\)\$/g, '\\$');
  return escaped.replace(/\u0000MATH_(\d+)\u0000/g, (_, idx: string) => mathParts[Number(idx)]);
}

function cleanMarkdown(text: string): string {
  return text
    .replace(/\t==\d+==/g, '')
    .replace(/==\d+==/g, '')
    .split('\n')
    .map((line) => convertInlineMath(line.replace(/[ \t]+$/, '')))
    .join('\n')
    .trim();
}

function stripTrailingPptTag(title: string): string {
  return title.replace(/\s*[（(][^()（）]*(?:讲义|课件|p|P)\s*\d+[^()（）]*[）)]\s*$/, '').trim();
}

function chapterName(chapterId: number): string {
  const meta = chaptersMeta.find((c) => c.id === chapterId);
  return meta ? meta.title : `第${chapterId}章`;
}

function buildMarkdown(): string {
  const lines: string[] = [];
  const totalItems =
    recitationQuestions.length +
    homeworkQuestions.length +
    singleChoiceQuestions.length +
    trueFalseQuestions.length +
    shortAnswerQuestions.length +
    calculationQuestions.length +
    comprehensiveQuestions.length;
  const ch6HwCount = homeworkQuestions.filter((h) => h.chapterId === 6).length;

  lines.push('# 《证券投资学》期末复习全书汇总');
  lines.push('');
  lines.push(
    `> 由课程备考控制台 \`src/data/\` 题库自动无损导出（共 **${totalItems}** 条学习条目）。`
  );
  lines.push(
    '> 数据来源：《证券投资学26秋_复习课程讲义.pdf》及主讲教师第 1–8 章课件；不包含《主动ETF》及课程实验报告，已移除名词解释、多选题与论述题。'
  );
  lines.push('> 在线练习控制台：https://coolzs77.github.io/securities-investment-study-console/');
  lines.push('');
  lines.push('---');
  lines.push('');

  // Exam blueprint table
  lines.push('## 最新期末考纲与分值配比');
  lines.push('');
  lines.push('- **考试时长**：120 分钟 ｜ **满分**：100 分 ｜ **计算器**：允许携带计算器');
  lines.push('- **复习导向**：计算题与综合分析题重在理解底层经济逻辑与传导机制，避免死背公式。');
  lines.push('');
  lines.push('| 题型 | 考试题量 | 单题分值 | 总分 | 对应专项题库规模 |');
  lines.push('| :--- | :---: | :---: | :---: | :---: |');
  lines.push(`| 一、单项选择题 | 20 题 | 1.5 分 | **30 分** | ${singleChoiceQuestions.length} 题 |`);
  lines.push(`| 二、判断题 | 10 题 | 1.5 分 | **15 分** | ${trueFalseQuestions.length} 题 |`);
  lines.push(`| 三、简答题 | 2 题 | 7 分 | **14 分** | ${shortAnswerQuestions.length} 题 |`);
  lines.push(`| 四、计算题 | 2 题 | 13 分 | **26 分** | ${calculationQuestions.length} 题 |`);
  lines.push(`| 五、综合分析题 | 1 题 | 15 分 | **15 分** | ${comprehensiveQuestions.length} 题 |`);
  lines.push(
    `| **合计** | **35 题** | — | **100 分** | **${
      singleChoiceQuestions.length +
      trueFalseQuestions.length +
      shortAnswerQuestions.length +
      calculationQuestions.length +
      comprehensiveQuestions.length
    } 题** |`
  );
  lines.push('');

  // TOC
  lines.push('## 目录');
  lines.push('');
  lines.push(`1. [第一部分：全书 8 章核心速记（共 ${recitationQuestions.length} 题）](#第一部分全书-8-章核心速记共-${recitationQuestions.length}-题)`);
  for (const ch of chaptersMeta) {
    lines.push(`   - ${ch.title}（${ch.totalQuestions} 题）`);
  }
  lines.push(
    `2. [第二部分：案例与估值精讲（共 ${homeworkQuestions.length} 题，第 6 章占 ${ch6HwCount} 题）](#第二部分案例与估值精讲共-${homeworkQuestions.length}-题第-6-章占-${ch6HwCount}-题)`
  );
  lines.push('3. [第三部分：五大期末题型专项题库（共 130 题）](#第三部分五大期末题型专项题库共-130-题)');
  lines.push(`   - 一、单项选择题（${singleChoiceQuestions.length} 题 · 每题 1.5 分）`);
  lines.push(`   - 二、判断题（${trueFalseQuestions.length} 题 · 每题 1.5 分）`);
  lines.push(`   - 三、简答题（${shortAnswerQuestions.length} 题 · 每题 7 分）`);
  lines.push(`   - 四、计算题（${calculationQuestions.length} 题 · 每题 13 分 · 允许携带计算器）`);
  lines.push(`   - 五、综合分析题（${comprehensiveQuestions.length} 题 · 每题 15 分）`);
  lines.push('');
  lines.push('---');
  lines.push('');

  // Part 1: Recitation
  lines.push(`## 第一部分：全书 8 章核心速记（共 ${recitationQuestions.length} 题）`);
  lines.push('');
  for (const ch of chaptersMeta) {
    const chItems = recitationQuestions.filter((q) => q.chapterId === ch.id);
    lines.push(`### ${ch.title}（${chItems.length} 题）`);
    lines.push('');
    for (const q of chItems) {
      const coreTag = q.isCore ? '【核心必背】' : '';
      const cleanTitle = stripTrailingPptTag(q.title);
      const pptRef = RECITATION_PPT_REFS[q.id] ? `（${RECITATION_PPT_REFS[q.id]}）` : '';
      lines.push(`#### ${q.id}. ${coreTag}${cleanTitle}${pptRef}`);
      lines.push('');
      const metaParts = [`所属小节：${q.sectionTitle}`];
      if (q.keywords && q.keywords.length > 0) {
        metaParts.push(`关键词：${q.keywords.join('、')}`);
      }
      lines.push(`> ${metaParts.join(' ｜ ')}`);
      lines.push('');
      lines.push(cleanMarkdown(q.content));
      lines.push('');
    }
  }
  lines.push('---');
  lines.push('');

  // Part 2: Homework / Case & Valuation
  lines.push(`## 第二部分：案例与估值精讲（共 ${homeworkQuestions.length} 题，第 6 章占 ${ch6HwCount} 题）`);
  lines.push('');
  for (const h of homeworkQuestions) {
    const pptRef = HOMEWORK_PPT_REFS[h.id] ? `（${HOMEWORK_PPT_REFS[h.id]}）` : '';
    lines.push(`### 精讲 ${h.id}｜${h.chapterTitle}${pptRef}`);
    lines.push('');
    lines.push(`**题目**：${cleanMarkdown(h.question)}`);
    lines.push('');
    if (h.keywords && h.keywords.length > 0) {
      lines.push(`> 关键词：${h.keywords.join('、')} ｜ 参考分值：${h.points} 分`);
      lines.push('');
    }
    lines.push(cleanMarkdown(h.answer));
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  // Part 3: 5 Exam-Aligned Banks
  lines.push('## 第三部分：五大期末题型专项题库（共 130 题）');
  lines.push('');

  // 3.1 Single Choice
  lines.push(`### 一、单项选择题（${singleChoiceQuestions.length} 题 · 每题 1.5 分）`);
  lines.push('');
  for (const sc of singleChoiceQuestions) {
    lines.push(`**${sc.id}.** （${chapterName(sc.chapterId)} · ${sc.points} 分）${cleanMarkdown(sc.stem)}`);
    lines.push('');
    lines.push(`- A. ${cleanMarkdown(sc.options.A)}`);
    lines.push(`- B. ${cleanMarkdown(sc.options.B)}`);
    lines.push(`- C. ${cleanMarkdown(sc.options.C)}`);
    lines.push(`- D. ${cleanMarkdown(sc.options.D)}`);
    lines.push('');
    lines.push(`> **答案**：${sc.correctKey} ｜ **解析**：${cleanMarkdown(sc.rationale)}`);
    lines.push('');
  }
  lines.push('---');
  lines.push('');

  // 3.2 True / False
  lines.push(`### 二、判断题（${trueFalseQuestions.length} 题 · 每题 1.5 分）`);
  lines.push('');
  for (const tf of trueFalseQuestions) {
    const verdict = tf.isCorrect ? '正确 (✓)' : '错误 (✗)';
    lines.push(`**${tf.id}.** （${chapterName(tf.chapterId)} · ${tf.points} 分）${cleanMarkdown(tf.statement)}`);
    lines.push('');
    lines.push(`> **答案**：${verdict} ｜ **解析**：${cleanMarkdown(tf.explanation)}`);
    lines.push('');
  }
  lines.push('---');
  lines.push('');

  // 3.3 Short Answer
  lines.push(`### 三、简答题（${shortAnswerQuestions.length} 题 · 每题 7 分）`);
  lines.push('');
  for (const sa of shortAnswerQuestions) {
    const titleSuffix = sa.title ? `：${sa.title}` : '';
    lines.push(`#### 简答 ${sa.id}${titleSuffix}（${chapterName(sa.chapterId)} · ${sa.totalPoints} 分）`);
    lines.push('');
    lines.push(`**题目**：${cleanMarkdown(sa.question)}`);
    lines.push('');
    lines.push('**参考答案**：');
    lines.push('');
    lines.push(cleanMarkdown(sa.sampleAnswer));
    lines.push('');
    if (sa.rubricPoints && sa.rubricPoints.length > 0) {
      lines.push(`**采分点细则（共 ${sa.totalPoints} 分）**：`);
      lines.push('');
      sa.rubricPoints.forEach((r, idx) => {
        lines.push(`${idx + 1}. ${cleanMarkdown(r.point)}（${r.score} 分）`);
      });
      lines.push('');
    }
  }
  lines.push('---');
  lines.push('');

  // 3.4 Calculation
  lines.push(`### 四、计算题（${calculationQuestions.length} 题 · 每题 13 分 · 允许携带计算器）`);
  lines.push('');
  for (const calc of calculationQuestions) {
    lines.push(`#### 计算 ${calc.id}：${calc.title}（${chapterName(calc.chapterId)} · ${calc.totalPoints} 分）`);
    lines.push('');
    lines.push(`**题目**：${cleanMarkdown(calc.question)}`);
    lines.push('');
    lines.push(`> **底层逻辑直觉（先理解，不纯背公式）**：${cleanMarkdown(calc.intuition)}`);
    lines.push('>');
    lines.push(`> **计算器按键步骤与防踩坑提示**：${cleanMarkdown(calc.calculatorTip)}`);
    lines.push('');
    lines.push('**分步推导**：');
    lines.push('');
    lines.push(cleanMarkdown(calc.sampleAnswer));
    lines.push('');
    if (calc.rubricPoints && calc.rubricPoints.length > 0) {
      lines.push(`**采分点细则（共 ${calc.totalPoints} 分）**：`);
      lines.push('');
      calc.rubricPoints.forEach((r, idx) => {
        lines.push(`${idx + 1}. ${cleanMarkdown(r.point)}（${r.score} 分）`);
      });
      lines.push('');
    }
  }
  lines.push('---');
  lines.push('');

  // 3.5 Comprehensive Analysis
  lines.push(`### 五、综合分析题（${comprehensiveQuestions.length} 题 · 每题 15 分）`);
  lines.push('');
  for (const comp of comprehensiveQuestions) {
    lines.push(`#### 综合分析 ${comp.id}：${comp.title}（${comp.chapterRange} · ${comp.totalPoints} 分）`);
    lines.push('');
    lines.push(`**背景材料**：${cleanMarkdown(comp.background)}`);
    lines.push('');
    lines.push(`> **审题切入视角**：${cleanMarkdown(comp.thinkingApproach)}`);
    lines.push('');
    comp.subQuestions.forEach((sq) => {
      lines.push(`**${sq.label}**（${sq.points} 分）${cleanMarkdown(sq.prompt)}`);
      lines.push('');
      lines.push(cleanMarkdown(sq.sampleAnswer));
      lines.push('');
      if (sq.rubricPoints && sq.rubricPoints.length > 0) {
        lines.push(`*本问采分点（共 ${sq.points} 分）*：`);
        sq.rubricPoints.forEach((rp) => {
          lines.push(`- ${cleanMarkdown(rp.point)}（${rp.score} 分）`);
        });
        lines.push('');
      }
    });
  }

  return lines.join('\n').trimEnd() + '\n';
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const md = buildMarkdown();
fs.writeFileSync(OUT_FILE, md, 'utf-8');
console.log(
  `[EXPORT PASS] Wrote ${OUT_FILE} (${Buffer.byteLength(md, 'utf-8')} bytes, ${md.split('\n').length} lines)`
);
