// TypeScript interfaces for Securities Investment Study Console (New Exam Blueprint: 30+15+14+26+15=100)

export interface ChapterMeta {
  id: number;
  title: string;
  totalQuestions: number;
  totalPoints: number;
  sections: {
    id: string;
    title: string;
    questionCount: number;
    points: number;
  }[];
}

export interface UserMasteryState {
  // Recitation question IDs marked as memorized [✓]
  memorized: number[];
  // Starred/favorited recitation question IDs
  starred: number[];
  // Completed case & valuation精讲 question IDs
  homeworkCompleted: number[];
  // Practice single-choice memorized & starred IDs
  choiceMemorized?: number[];
  choiceStarred?: number[];
  // Practice true/false memorized & starred IDs
  tfMemorized?: number[];
  tfStarred?: number[];
  // Practice short-answer memorized & starred IDs
  shortMemorized?: number[];
  shortStarred?: number[];
  // Practice calculation memorized & starred IDs
  calcMemorized?: number[];
  calcStarred?: number[];
  // Practice comprehensive-analysis memorized & starred IDs
  compMemorized?: number[];
  compStarred?: number[];
  // Persisted objective answers & historical wrong counts (additive, preserved on redo/clear)
  practiceChoiceAnswers?: Record<number, 'A' | 'B' | 'C' | 'D'>;
  practiceChoiceWrongCounts?: Record<number, number>;
  practiceTfAnswers?: Record<number, boolean>;
  practiceTfWrongCounts?: Record<number, number>;
  practiceAttempted?: {
    choice?: number[];
    tf?: number[];
    short?: number[];
    calc?: number[];
    comp?: number[];
  };
  // User exam records
  examHistory: ExamRecord[];
}

export interface RecitationQuestion {
  id: number;
  chapterId: number; // 1 to 8
  chapterTitle: string;
  sectionId: string; // e.g. "1.1"
  sectionTitle: string;
  title: string;
  points: number;
  content: string; // 4-tier Markdown + $$...$$ KaTeX
  isCore?: boolean;
  keywords?: string[];
}

export interface HomeworkQuestion {
  id: number;
  chapterId: number; // 1 to 8 (focused on Ch6 valuation & Ch5 ratios)
  chapterTitle: string;
  question: string;
  answer: string; // 4-tier Markdown + $$...$$ KaTeX
  points: number;
  keywords?: string[];
}

export interface SingleChoiceQuestion {
  id: number;
  stem: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctKey: 'A' | 'B' | 'C' | 'D';
  rationale: string;
  points: number; // 1.5 pt
  chapterId: number;
  recitationQuestionId?: number;
}

export interface TrueFalseQuestion {
  id: number;
  statement: string;
  isCorrect: boolean;
  explanation: string;
  points: number; // 1.5 pt
  chapterId: number;
  recitationQuestionId?: number;
}

export interface ShortAnswerRubric {
  point: string;
  score: number;
}

export interface ShortAnswerQuestion {
  id: number;
  title?: string;
  question: string;
  points?: number;
  totalPoints: number; // 7 pt in official exam
  chapterId: number;
  standardAnswer?: string;
  sampleAnswer: string;
  rubrics?: ShortAnswerRubric[];
  rubricPoints: ShortAnswerRubric[];
}

export interface CalculationQuestion {
  id: number;
  title: string;
  chapterId: number;
  question: string;
  intuition: string; // 底层逻辑与直觉理解（拒绝纯背公式）
  calculatorTip: string; // 参数拆解与计算器按法/防坑提示
  sampleAnswer: string;
  rubricPoints: ShortAnswerRubric[];
  totalPoints: number; // 13 pt
  recitationQuestionId?: number;
}

export interface ComprehensiveSubQuestion {
  label: string; // e.g. "(1)"
  prompt: string;
  points: number;
  sampleAnswer: string;
  rubricPoints: ShortAnswerRubric[];
}

export interface ComprehensiveAnalysisQuestion {
  id: number;
  title: string;
  chapterId: number;
  chapterRange: string;
  background: string;
  thinkingApproach: string; // 审题切入视角与逻辑框架（重理解）
  subQuestions: ComprehensiveSubQuestion[];
  totalPoints: number; // 15 pt
}

export interface ExamPaper {
  id: string;
  createdAt: number;
  durationMinutes: number; // 120
  singleChoices: SingleChoiceQuestion[]; // 20 * 1.5 = 30 pt
  trueFalse: TrueFalseQuestion[]; // 10 * 1.5 = 15 pt
  shortAnswers: ShortAnswerQuestion[]; // 2 * 7 = 14 pt
  calculations: CalculationQuestion[]; // 2 * 13 = 26 pt
  comprehensive: ComprehensiveAnalysisQuestion; // 1 * 15 = 15 pt
  totalPoints: number; // 100
}

export interface ExamUserAnswers {
  singleChoices: Record<number, 'A' | 'B' | 'C' | 'D'>;
  trueFalse: Record<number, boolean>;
  shortAnswers: Record<number, string>;
  calculations: Record<number, string>;
  comprehensiveSubAnswers: Record<number, string>; // subQuestion index -> answer text
}

export interface ExamUserScores {
  shortAnswerScores: Record<number, Record<number, boolean>>;
  calcScores: Record<number, Record<number, boolean>>;
  compSubScores: Record<number, Record<number, boolean>>;
}

export interface ExamRecord {
  id: string;
  timestamp: number;
  durationMinutes: number;
  score: number;
  details: {
    singleChoiceScore: number;
    trueFalseScore: number;
    shortAnswerScore: number;
    calculationScore: number;
    comprehensiveScore: number;
  };
}

export interface SyncStatus {
  account: string;
  autoSyncEnabled: boolean;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  statusText: string;
}
