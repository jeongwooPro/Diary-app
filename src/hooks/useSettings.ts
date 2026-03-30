import { useState, useCallback } from 'react';
import { loadApiKey, saveApiKey } from '../utils/storage';

export function useSettings() {
  const [apiKey, setApiKey] = useState<string>(() => loadApiKey());

  const updateApiKey = useCallback((key: string) => {
    saveApiKey(key);
    setApiKey(key);
  }, []);

  return { apiKey, updateApiKey };
}
