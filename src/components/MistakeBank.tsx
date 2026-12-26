import React, { useState } from 'react';
import { CheckCircle2, Flame, ShieldAlert, Swords, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MistakeItem } from '../types';
import { normalizeJapaneseAnswer, romajiToHiragana } from '../utils/romajiToKana';
import { AudioButton } from './AudioButton';

export const MistakeBank: React.FC = () => {
  const { progress, resolveMistake } = useApp();
  const mistakes = Object.values(progress.mistakeBank).sort((a, b) => b.updatedAt - a.updatedAt);

  const [battleActive, setBattleActive] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [sessionCleared, setSessionCleared] = useState(0);

  const activeItem: MistakeItem | undefined = mistakes[currentIdx] ?? mistakes[0];

  const handleInputChange = (val: string) => {
    if (activeItem?.kind === 'kana') {
      setInputVal(val);
    } else {
      setInputVal(romajiToHiragana(val, false));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem || !inputVal.trim()) return;

    const isKana = activeItem.kind === 'kana';
    const userNorm = isKana
      ? inputVal.trim().toLowerCase()
      : normalizeJapaneseAnswer(inputVal);
    const expectedNorm = isKana
      ? activeItem.expected.trim().toLowerCase()
      : normalizeJapaneseAnswer(activeItem.expected);
    const expectedKanjiNorm = activeItem.expectedKanji
      ? normalizeJapaneseAnswer(activeItem.expectedKanji)
      : '';

    const isCorrect =
      userNorm === expectedNorm || (expectedKanjiNorm !== '' && userNorm === expectedKanjiNorm);

    if (isCorrect) {
      setFeedback({
        correct: true,
        message: `復仇成功！「${activeItem.expectedKanji || activeItem.expected}」已經由錯題庫清除（+20 XP）！`,
      });
      setSessionCleared((c) => c + 1);
    } else {
      setFeedback({
        correct: false,
        message: `仲爭少少！正確答案係「${activeItem.expected}」— ${activeItem.reason}`,
      });
    }
  };

  const handleNext = () => {
    if (!activeItem || !feedback) return;
    resolveMistake(activeItem.id, feedback.correct);
    setFeedback(null);
    setInputVal('');
    setShowHint(false);
    if (!feedback.correct) {
      setCurrentIdx((i) => (mistakes.length > 1 ? (i + 1) % mistakes.length : 0));
    } else {
      setCurrentIdx(0);
    }
  };

  return (
    <div className="space-y-6 animate-pop">
      <div className="stationery-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <ShieldAlert className="text-rose-500" size={24} />
            錯題庫復仇競技場
          </h1>
          <p className="text-sm text-ink-700/80 dark:text-washi-300/80 mt-1">
            所有答錯嘅動詞活用、單字、假名同 JLPT 題目都會自動收集喺度。復仇答啱即刻清除兼拎 +20 XP！
          </p>
        </div>

        {mistakes.length > 0 && (
          <button
            onClick={() => {
              setBattleActive((b) => !b);
              setFeedback(null);
              setInputVal('');
              setCurrentIdx(0);
            }}
            className="px-5 py-2.5 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold text-sm flex items-center gap-2 shadow-arcade shrink-0"
          >
            <Swords size={16} />
            {battleActive ? '睇錯題清單' : `開打復仇戰（${mistakes.length} 題）`}
          </button>
        )}
      </div>

      {mistakes.length === 0 ? (
        <div className="stationery-card p-12 text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-matcha-500/15 text-matcha-600 dark:text-matcha-500 flex items-center justify-center mx-auto">
            <Trophy size={32} />
          </div>
          <h2 className="text-xl font-display font-bold">錯題庫已經清空晒！</h2>
          <p className="text-sm opacity-75 max-w-md mx-auto">
            {sessionCleared > 0
              ? `好犀利！今次你清咗 ${sessionCleared} 個弱項！`
              : '暫時冇錯題。快啲去活用道場或者 JLPT 模擬試挑戰自己啦！'}
          </p>
        </div>
      ) : battleActive && activeItem ? (
        <div className="stationery-card p-6 md:p-8 max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400">
              錯題復仇模式
            </span>
            <span className="flex items-center gap-1 text-orange-500">
              <Flame size={14} /> 仲剩：{mistakes.length} 題
            </span>
          </div>

          <div className="p-6 rounded-2xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 text-center space-y-3">
            <div className="text-lg md:text-xl font-bold font-jp">{activeItem.prompt}</div>
            {activeItem.kind !== 'kana' && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <AudioButton text={activeItem.expected} size="sm" label="🔊 重聽發音" />
                {activeItem.expectedKanji &&
                  activeItem.expectedKanji !== activeItem.expected &&
                  !activeItem.prompt.includes(activeItem.expectedKanji) &&
                  (showHint ? (
                    <span className="px-3 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold font-jp">
                      💡 漢字提示：{activeItem.expectedKanji}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowHint(true)}
                      className="px-3 py-1.5 rounded-xl border border-amber-400/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-500/20"
                    >
                      💡 需要提示？
                    </button>
                  ))}
                {mistakes.length > 1 && !feedback && (
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentIdx((i) => (i + 1) % mistakes.length);
                      setInputVal('');
                      setShowHint(false);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-washi-300 dark:border-ink-700 text-xs font-bold hover:border-vermilion-500"
                  >
                    換下一條錯題 →
                  </button>
                )}
              </div>
            )}
            {activeItem.kind !== 'kana' && (
              <div className="text-xs opacity-60">
                直接打羅馬字會自動轉成平假名（亦可以直接用日文輸入法）
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              value={inputVal}
              onChange={(e) => handleInputChange(e.target.value)}
              disabled={Boolean(feedback)}
              placeholder={activeItem.kind === 'kana' ? '輸入羅馬字...' : '輸入平假名（例：tabenakatta）...'}
              autoFocus
              className="w-full px-4 py-3.5 rounded-xl border-2 border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-center font-jp text-xl font-bold focus:outline-none focus:border-vermilion-500"
            />
            {!feedback && (
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold"
              >
                出招！（核對答案）
              </button>
            )}
          </form>

          {feedback && (
            <div
              className={`p-4 rounded-2xl border space-y-3 animate-pop ${
                feedback.correct
                  ? 'bg-matcha-500/10 border-matcha-500/40'
                  : 'bg-rose-500/10 border-rose-500/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-sm flex items-center gap-2">
                  {feedback.correct && <CheckCircle2 size={18} className="text-matcha-500" />}
                  {feedback.message}
                </div>
                {activeItem.kind !== 'kana' && <AudioButton text={activeItem.expected} size="sm" />}
              </div>
              <button
                onClick={handleNext}
                className="w-full py-2.5 rounded-xl bg-vermilion-500 text-white font-bold text-sm"
              >
                下一題 →
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {mistakes.map((m) => (
            <div key={m.id} className="stationery-card p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400">
                  答錯 {m.wrongCount} 次
                </span>
                {m.kind !== 'kana' && <AudioButton text={m.expected} size="sm" />}
              </div>
              <div className="font-bold text-sm font-jp">{m.prompt}</div>
              <div className="text-sm">
                <span className="opacity-70">正確答案：</span>
                <span className="font-jp font-bold text-matcha-600 dark:text-matcha-500">
                  {m.expectedKanji ? `${m.expectedKanji}（${m.expected}）` : m.expected}
                </span>
              </div>
              <p className="text-xs opacity-80 bg-washi-100 dark:bg-ink-900 p-2.5 rounded-xl">
                {m.reason}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
