export interface DiaryEntry {
  date: string; // YYYY-MM-DD
  content: string;
  updatedAt: string;
}

export interface DiaryStore {
  [date: string]: DiaryEntry;
}

export type View = 'calendar' | 'diary' | 'settings';

export interface SpellCheckResult {
  original: string;
  corrected: string;
  suggestions: string[];
}

export interface MonthlyAnalysis {
  strengths: string[];
  improvements: string[];
  summary: string;
}
