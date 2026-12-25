export type BookId =
  | 'lieu_pham'
  | 'du_tinh_y'
  | 'a_di_da'
  | 'kinh_dien'
  | 'kinh_tung'
  | 'dao_hoc'
  | 'khong_tu';

export type FocusArea = 'all' | BookId;

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface ScriptureChapter {
  id: string;
  bookId: BookId;
  title: string;
  subTitle: string;
  summary: string;
  sections: {
    heading: string;
    originalStory?: string;
    content: string;
    practicalLesson: string;
    quote?: string;
  }[];
}

export interface SuggestedQuestionItem {
  id: string;
  category: string;
  focusArea: FocusArea;
  badge: string;
  question: string;
  shortDesc?: string;
}

export interface LedgerEntry {
  id: string;
  date: string;
  goodDeeds: string;
  mentalFaults: string;
  notes?: string;
  aiReflection?: {
    insight: string;
    storyParallel: string;
    practiceAdvice: string[];
    encouragement: string;
    multiAngleReview?: {
      langNghiemLens?: string;
      liaoFanLens?: string;
      duJingyiLens?: string;
    };
  };
  createdAt: number;
}
