import { DiaryEntry, DiaryStore } from '../types';

const DIARY_KEY = 'diary_entries';
const API_KEY_KEY = 'claude_api_key';

export function loadDiaries(): DiaryStore {
  const raw = localStorage.getItem(DIARY_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function saveDiary(entry: DiaryEntry): void {
  const store = loadDiaries();
  store[entry.date] = entry;
  localStorage.setItem(DIARY_KEY, JSON.stringify(store));
}

export function deleteDiary(date: string): void {
  const store = loadDiaries();
  delete store[date];
  localStorage.setItem(DIARY_KEY, JSON.stringify(store));
}

export function getDiariesForMonth(year: number, month: number): DiaryEntry[] {
  const store = loadDiaries();
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  return Object.values(store).filter(e => e.date.startsWith(prefix));
}

export function loadApiKey(): string {
  return localStorage.getItem(API_KEY_KEY) ?? '';
}

export function saveApiKey(key: string): void {
  localStorage.setItem(API_KEY_KEY, key);
}
