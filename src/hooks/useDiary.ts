import { useState, useCallback } from 'react';
import { DiaryEntry, DiaryStore } from '../types';
import { loadDiaries, saveDiary, deleteDiary } from '../utils/storage';

export function useDiary() {
  const [diaries, setDiaries] = useState<DiaryStore>(() => loadDiaries());

  const save = useCallback((date: string, content: string) => {
    const entry: DiaryEntry = {
      date,
      content,
      updatedAt: new Date().toISOString(),
    };
    saveDiary(entry);
    setDiaries(loadDiaries());
  }, []);

  const remove = useCallback((date: string) => {
    deleteDiary(date);
    setDiaries(loadDiaries());
  }, []);

  const get = useCallback((date: string): DiaryEntry | undefined => {
    return diaries[date];
  }, [diaries]);

  const hasDiary = useCallback((date: string): boolean => {
    return !!diaries[date]?.content?.trim();
  }, [diaries]);

  return { diaries, save, remove, get, hasDiary };
}
