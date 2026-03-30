import { useState } from 'react';
import Calendar from './components/Calendar';
import DiaryEditor from './components/DiaryEditor';
import MonthlyAnalysis from './components/MonthlyAnalysis';
import Settings from './components/Settings';
import { useDiary } from './hooks/useDiary';
import { useSettings } from './hooks/useSettings';
import styles from './App.module.css';

type View =
  | { type: 'calendar' }
  | { type: 'diary'; date: string }
  | { type: 'analysis'; year: number; month: number }
  | { type: 'settings' };

export default function App() {
  const [view, setView] = useState<View>({ type: 'calendar' });
  const { get, hasDiary, save, remove } = useDiary();
  const { apiKey, updateApiKey } = useSettings();

  const handleDateSelect = (date: string) => {
    setView({ type: 'diary', date });
  };

  const handleMonthlyAnalysis = (year: number, month: number) => {
    setView({ type: 'analysis', year, month });
  };

  const handleBack = () => {
    setView({ type: 'calendar' });
  };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <h1 className={styles.logo}>내 일기</h1>
          <button
            className={styles.settingsBtn}
            onClick={() => setView({ type: 'settings' })}
            title="설정"
          >
            ⚙
          </button>
        </div>
      </header>

      <main className={styles.main}>
        {view.type === 'calendar' && (
          <Calendar
            onDateSelect={handleDateSelect}
            hasDiary={hasDiary}
            onMonthlyAnalysis={handleMonthlyAnalysis}
          />
        )}

        {view.type === 'diary' && (
          <DiaryEditor
            date={view.date}
            initialContent={get(view.date)?.content ?? ''}
            apiKey={apiKey}
            onSave={(content) => save(view.date, content)}
            onDelete={() => { remove(view.date); handleBack(); }}
            onBack={handleBack}
          />
        )}

        {view.type === 'analysis' && (
          <MonthlyAnalysis
            year={view.year}
            month={view.month}
            apiKey={apiKey}
            onBack={handleBack}
          />
        )}

        {view.type === 'settings' && (
          <Settings
            apiKey={apiKey}
            onSave={updateApiKey}
            onBack={handleBack}
          />
        )}
      </main>
    </div>
  );
}
