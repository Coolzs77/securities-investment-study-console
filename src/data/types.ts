// TypeScript interfaces for Securities Investment Study Console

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
  // Terminology memorized & starred IDs (1..38)
  termMemorized: number[];
  termStarred?: number[];
  // Practice single-choice memorized & starred IDs
  choiceMemorized?: number[];
  choiceStarred?: number[];
  // Practice multiple-choice memorized & starred IDs
  multiChoiceMemorized?: number[];
  multiChoiceStarred?: number[];
  // Practice short-answer memorized & starred IDs
  shortMemorized?: number[];
  shortStarred?: number[];
  // Practice case-analysis memorized & starred IDs
  caseMemorized?: number[];
  caseStarred?: number[];
  // Practice essay memorized & starred IDs
  essayMemorized?: number[];
  essayStarred?: number[];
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

export interface TerminologyQuestion {
  id: number; // 1 to 38
  term: string;
  definition: string;
  nature?: string;
  functionOrFeature?: string;
  totalPoints?: number;
  chapterId: number;
  chapterTitle: string;
  source?: string;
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
  points: number; // 1 pt
  chapterId: number;
  recitationQuestionId?: number;
}

export interface MultipleChoiceQuestion {
  id: number;
  stem: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctKeys: ('A' | 'B' | 'C' | 'D')[]; // at least 2 keys
  rationale: string;
  points: number; // 2 pt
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
  totalPoints: number; // 5 pt in official exam
  chapterId: number;
  standardAnswer?: string;
  sampleAnswer: string;
  rubrics?: ShortAnswerRubric[];
  rubricPoints: ShortAnswerRubric[];
}

export interface CaseAnalysisSubQuestion {
  label: string; // e.g. "(1)"
  prompt: string;
  points: number; // e.g. 5, 10, 10
  sampleAnswer: string;
  rubricPoints: ShortAnswerRubric[];
}

export interface CaseAnalysisQuestion {
  id: number;
  title: string;
  chapterId: number;
  background: string;
  subQuestions: CaseAnalysisSubQuestion[];
  totalPoints: number; // 25 pt
}

export interface EssayRubricPart {
  dimension: string;
  score: number;
  criterion: string;
}

export interface EssayRubricDimension {
  desc: string;
  score: number;
}

export interface EssayQuestion {
  id: number;
  chapterId?: number;
  topicCategory: 'fundamental-analysis' | 'technical-analysis' | 'macro-industry' | 'valuation-strategy';
  title: string;
  question: string;
  points?: number; // 10 pt in official exam
  totalPoints: number;
  chapterRange: string;
  standardOutline?: string;
  sampleAnswer: string;
  rubrics?: EssayRubricPart[];
  rubric: {
    theory: EssayRubricDimension;
    mechanism: EssayRubricDimension;
    practice: EssayRubricDimension;
    conclusion: EssayRubricDimension;
  };
}

export interface ExamPaper {
  id: string;
  createdAt: number;
  durationMinutes: number; // 120
  singleChoices: SingleChoiceQuestion[]; // 20 * 1 = 20 pt
  multipleChoices: MultipleChoiceQuestion[]; // 10 * 2 = 20 pt
  shortAnswers: ShortAnswerQuestion[]; // 5 * 5 = 25 pt
  caseAnalysis: CaseAnalysisQuestion; // 1 * 25 = 25 pt
  essay: EssayQuestion; // 1 * 10 = 10 pt
  totalPoints: number; // 100
}

export interface ExamUserAnswers {
  singleChoices: Record<number, 'A' | 'B' | 'C' | 'D'>;
  multipleChoices: Record<number, ('A' | 'B' | 'C' | 'D')[]>;
  shortAnswers: Record<number, string>;
  caseSubAnswers: Record<number, string>; // subQuestion index -> answer text
  essay: Record<number, string>;
}

export interface ExamUserScores {
  shortAnswerScores: Record<number, Record<number, boolean>>;
  caseSubScores: Record<number, Record<number, boolean>>; // subIdx -> rubricIdx -> checked
  essayScores: { theory: number; mechanism: number; practice: number; conclusion: number };
}

export interface ExamRecord {
  id: string;
  timestamp: number;
  durationMinutes: number;
  score: number;
  details: {
    singleChoiceScore: number;
    multipleChoiceScore: number;
    shortAnswerScore: number;
    caseAnalysisScore: number;
    essayScore: number;
  };
}

export interface SyncStatus {
  account: string;
  autoSyncEnabled: boolean;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  statusText: string;
}
