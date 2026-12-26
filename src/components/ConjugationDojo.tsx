import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Flame,
  HelpCircle,
  Keyboard,
  Swords,
  XCircle,
} from 'lucide-react';
import { ALL_VOCAB, CONJUGATION_RULE_CARDS } from '../data';
import { ConjugatedForm, ConjugationFormKey, JLPTLevel, VocabItem } from '../types';
import {
  CONJUGATION_FORM_LIST,
  conjugateWord,
  getApplicableForms,
  isConjugatable,
  posBadgeLabel,
} from '../utils/conjugationEngine';
import { normalizeJapaneseAnswer, romajiToHiragana } from '../utils/romajiToKana';
import { isCardDue } from '../utils/srsEngine';
import { useApp } from '../context/AppContext';
import { AudioButton } from './AudioButton';
import { TenseGuideCard } from './TenseGuideCard';

interface Challenge {
  word: VocabItem;
  form: ConjugatedForm;
}

export const ConjugationDojo: React.FC = () => {
  const { progress, recordConjugationHit, addMistake } = useApp();

  const [levelScope, setLevelScope] = useState<'ALL' | JLPTLevel>('ALL');
  const [selectedForm, setSelectedForm] = useState<'RANDOM' | ConjugationFormKey>('RANDOM');
  const [srsOnly, setSrsOnly] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [showCurrentFormGuide, setShowCurrentFormGuide] = useState(false);

  const conjugatablePool = useMemo(() => {
    return ALL_VOCAB.filter((v) => {
      if (!isConjugatable(v.pos)) return false;
      if (levelScope !== 'ALL' && v.level !== levelScope) return false;
      return true;
    });
  }, [levelScope]);

  const buildChallenge = (): Challenge => {
    const allowedForms = CONJUGATION_FORM_LIST.filter((f) => {
      if (f.key === 'dictionary') return false;
      if (selectedForm !== 'RANDOM') return f.key === selectedForm;
      if (levelScope !== 'ALL') return f.level === levelScope;
      return true;
    }).map((f) => f.key);

    const candidates: Array<{ word: VocabItem; formKey: ConjugationFormKey; due: boolean }> = [];
    for (const w of conjugatablePool) {
      const applicable = getApplicableForms(w.pos);
      for (const fk of allowedForms) {
        if (applicable.includes(fk)) {
          const cardKey = `${w.id}::${fk}`;
          const due = isCardDue(progress.srsCards[cardKey]);
          candidates.push({ word: w, formKey: fk, due });
        }
      }
    }

    const filtered = srsOnly ? candidates.filter((c) => c.due) : candidates;
    const pool = filtered.length > 0 ? filtered : candidates;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const conj = conjugateWord(pick.word, pick.formKey)!;
    return { word: pick.word, form: conj };
  };

  const [challenge, setChallenge] = useState<Challenge>(() => buildChallenge());
  const [rawInput, setRawInput] = useState('');
  const [combo, setCombo] = useState(0);
  const [sessionStats, setSessionStats] = useState({ correct: 0, total: 0 });
  const [result, setResult] = useState<{ correct: boolean; userNormalized: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const nextQuestion = () => {
    setChallenge(buildChallenge());
    setRawInput('');
    setResult(null);
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (result) {
      nextQuestion();
      return;
    }
    if (!rawInput.trim()) return;

    const userNorm = normalizeJapaneseAnswer(rawInput);
    const expectedKana = normalizeJapaneseAnswer(challenge.form.fullKana);
    const expectedKanji = normalizeJapaneseAnswer(challenge.form.fullKanji);

    const correct = userNorm === expectedKana || userNorm === expectedKanji;
    setResult({ correct, userNormalized: userNorm });
    setSessionStats((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));

    const nextCombo = correct ? combo + 1 : 0;
    setCombo(nextCombo);
    recordConjugationHit(challenge.word.id, challenge.form.key, correct, nextCombo);

    if (!correct) {
      addMistake({
        id: `conj-${challenge.word.id}-${challenge.form.key}`,
        kind: 'conjugation',
        prompt: `將 ${challenge.word.kanji}（${challenge.word.hiragana}）變成 ${challenge.form.label}`,
        expected: challenge.form.fullKana,
        expectedKanji: challenge.form.fullKanji,
        lastUserAnswer: userNorm,
        reason: challenge.form.explanation,
        vocabId: challenge.word.id,
        formKey: challenge.form.key,
      });
    }
  };

  const badge = posBadgeLabel(challenge.word.pos);

  return (
    <div className="space-y-6 animate-pop">
      <div className="stationery-card p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Swords className="text-vermilion-500" size={24} />
              動詞／形容詞活用道場（全 22 種時態）
            </h1>
            <p className="text-sm text-ink-700/80 dark:text-washi-300/80 mt-1">
              唔使轉輸入法！直打羅馬字（如 <code className="font-mono text-xs">tabenakatta</code> →{' '}
              <span className="font-jp font-bold">たべなかった</span>）自動變平假名，配合 SM-2 間隔重複記憶！
            </p>
          </div>

          <button
            onClick={() => setShowCheatSheet((s) => !s)}
            className="px-4 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 hover:border-indigojp-500 text-xs font-bold flex items-center gap-1.5 shrink-0"
          >
            <BookOpen size={15} className="text-indigojp-500" />
            {showCheatSheet ? '收起活用天書' : '睇活用規則天書'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-washi-200 dark:border-ink-700 text-xs">
          <div className="flex gap-1.5">
            {([
              { id: 'ALL', label: '全部（22 種）' },
              { id: 'N5', label: 'N5（10 種）' },
              { id: 'N4', label: 'N4（12 種）' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  setLevelScope(opt.id);
                  setSelectedForm('RANDOM');
                }}
                className={`px-3 py-1.5 rounded-xl font-bold border ${
                  levelScope === opt.id
                    ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 border-transparent'
                    : 'border-washi-200 dark:border-ink-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            value={selectedForm}
            onChange={(e) => setSelectedForm(e.target.value as 'RANDOM' | ConjugationFormKey)}
            className="px-3 py-1.5 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 font-bold"
          >
            <option value="RANDOM">隨機混合考所有時態</option>
            {CONJUGATION_FORM_LIST.filter((f) => f.key !== 'dictionary').map((f) => (
              <option key={f.key} value={f.key}>
                [{f.level}] {f.label}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-1.5 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={srsOnly}
              onChange={(e) => setSrsOnly(e.target.checked)}
              className="rounded accent-vermilion-500"
            />
            優先抽考 SRS 到期詞
          </label>

          <button
            onClick={nextQuestion}
            className="ml-auto px-3 py-1.5 rounded-xl bg-washi-100 dark:bg-ink-900 font-bold hover:text-vermilion-500"
          >
            套用並換題 ↻
          </button>
        </div>
      </div>

      {showCheatSheet && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pop">
          {CONJUGATION_RULE_CARDS.map((card) => (
            <div key={card.id} className="stationery-card p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{card.title}</span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigojp-500/15 text-indigojp-600 dark:text-indigo-300">
                  {card.level}
                </span>
              </div>
              <p className="text-xs opacity-80">{card.summary}</p>
              <div className="p-2.5 rounded-xl bg-washi-100 dark:bg-ink-900 font-jp text-xs font-bold text-vermilion-600 dark:text-vermilion-500">
                {card.formula}
              </div>
              <div className="space-y-1 pt-1">
                {card.examples.map((ex, i) => (
                  <div key={i} className="text-[11px]">
                    <span className="font-jp font-bold">{ex.base}</span> →{' '}
                    <span className="font-jp font-bold text-indigojp-600 dark:text-indigo-300">
                      {ex.result}
                    </span>{' '}
                    <span className="opacity-70">（{ex.note}）</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="stationery-card p-6 md:p-8 max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between text-xs font-bold">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-washi-100 dark:bg-ink-900">
              準確率：
              {sessionStats.total === 0
                ? '—'
                : `${Math.round((sessionStats.correct / sessionStats.total) * 100)}%`}
            </span>
            <span className="opacity-70">答啱 {sessionStats.correct} 題</span>
          </div>
          <div className="flex items-center gap-1.5 text-orange-500 text-sm">
            <Flame size={16} />
            連擊 {combo}x
            {combo >= 3 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/15 font-black">
                經驗加成！
              </span>
            )}
          </div>
        </div>

        <div className="p-6 md:p-8 rounded-3xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 text-center space-y-3">
          <div className="flex items-center justify-center gap-2">
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${badge.colorClass}`}>
              {badge.label}
            </span>
            <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-washi-200 dark:bg-ink-800">
              {challenge.word.level}
            </span>
          </div>

          <div className="flex items-center justify-center gap-3">
            <div className="text-4xl md:text-5xl font-jp font-black">{challenge.word.kanji}</div>
            <AudioButton text={challenge.word.hiragana} size="md" />
          </div>
          <div className="font-jp text-lg font-semibold text-vermilion-500">
            {challenge.word.hiragana}
          </div>
          <div className="text-sm opacity-80">「{challenge.word.meaning}」</div>

          <div className="pt-3 border-t border-washi-200 dark:border-ink-700 space-y-2">
            <div className="text-xs font-bold opacity-60">請將佢變成</div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-2xl bg-indigojp-500/15 text-indigojp-700 dark:text-indigo-200 font-bold text-base">
              <span>{challenge.form.label}</span>
            </div>
            <div>
              <button
                type="button"
                onClick={() => setShowCurrentFormGuide((v) => !v)}
                className="text-xs font-bold text-vermilion-500 hover:underline"
              >
                {showCurrentFormGuide ? '▲ 收起呢種時態嘅詳細變形步驟' : '📖 唔記得點變？睇「五段／一段／不規則」詳細步驟表'}
              </button>
            </div>
          </div>
        </div>

        {showCurrentFormGuide && (
          <div className="animate-pop">
            <TenseGuideCard formKey={challenge.form.key} compact />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <Keyboard
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 opacity-40"
            />
            <input
              ref={inputRef}
              value={rawInput}
              onChange={(e) => setRawInput(romajiToHiragana(e.target.value, false))}
              readOnly={Boolean(result)}
              placeholder="輸入羅馬字（自動轉 ひらがな）..."
              autoFocus
              className={`w-full pl-11 pr-4 py-4 rounded-2xl border-2 text-center font-jp text-2xl font-bold bg-white dark:bg-ink-900 focus:outline-none transition-all ${
                result
                  ? result.correct
                    ? 'border-matcha-500 bg-matcha-500/5'
                    : 'border-rose-500 bg-rose-500/5 animate-shake'
                  : 'border-washi-200 dark:border-ink-700 focus:border-vermilion-500'
              }`}
            />
          </div>

          {!result ? (
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-3.5 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white font-bold shadow-arcade"
              >
                核對答案（Enter）
              </button>
              <button
                type="button"
                onClick={() => {
                  setResult({ correct: false, userNormalized: '（跳過）' });
                  setCombo(0);
                  addMistake({
                    id: `conj-${challenge.word.id}-${challenge.form.key}`,
                    kind: 'conjugation',
                    prompt: `將 ${challenge.word.kanji}（${challenge.word.hiragana}）變成 ${challenge.form.label}`,
                    expected: challenge.form.fullKana,
                    expectedKanji: challenge.form.fullKanji,
                    reason: challenge.form.explanation,
                    vocabId: challenge.word.id,
                    formKey: challenge.form.key,
                  });
                }}
                className="px-4 py-3.5 rounded-xl border border-washi-200 dark:border-ink-700 text-xs font-bold flex items-center gap-1 hover:border-amber-500"
              >
                <HelpCircle size={15} /> 睇答案
              </button>
            </div>
          ) : (
            <div
              className={`p-5 rounded-2xl border space-y-3 animate-pop ${
                result.correct
                  ? 'bg-matcha-500/10 border-matcha-500/40'
                  : 'bg-rose-500/10 border-rose-500/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-base">
                  {result.correct ? (
                    <>
                      <CheckCircle2 className="text-matcha-500" size={20} />
                      <span>答啱！+{12 + Math.min(combo, 10) * 2} XP</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="text-rose-500" size={20} />
                      <span>已自動加入錯題庫等你復仇！</span>
                    </>
                  )}
                </div>
                <AudioButton text={challenge.form.fullKana} size="sm" label="聽發音" />
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-ink-800 border border-washi-200 dark:border-ink-700 flex flex-wrap items-center justify-between gap-2">
                <div className="font-jp text-2xl font-black">
                  <span className="text-indigojp-600 dark:text-indigo-300">
                    {challenge.form.stemKanji}
                  </span>
                  <span className="text-vermilion-500">{challenge.form.endingKanji}</span>
                </div>
                <div className="font-jp text-lg font-bold">
                  <span className="opacity-70">{challenge.form.stemKana}</span>
                  <span className="text-vermilion-500 underline decoration-2 underline-offset-4">
                    {challenge.form.endingKana}
                  </span>
                </div>
              </div>

              <div className="text-xs opacity-90">
                <strong>點解咁變：</strong>
                {challenge.form.explanation}
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold text-sm"
              >
                下一題（Enter）→
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
