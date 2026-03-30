import { useState } from 'react';
import styles from './Calendar.module.css';

interface CalendarProps {
  onDateSelect: (date: string) => void;
  hasDiary: (date: string) => boolean;
  onMonthlyAnalysis: (year: number, month: number) => void;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

function formatDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function Calendar({ onDateSelect, hasDiary, onMonthlyAnalysis }: CalendarProps) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);

  const todayStr = formatDate(today.getFullYear(), today.getMonth() + 1, today.getDate());

  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();

  const prevMonth = () => {
    if (month === 1) { setYear(y => y - 1); setMonth(12); }
    else setMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (month === 12) { setYear(y => y + 1); setMonth(1); }
    else setMonth(m => m + 1);
  };

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <button className={styles.navBtn} onClick={prevMonth}>&#8249;</button>
        <h2 className={styles.title}>{year}년 {month}월</h2>
        <button className={styles.navBtn} onClick={nextMonth}>&#8250;</button>
      </div>

      <div className={styles.grid}>
        {WEEKDAYS.map(d => (
          <div key={d} className={`${styles.weekday} ${d === '일' ? styles.sun : d === '토' ? styles.sat : ''}`}>
            {d}
          </div>
        ))}
        {cells.map((day, idx) => {
          if (!day) return <div key={idx} className={styles.empty} />;
          const dateStr = formatDate(year, month, day);
          const isToday = dateStr === todayStr;
          const hasEntry = hasDiary(dateStr);
          const isSun = idx % 7 === 0;
          const isSat = idx % 7 === 6;
          return (
            <button
              key={idx}
              className={[
                styles.day,
                isToday ? styles.today : '',
                isSun ? styles.sun : '',
                isSat ? styles.sat : '',
              ].join(' ')}
              onClick={() => onDateSelect(dateStr)}
            >
              <span className={styles.dayNum}>{day}</span>
              {hasEntry && <span className={styles.dot} />}
            </button>
          );
        })}
      </div>

      <button
        className={styles.analysisBtn}
        onClick={() => onMonthlyAnalysis(year, month)}
      >
        📊 {month}월 분석하기
      </button>
    </div>
  );
}
