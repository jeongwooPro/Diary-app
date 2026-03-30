import { useState, useEffect } from 'react';
import { checkSpelling } from '../utils/claude';
import styles from './DiaryEditor.module.css';

interface DiaryEditorProps {
  date: string;
  initialContent: string;
  apiKey: string;
  onSave: (content: string) => void;
  onDelete: () => void;
  onBack: () => void;
}

function formatDisplayDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  const weekdays = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
  return `${year}년 ${month}월 ${day}일 ${weekdays[d.getDay()]}`;
}

export default function DiaryEditor({ date, initialContent, apiKey, onSave, onDelete, onBack }: DiaryEditorProps) {
  const [content, setContent] = useState(initialContent);
  const [savedContent, setSavedContent] = useState(initialContent);
  const [spellResult, setSpellResult] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [spellError, setSpellError] = useState('');
  const [saveMsg, setSaveMsg] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    setContent(initialContent);
    setSavedContent(initialContent);
    setSpellResult('');
    setSpellError('');
  }, [date, initialContent]);

  const isDirty = content !== savedContent;

  const handleSave = () => {
    onSave(content);
    setSavedContent(content);
    setSaveMsg('저장되었습니다.');
    setTimeout(() => setSaveMsg(''), 2000);
  };

  const handleSpellCheck = async () => {
    if (!content.trim()) {
      setSpellError('일기 내용을 먼저 작성해주세요.');
      return;
    }
    if (!apiKey) {
      setSpellError('설정에서 Claude API 키를 먼저 입력해주세요.');
      return;
    }
    setIsChecking(true);
    setSpellResult('');
    setSpellError('');
    try {
      const result = await checkSpelling(apiKey, content);
      setSpellResult(result);
    } catch (e) {
      setSpellError((e as Error).message);
    } finally {
      setIsChecking(false);
    }
  };

  const applyCorrection = (corrected: string) => {
    setContent(corrected);
    setSpellResult('');
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={onBack}>← 달력으로</button>
        <div className={styles.actions}>
          {isDirty && (
            <button className={styles.saveBtn} onClick={handleSave}>저장</button>
          )}
          {savedContent && (
            <button className={styles.deleteBtn} onClick={() => setShowDeleteConfirm(true)}>삭제</button>
          )}
        </div>
      </div>

      <div className={styles.dateLabel}>{formatDisplayDate(date)}</div>

      {saveMsg && <div className={styles.saveMsg}>{saveMsg}</div>}

      <textarea
        className={styles.textarea}
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="오늘 하루를 기록해보세요..."
        spellCheck={false}
      />

      <div className={styles.toolBar}>
        <button
          className={styles.spellBtn}
          onClick={handleSpellCheck}
          disabled={isChecking}
        >
          {isChecking ? '검사 중...' : '✏️ 맞춤법·띄어쓰기 검사'}
        </button>
        <span className={styles.charCount}>{content.length}자</span>
      </div>

      {spellError && (
        <div className={styles.errorBox}>{spellError}</div>
      )}

      {spellResult && (
        <div className={styles.spellBox}>
          <div className={styles.spellHeader}>
            <span className={styles.spellTitle}>검사 결과</span>
            <button className={styles.closeSpell} onClick={() => setSpellResult('')}>✕</button>
          </div>
          <div className={styles.spellContent}>
            {spellResult.split('\n').map((line, i) => (
              <p key={i}>{line || '\u00A0'}</p>
            ))}
          </div>
          <button
            className={styles.applyBtn}
            onClick={() => {
              const lines = spellResult.split('\n');
              const correctedIdx = lines.findIndex(l => l.includes('수정된') || l.trim().startsWith('수정:'));
              const endIdx = lines.findIndex(l => l.includes('수정사항:') || l.includes('수정 사항:'));
              if (endIdx > 0) {
                const corrected = lines.slice(correctedIdx + 1, endIdx).join('\n').trim() ||
                  lines.slice(0, endIdx).join('\n').trim();
                if (corrected) applyCorrection(corrected);
              }
            }}
          >
            수정된 내용 적용하기
          </button>
        </div>
      )}

      {showDeleteConfirm && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <p>이 날짜의 일기를 삭제할까요?</p>
            <div className={styles.modalActions}>
              <button className={styles.cancelBtn} onClick={() => setShowDeleteConfirm(false)}>취소</button>
              <button className={styles.confirmDeleteBtn} onClick={() => { onDelete(); setShowDeleteConfirm(false); }}>삭제</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
