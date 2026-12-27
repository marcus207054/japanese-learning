import React, { useEffect, useState } from 'react';
import { Crown, Flame, RefreshCw, Shield, Sparkles, Swords, Volume2, VolumeX } from 'lucide-react';
import { ChapterDefinition } from '../../data/chapters';
import {
  DynamicQuestion,
  generateChapterQuestions,
  generateNonListeningReplacement,
  PracticeFocus,
} from '../../utils/questionGenerator';
import { normalizeJapaneseAnswer, romajiToHiragana } from '../../utils/romajiToKana';
import { speakJapanese } from '../../utils/speech';
import { useApp } from '../../context/AppContext';
import { AudioButton } from '../AudioButton';
import {
  ChapterTestKind,
  clearSavedChapterTest,
  makeChapterTestSaveKey,
  saveChapterTestSnapshot,
  SavedChapterTest,
} from '../../utils/testSaveStore';
import { TestGrade } from '../../types';
import { calculateTestGrade, GRADE_META } from '../../utils/gradingEngine';
import { GradeStamp } from '../GradeStamp';

interface RpgBossBattleProps {
  chapter: ChapterDefinition;
  testKind: ChapterTestKind;
  focus: PracticeFocus;
  customQuestions?: DynamicQuestion[];
  resumeSnapshot?: SavedChapterTest | null;
  isPlacementSkip?: boolean;
  saveIdOverride?: string;
  titleOverride?: string;
  bossNameOverride?: string;
  bossEmojiOverride?: string;
  maxHeartsOverride?: number;
  onWin: (grade: TestGrade) => void;
  onFail?: () => void;
  onExit: () => void;
}

/**
 * ⚔️ 復古 JRPG 回合制測驗與 Boss 戰
 * - 詞彙專項測驗 (`focus === 'vocab'`)：必須考齊本課「全部詞彙」（約 64–67 題，100% 覆蓋！）
 * - 時態專項測驗／綜合 Boss 戰／跳級試：一律 24 回合！
 * - 聽力題支援無限次「🔊 重聽發音」，以及隨時撳「🔇 唔方便聽？換成文字題」即時換走聽力題！
 */
