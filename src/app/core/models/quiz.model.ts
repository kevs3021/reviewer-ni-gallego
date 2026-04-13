export type QuizQuestionType = 'multiple-choice' | 'true-false' | 'identification';
export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  question: string;
  options: QuizOption[];
  correctAnswer: string;
  explanation?: string;
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizSourceFile {
  name: string;
  type: string;
  size: number;
  pageCount?: number;
}

export interface QuizMetadata {
  difficulty?: QuizDifficulty;
  subject?: string;
  estimatedTime?: number;
}

export interface Quiz {
  id: string;
  title: string;
  sourceFile: QuizSourceFile;
  generatedAt: string;
  questionCount: number;
  questions: QuizQuestion[];
  metadata?: QuizMetadata;
}

export interface QuizSummary {
  id: string;
  title: string;
  questionCount: number;
  generatedAt: string;
  synced: boolean;
}

export interface KeyPoint {
  id: string;
  title?: string;
  keywords: string[];
  content: string;
  subPoints?: string[];
}

export interface ReviewerContent {
  id: string;
  title: string;
  sourceFile: QuizSourceFile;
  generatedAt: string;
  introduction: string;
  conclusion: string;
  keyPoints: KeyPoint[];
}
