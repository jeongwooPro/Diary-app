import { useState, useEffect } from 'react';
import { analyzeMonth } from '../utils/claude';
import { getDiariesForMonth } from '../utils/storage';
import styles from './MonthlyAnalysis.module.css';

interface MonthlyAnalysisProps {
  year: number;
  month: number;
  apiKey: string;
  onBack: () => void;
}

export default function MonthlyAnalysis({ year, month, apiKey, onBack }: MonthlyAnalysisProps) {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const run = async () => {
      if (!apiKey) {
        setError('설정에서 Claude API 키를 먼저 입력해주세요.');
        return;
      }
      const entries = getDiariesForMonth(year, month);
      if (entries.length === 0) {
        setError(`${month}월에 작성된 일기가 없습니다.`);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const res = await analyzeMonth(
          apiKey,
          entries.map(e => `[${e.date}]\n${e.content}`),
          `${year}-${String(month).padStart(2, '0')}`,
        );
        setResult(res);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [year, month, apiKey]);

  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return <h3 key={i} className={styles.section}>{line.replace(/\*\*/g, '')}</h3>;
      }
      if (line.startsWith('- ')) {
        return <li key={i} className={styles.listItem}>{line.slice(2)}</li>;
      }
      if (line.trim() === '') {
        return <div key={i} className={styles.spacer} />;
      }
      return <p key={i} className={styles.para}>{line}</p>;
    });
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={onBack}>← 달력으로</button>
      </div>

      <h2 className={styles.title}>{year}년 {month}월 분석</h2>

      {loading && (
        <div className={styles.loadingBox}>
          <div className={styles.spinner} />
          <p>일기를 분석하고 있어요...</p>
        </div>
      )}

      {error && (
        <div className={styles.errorBox}>{error}</div>
      )}

      {result && (
        <div className={styles.resultBox}>
          {renderMarkdown(result)}
        </div>
      )}
    </div>
  );
}