export const RpgBossBattle: React.FC<RpgBossBattleProps> = ({
  chapter,
  testKind,
  focus,
  customQuestions,
  resumeSnapshot = null,
  isPlacementSkip = false,
  saveIdOverride,
  titleOverride,
  bossNameOverride,
  bossEmojiOverride,
  maxHeartsOverride,
  onWin,
  onFail,
  onExit,
}) => {
  const { progress, updatePreferences, addXp, recordSRSReview, addMistake } = useApp();
  const allowListening = progress.preferences.includeListening !== false;
  const saveTargetId = saveIdOverride ?? chapter.id;

  const [questions, setQuestions] = useState<DynamicQuestion[]>(() => {
    if (resumeSnapshot && resumeSnapshot.questions.length > 0) return resumeSnapshot.questions;
    if (customQuestions && customQuestions.length > 0) return customQuestions;
    const isFullVocab = focus === 'vocab';
    const isFullTenseConcepts = focus === 'tense';
    return generateChapterQuestions({
      chapterOrder: chapter.order,
      focus,
      count: 24,
      forGame: 'rpg',
      includePrevious: !isFullVocab,
      allCurrentChapterVocab: isFullVocab,
      allChapterConcepts: isFullTenseConcepts,
      allowListening,
    });
  });

  const maxHearts = maxHeartsOverride ?? (focus === 'vocab' ? 6 : 5);
  const [idx, setIdx] = useState(resumeSnapshot?.idx ?? 0);
  const [correctCount, setCorrectCount] = useState(resumeSnapshot?.correctCount ?? 0);
  const [bossHp, setBossHp] = useState(resumeSnapshot?.bossHp ?? 100);
  const [playerHp, setPlayerHp] = useState(resumeSnapshot?.playerHp ?? maxHearts);
  const [specialGauge, setSpecialGauge] = useState(resumeSnapshot?.specialGauge ?? 0); // 0..3
  const [combo, setCombo] = useState(resumeSnapshot?.combo ?? 0);
  const [typingVal, setTypingVal] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [turnResult, setTurnResult] = useState<{ correct: boolean; dmg: number; text: string } | null>(null);
  const [battleState, setBattleState] = useState<'fighting' | 'won' | 'lost'>('fighting');

  // Auto-save checkpoint whenever progress updates while fighting; clear when finished
  useEffect(() => {
    if (battleState === 'fighting') {
      saveChapterTestSnapshot({
        saveKey: makeChapterTestSaveKey(saveTargetId, testKind),
        chapterId: saveTargetId,
        testKind,
        focus,
        isPlacementSkip,
        questions,
        idx,
        correctCount,
        bossHp,
        playerHp,
        specialGauge,
        combo,
        savedAt: Date.now(),
      });
    } else {
      clearSavedChapterTest(saveTargetId, testKind);
    }
  }, [
    battleState,
    saveTargetId,
    testKind,
    focus,
    isPlacementSkip,
    questions,
    idx,
    correctCount,
    bossHp,
    playerHp,
    specialGauge,
    combo,
  ]);

  const q = questions[idx];

  // Auto-play audio when an audio turn starts
  useEffect(() => {
    if (battleState === 'fighting' && q?.mode === 'audio' && q.audioText && !turnResult) {
      speakJapanese(q.audioText, progress.preferences.speechRate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q?.id, battleState]);

  const handleReplaceListeningQuestion = () => {
    if (!q || turnResult) return;
    const existingIds = new Set(questions.map((item) => item.vocabId));
    const replacement = generateNonListeningReplacement(chapter.order, focus, existingIds);
    if (!replacement) return;
    setQuestions((prev) => prev.map((item, i) => (i === idx ? replacement : item)));
  };

  const handleDisableListeningForAll = () => {
    updatePreferences({ includeListening: false });
    if (!q || turnResult) return;
    const existingIds = new Set(questions.map((item) => item.vocabId));
    setQuestions((prev) =>
      prev.map((item, i) => {
        if (i < idx || item.mode !== 'audio') return item;
        const rep = generateNonListeningReplacement(chapter.order, focus, existingIds);
        if (rep) {
          existingIds.add(rep.vocabId);
          return rep;
        }
        return item;
      })
    );
  };

  const resolveTurn = (correct: boolean, userAns?: string) => {
    if (!q || turnResult) return;
    if (!q.vocabId.startsWith('ai-')) {
      recordSRSReview(q.vocabId, correct);
    }

    if (correct) {
      const nextCombo = combo + 1;
      const nextCorrect = correctCount + 1;
      const isSpecial = specialGauge >= 3;
      // Scale HP smoothly across the entire mission so every question counts!
      const baseDmg = 100 / Math.max(1, questions.length);
      const dmg = Math.max(1, Math.round(baseDmg * (isSpecial ? 1.25 : 1)));

      setCombo(nextCombo);
      setCorrectCount(nextCorrect);
      setSpecialGauge(isSpecial ? 0 : Math.min(3, specialGauge + 1));
      addXp(isSpecial ? 25 : 12, nextCombo);
      if (allowListening) {
        speakJapanese(q.expectedKana, progress.preferences.speechRate);
      }

      setBossHp((hp) => Math.max(0, Number((hp - dmg).toFixed(1))));
      setTurnResult({
        correct: true,
        dmg,
        text: isSpecial
          ? `🔥 奧義・言葉斬發動！（+25 XP）${q.explanation}`
          : `⚔️ 命中！${q.explanation}`,
      });
    } else {
      setCombo(0);
      setSpecialGauge(0);
      const isGrammarDrill = Boolean(q.conceptId && !q.formKey);
      const choiceAns =
        q.choices && q.answerIndex !== undefined ? q.choices[q.answerIndex] : undefined;
      const isPureJapaneseChoice = Boolean(
        choiceAns && /^[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAFー]+$/.test(choiceAns)
      );
      addMistake({
        id: `rpg-${q.vocabId}-${q.formKey ?? (isGrammarDrill ? 'g' : 'v')}`,
        kind: isGrammarDrill ? 'grammar' : q.category === 'tense' ? 'conjugation' : 'vocab',
        prompt:
          isGrammarDrill && !isPureJapaneseChoice
            ? `請輸入此文法例句嘅平假名（${q.conceptLabel ?? '文法'}）：${q.expectedKanji || ''}`
            : q.prompt,
        expected: isGrammarDrill && isPureJapaneseChoice && choiceAns ? choiceAns : q.expectedKana,
        expectedKanji: isGrammarDrill && isPureJapaneseChoice ? choiceAns : q.expectedKanji,
        lastUserAnswer: userAns,
        reason: q.explanation,
        vocabId: q.vocabId,
        formKey: q.formKey,
      });
      setPlayerHp((hp) => {
        const nextHp = Math.max(0, hp - 1);
        if (nextHp === 0) {
          setBattleState('lost');
          onFail?.();
        }
        return nextHp;
      });
      setTurnResult({
        correct: false,
        dmg: 0,
        text: `💥 被 Boss 反擊！正確答案：${q.expectedKanji || q.expectedKana} — ${q.explanation}`,
      });
    }
  };

  const handleNextTurn = () => {
    if (battleState !== 'fighting') return;
    if (idx + 1 >= questions.length) {
      const accuracy = Math.round((correctCount / Math.max(1, questions.length)) * 100);
      const wrongCount = Math.max(0, maxHearts - playerHp);
      if (accuracy >= 70 && playerHp > 0) {
        const earnedGrade = calculateTestGrade(wrongCount, false);
        setBossHp(0);
        setBattleState('won');
        onWin(earnedGrade);
      } else {
        setBattleState('lost');
        onFail?.();
      }
      return;
    }
    setIdx((i) => i + 1);
    setTypingVal('');
    setShowHint(false);
    setTurnResult(null);
  };

  if (battleState !== 'fighting') {
    const accuracy = Math.round((correctCount / Math.max(1, questions.length)) * 100);
    const wrongCount = Math.max(0, maxHearts - playerHp);
    const finalGrade = calculateTestGrade(wrongCount, battleState === 'lost');
    const gradeMeta = GRADE_META[finalGrade];
    return (
      <div className="stationery-card p-6 sm:p-8 text-center space-y-5 max-w-xl mx-auto animate-pop">
        <div className="flex items-center justify-center gap-5">
          <div className="text-5xl sm:text-6xl">{battleState === 'won' ? '🏆' : '😵'}</div>
          <GradeStamp
            grade={finalGrade}
            size="xl"
            styleVariant={testKind === 'ai' ? 'ai' : 'classic'}
          />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-display font-bold">
            {battleState === 'won'
              ? isPlacementSkip
                ? `成功擊敗守關 Boss！第 ${chapter.order} 課已解鎖！`
                : `大勝利！評級【${finalGrade} · ${gradeMeta.label}】`
              : `挑戰失敗 · 評級【F · ${gradeMeta.label}】`}
          </h2>
          <div className="text-xs font-bold opacity-75">
            答啱 {correctCount} / {questions.length} 題（準確率 {accuracy}% · 錯 {wrongCount} 題）
          </div>
        </div>
        <p className="text-sm opacity-80">
          {battleState === 'won'
            ? testKind === 'milestone'
              ? `${gradeMeta.description} 階段綜合大考印章已蓋妥，獲得大考獎勵 XP！`
              : testKind === 'ai'
              ? `${gradeMeta.description} AI 挑戰獨立印章已蓋妥！（此項為可選加分挑戰，唔會影響主線 Boss 進度或單元總評）`
              : `${gradeMeta.description} 本項測驗印章已蓋妥！完成本課全部必考測驗即會自動計出單元總評印章並解鎖下一課。`
            : '所有心心已用完（評級 F），所有答錯嘅題目已收入錯題庫，溫完隨時再嚟重考拎 A+！'}
        </p>
        <button
          onClick={onExit}
          className="px-6 py-3 rounded-xl bg-vermilion-500 text-white font-bold shadow-arcade"
        >
          返回章節頁面
        </button>
      </div>
    );
  }

  return (
    <div className="stationery-card p-4 sm:p-6 md:p-10 min-h-[70vh] flex flex-col justify-between gap-5 sm:gap-6 animate-pop">
      {/* JRPG Battle Arena Header */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-ink-900 to-[#292038] text-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="text-4xl">{bossEmojiOverride ?? chapter.bossEmoji}</div>
            <div>
              <div className="text-xs font-bold text-amber-400 flex items-center gap-1">
                <Crown size={13} />{' '}
                {titleOverride
                  ? `${titleOverride}（${questions.length}回合）`
                  : isPlacementSkip
                  ? `跳級試煉 Boss（${questions.length}回合）`
                  : testKind === 'ai'
                  ? `✨ 第 ${chapter.order} 課 AI 情景挑戰（${questions.length}回合）`
                  : focus === 'vocab'
                  ? `第 ${chapter.order} 課全詞彙大考（共 ${questions.length} 詞）`
                  : focus === 'tense'
                  ? `第 ${chapter.order} 課時態與文法測驗（${questions.length}回合）`
                  : `第 ${chapter.order} 課 Boss 戰（${questions.length}回合）`}
              </div>
              <div className="font-display font-bold text-base">{bossNameOverride ?? chapter.bossName}</div>
            </div>
          </div>
          <div className="text-right text-xs font-bold space-y-1">
            <div className="text-rose-400 flex items-center justify-end gap-1">
              <Shield size={13} /> {'❤️'.repeat(playerHp)}
              {'🖤'.repeat(Math.max(0, maxHearts - playerHp))}
            </div>
            <div className="text-orange-400 flex items-center justify-end gap-1">
              <Flame size={13} /> 奧義條：{specialGauge}/3 {specialGauge >= 3 && '🔥READY!'}
            </div>
          </div>
        </div>

        {/* Boss HP Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-bold opacity-80">
            <span>
              進度：第 {idx + 1} / {questions.length} 回合（答啱 {correctCount}）
            </span>
            <span>BOSS HP {Math.round(bossHp)}%</span>
          </div>
          <div className="h-3 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300"
              style={{ width: `${Math.max(0, Math.min(100, bossHp))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Turn Prompt */}
      <div className="p-6 rounded-2xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 space-y-3 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold">
          <span className="px-2.5 py-0.5 rounded-full bg-indigojp-500/15 text-indigojp-600 dark:text-indigo-300">
            第 {idx + 1} / {questions.length} 回合
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
            {q.mode === 'audio' ? '🎧 聽力狙擊' : q.mode === 'typing' ? '✍️ 活用／拼寫必殺技' : '⚡ 速攻搶答'}
          </span>
        </div>

        <div className="text-lg sm:text-xl md:text-2xl font-bold font-jp break-words">{q.prompt}</div>
        {q.subPrompt && <div className="text-sm opacity-75">{q.subPrompt}</div>}
        {q.hintText && (
          <div>
            {showHint ? (
              <div className="inline-block px-3 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold font-jp animate-pop">
                💡 {q.hintText}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="px-3 py-1 rounded-xl border border-amber-400/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-500/20"
              >
                💡 需要提示？
              </button>
            )}
          </div>
        )}

        {/* Audio Controls: Relisten + Swap to Text Question */}
        {q.mode === 'audio' && q.audioText && (
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => speakJapanese(q.audioText!, progress.preferences.speechRate)}
              className="px-5 py-2.5 rounded-xl bg-indigojp-500 hover:bg-indigojp-600 text-white font-bold text-sm inline-flex items-center gap-2 shadow-arcade"
            >
              <Volume2 size={17} /> 重聽發音
            </button>
            {!turnResult && (
              <>
                <button
                  type="button"
                  onClick={handleReplaceListeningQuestion}
                  className="px-4 py-2.5 rounded-xl border border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold text-xs inline-flex items-center gap-1.5 hover:bg-amber-500/20"
                >
                  <RefreshCw size={14} /> 唔方便聽？換成文字題
                </button>
                <button
                  type="button"
                  onClick={handleDisableListeningForAll}
                  className="px-3.5 py-2.5 rounded-xl border border-washi-300 dark:border-ink-700 text-xs font-bold opacity-75 hover:opacity-100 inline-flex items-center gap-1"
                >
                  <VolumeX size={14} /> 之後全部改文字題
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Action Area: Typing OR Multiple Choice */}
      {q.mode === 'typing' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!typingVal.trim() || turnResult) return;
            const norm = normalizeJapaneseAnswer(typingVal);
            const ok =
              norm === normalizeJapaneseAnswer(q.expectedKana) ||
              (Boolean(q.expectedKanji) && norm === normalizeJapaneseAnswer(q.expectedKanji!));
            resolveTurn(ok, norm);
          }}
          className="space-y-3"
        >
          <input
            value={typingVal}
            onChange={(e) => setTypingVal(romajiToHiragana(e.target.value, false))}
            disabled={Boolean(turnResult)}
            placeholder="直打羅馬字（自動變平假名）出招..."
            autoFocus
            className="w-full px-4 py-4 rounded-xl border-2 border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-center font-jp text-2xl font-bold focus:outline-none focus:border-vermilion-500"
          />
          {!turnResult && (
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-vermilion-500 text-white font-bold shadow-arcade inline-flex items-center justify-center gap-2"
            >
              <Swords size={16} /> {specialGauge >= 3 ? '發動奧義・言葉斬！' : '攻擊！'}
            </button>
          )}
        </form>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3.5">
          {(q.choices ?? []).map((c, cIdx) => {
            const isAns = cIdx === q.answerIndex;
            let cls =
              'border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 hover:border-vermilion-500';
            if (turnResult) {
              cls = isAns
                ? 'border-matcha-500 bg-matcha-500/15 text-matcha-700 dark:text-matcha-300'
                : 'opacity-45 border-washi-200 dark:border-ink-700';
            }
            return (
              <button
                key={cIdx}
                disabled={Boolean(turnResult)}
                onClick={() => resolveTurn(isAns, c)}
                className={`p-5 rounded-2xl border-2 text-left font-jp text-lg font-bold transition-all ${cls}`}
              >
                {c}
              </button>
            );
          })}
        </div>
      )}

      {turnResult && (
        <div
          className={`p-4 rounded-2xl border space-y-3 animate-pop ${
            turnResult.correct
              ? 'bg-matcha-500/10 border-matcha-500/40'
              : 'bg-rose-500/10 border-rose-500/40'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-sm font-bold">
            <span>{turnResult.text}</span>
            <AudioButton text={q.expectedKana} size="sm" label="重聽" />
          </div>
          <button
            onClick={handleNextTurn}
            className="w-full py-3 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold text-sm inline-flex items-center justify-center gap-1.5"
          >
            <Sparkles size={15} /> 下一回合 →
          </button>
        </div>
      )}
    </div>
  );
};
