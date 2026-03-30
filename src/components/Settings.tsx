import { useState } from 'react';
import styles from './Settings.module.css';

interface SettingsProps {
  apiKey: string;
  onSave: (key: string) => void;
  onBack: () => void;
}

export default function Settings({ apiKey, onSave, onBack }: SettingsProps) {
  const [input, setInput] = useState(apiKey);
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave(input.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const masked = input
    ? input.slice(0, 8) + '•'.repeat(Math.max(0, input.length - 12)) + input.slice(-4)
    : '';

  return (
    <div className={styles.wrapper}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={onBack}>← 달력으로</button>
      </div>

      <h2 className={styles.title}>설정</h2>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Claude API 키</h3>
        <p className={styles.desc}>
          맞춤법 검사와 월간 분석에 Anthropic의 Claude API를 사용합니다.
          API 키는 브라우저 로컬스토리지에만 저장되며 외부로 전송되지 않습니다.
        </p>
        <div className={styles.inputRow}>
          <input
            type={show ? 'text' : 'password'}
            className={styles.input}
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="sk-ant-..."
            spellCheck={false}
          />
          <button className={styles.toggleBtn} onClick={() => setShow(s => !s)}>
            {show ? '숨김' : '표시'}
          </button>
        </div>
        {input && !show && (
          <p className={styles.masked}>{masked}</p>
        )}
        <button className={styles.saveBtn} onClick={handleSave} disabled={!input.trim()}>
          {saved ? '✓ 저장됨' : '저장'}
        </button>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>앱 정보</h3>
        <p className={styles.desc}>
          내 일기는 로컬 브라우저에만 데이터를 저장하는 개인 일기 앱입니다.<br />
          모든 일기 데이터는 이 기기의 브라우저 로컬스토리지에 보관됩니다.
        </p>
      </section>
    </div>
  );
}
