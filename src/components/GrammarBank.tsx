import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  CheckCircle2,
  RotateCcw,
  Search,
  Sparkles,
  Swords,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import {
  ALL_GRAMMAR_DRILLS,
  getChapterGrammarConcepts,
  GrammarConceptGroup,
  GrammarDrillItem,
} from '../data/grammarDrills';
import { DETAILED_TENSE_GUIDES } from '../data/tenseGuides';
import { CONJUGATION_FORM_LIST } from '../utils/conjugationEngine';
import { getRomajiKanaPreview } from '../utils/japaneseSearch';
import { speakJapanese } from '../utils/speech';
import { JLPTLevel } from '../types';
import { useApp } from '../context/AppContext';
import { AudioButton } from './AudioButton';
import { TenseGuideCard } from './TenseGuideCard';
import { GrammarSentenceAnimator } from './GrammarSentenceAnimator';

type BankTab = 'grammar' | 'tense-rules';

interface ActiveMiniDrill {
  title: string;
  items: Array<{
    drill: GrammarDrillItem;
    shuffledChoices: string[];
    answerIndex: number;
  }>;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function matchesTextQuery(haystack: string, rawQuery: string, kanaPreview: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const h = haystack.toLowerCase();
  if (h.includes(q)) return true;
  if (kanaPreview && h.includes(kanaPreview)) return true;
  return false;
}

export const GrammarBank: React.FC = () => {
  const { progress, addXp, addMistake } = useApp();

  const [bankTab, setBankTab] = useState<BankTab>('grammar');
  const [levelFilter, setLevelFilter] = useState<'ALL' | JLPTLevel>('ALL');
  const [chapterFilter, setChapterFilter] = useState<'ALL' | number>('ALL');
  const [search, setSearch] = useState('');

  // Quick Mini-Drill modal state
  const [activeDrill, setActiveDrill] = useState<ActiveMiniDrill | null>(null);
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillPicked, setDrillPicked] = useState<number | null>(null);
  const [drillCorrect, setDrillCorrect] = useState(0);

  const kanaPreview = useMemo(() => getRomajiKanaPreview(search), [search]);

  const grammarChapters = useMemo(() => {
    return CHAPTERS.filter((ch) => !ch.isVocabOnly);
  }, []);

  const filteredGrammarChapters = useMemo(() => {
    return grammarChapters
      .filter((ch) => {
        if (levelFilter !== 'ALL' && ch.level !== levelFilter) return false;
        if (chapterFilter !== 'ALL' && ch.order !== chapterFilter) return false;
        if (!search.trim()) return true;

        const concepts = getChapterGrammarConcepts(ch.order);
        const combined = [
          ch.title,
          ch.jpTitle,
          ch.subtitle,
          ...ch.grammarPoints.flatMap((gp) => [
            gp.title,
            gp.pattern,
            gp.explanation,
            gp.pitfall ?? '',
            ...gp.examples.flatMap((ex) => [ex.kanji, ex.hiragana, ex.cantonese]),
          ]),
          ...concepts.map((c) => c.label),
        ].join(' ');

        return matchesTextQuery(combined, search, kanaPreview);
      })
      .map((ch) => ({
        chapter: ch,
        concepts: getChapterGrammarConcepts(ch.order),
      }));
  }, [grammarChapters, levelFilter, chapterFilter, search, kanaPreview]);

  const filteredTenseForms = useMemo(() => {
    return CONJUGATION_FORM_LIST.filter((f) => {
      if (levelFilter !== 'ALL' && f.level !== levelFilter) return false;
      if (!search.trim()) return true;
      const guide = DETAILED_TENSE_GUIDES[f.key];
      const combined = [
        f.label,
        f.jpLabel,
        guide?.title ?? '',
        guide?.whenToUse ?? '',
        ...(guide?.groups.map((g) => `${g.groupName} ${g.rule}`) ?? []),
      ].join(' ');
      return matchesTextQuery(combined, search, kanaPreview);
    });
  }, [levelFilter, search, kanaPreview]);

  const totalGrammarConcepts = useMemo(() => {
    const ids = new Set(ALL_GRAMMAR_DRILLS.map((d) => d.conceptId));
    return ids.size;
  }, []);

  const startConceptDrill = (group: GrammarConceptGroup) => {
    const prepared = shuffle(group.items).map((drill) => {
      const correctText = drill.choices[drill.answerIndex];
      const shuffledChoices = shuffle(drill.choices);
      return {
        drill,
        shuffledChoices,
        answerIndex: shuffledChoices.indexOf(correctText),
      };
    });
    setActiveDrill({ title: group.label, items: prepared });
    setDrillIdx(0);
    setDrillPicked(null);
    setDrillCorrect(0);
  };

  const handleDrillPick = (choiceIdx: number) => {
    if (!activeDrill || drillPicked !== null) return;
    setDrillPicked(choiceIdx);
    const current = activeDrill.items[drillIdx];
    const ok = choiceIdx === current.answerIndex;
    if (ok) {
      setDrillCorrect((c) => c + 1);
      addXp(10, 1);
      if (progress.preferences.includeListening !== false) {
        speakJapanese(current.drill.audioText, progress.preferences.speechRate);
      }
    } else {
      const choiceAns = current.shuffledChoices[current.answerIndex];
      const isPureJp = /^[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAFー]+$/.test(choiceAns);
      addMistake({
        id: `gbank-${current.drill.id}`,
        kind: 'grammar',
        prompt: isPureJp
          ? current.drill.prompt
          : `請輸入此文法例句嘅平假名（${current.drill.conceptLabel}）：${current.drill.expectedKanji || ''}`,
        expected: isPureJp ? choiceAns : current.drill.expectedKana,
        expectedKanji: isPureJp ? choiceAns : current.drill.expectedKanji,
        lastUserAnswer: current.shuffledChoices[choiceIdx],
        reason: current.drill.explanation,
        vocabId: current.drill.id,
      });
    }
  };

  const handleDrillNext = () => {
    setDrillPicked(null);
    setDrillIdx((i) => i + 1);
  };

  return (
    <div className="space-y-6 animate-pop">
      {/* Header & Search Controls */}
      <div className="stationery-card p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <BookMarked className="text-indigojp-500" size={24} />
              N5 / N4 文法與時態總庫
            </h1>
            <p className="text-sm text-ink-700/80 dark:text-washi-300/80 mt-1">
              完整收錄 <strong>21 個文法章節</strong>、<strong>{totalGrammarConcepts} 個核心文法／助詞概念</strong>（共{' '}
              {ALL_GRAMMAR_DRILLS.length} 條即場練習題）及 <strong>22 種動詞／形容詞活用規則</strong>，支援羅馬字即時搜尋！
            </p>
          </div>

          <div className="flex gap-1.5 text-xs font-bold shrink-0">
            <button
              onClick={() => setBankTab('grammar')}
              className={`px-3.5 py-2 rounded-xl border transition-all ${
                bankTab === 'grammar'
                  ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 border-transparent'
                  : 'border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900'
              }`}
            >
              📚 文法與助詞句型
            </button>
            <button
              onClick={() => setBankTab('tense-rules')}
              className={`px-3.5 py-2 rounded-xl border transition-all ${
                bankTab === 'tense-rules'
                  ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 border-transparent'
                  : 'border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900'
              }`}
            >
              ⚡ 22 種活用變形表
            </button>
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 pt-2 border-t border-washi-200 dark:border-ink-700 text-xs">
          <div className="relative w-full sm:flex-1 min-w-0">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜尋文法／助詞／例句／羅馬字（例：souda、noni、比較、敬語）..."
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 focus:outline-none focus:border-vermilion-500"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {kanaPreview && (
            <span className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 font-jp font-bold self-center">
              假名搜尋：{kanaPreview}
            </span>
          )}

          <div className="flex gap-1.5">
            {(['ALL', 'N5', 'N4'] as const).map((lv) => (
              <button
                key={lv}
                onClick={() => {
                  setLevelFilter(lv);
                  setChapterFilter('ALL');
                }}
                className={`px-3 py-2 rounded-xl font-bold border ${
                  levelFilter === lv
                    ? 'bg-vermilion-500 text-white border-transparent'
                    : 'border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900'
                }`}
              >
                {lv === 'ALL' ? '全部級別' : `JLPT ${lv}`}
              </button>
            ))}
          </div>

          {bankTab === 'grammar' && (
            <select
              value={chapterFilter}
              onChange={(e) =>
                setChapterFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
              }
              className="w-full sm:w-auto max-w-full px-3 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 font-bold"
            >
              <option value="ALL">全部文法章節</option>
              {grammarChapters
                .filter((c) => levelFilter === 'ALL' || c.level === levelFilter)
                .map((c) => (
                  <option key={c.id} value={c.order}>
                    第 {c.order} 課（{c.level}）：{c.title}
                  </option>
                ))}
            </select>
          )}
        </div>
      </div>

      {/* TAB 1: Grammar & Particle Bank by Chapter */}
      {bankTab === 'grammar' && (
        <div className="space-y-4">
          {filteredGrammarChapters.length === 0 ? (
            <div className="stationery-card p-10 text-center space-y-2 opacity-75">
              <div className="text-3xl">🔍</div>
              <div className="font-bold">搵唔到符合「{search}」嘅文法項目</div>
              <div className="text-xs">試吓改用平假名、羅馬字（如 te、souda、nagara）或者切換級別！</div>
            </div>
          ) : (
            filteredGrammarChapters.map(({ chapter, concepts }) => (
              <div key={chapter.id} className="stationery-card p-5 md:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-washi-200 dark:border-ink-700">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-black px-2.5 py-0.5 rounded-full ${
                          chapter.level === 'N5'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                        }`}
                      >
                        第 {chapter.order} 課 · {chapter.level}
                      </span>
                      <span className="text-lg">{chapter.bossEmoji}</span>
                      <h2 className="font-display font-bold text-base md:text-lg">
                        {chapter.title}
                      </h2>
                    </div>
                    <div className="text-xs opacity-70 font-jp">{chapter.jpTitle}</div>
                  </div>
                </div>

                {/* Grammar Points */}
                <div className="grid md:grid-cols-2 gap-4">
                  {chapter.grammarPoints.map((gp) => (
                    <div
                      key={gp.id}
                      className="p-4 rounded-2xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 space-y-3"
                    >
                      <div className="font-bold text-sm text-ink-900 dark:text-washi-50">
                        {gp.title}
                      </div>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-ink-800 border border-washi-200 dark:border-ink-700 font-jp text-xs font-bold text-vermilion-600 dark:text-vermilion-500 break-words">
                        {gp.pattern}
                      </div>
                      <p className="text-xs leading-relaxed opacity-85">{gp.explanation}</p>

                      <GrammarSentenceAnimator grammarPoint={gp} />

                      {gp.pitfall && (
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                          <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                          <span>
                            <strong>常見陷阱：</strong>
                            {gp.pitfall}
                          </span>
                        </div>
                      )}

                      <div className="space-y-2 pt-1">
                        {gp.examples.map((ex, i) => (
                          <div
                            key={i}
                            className="p-2.5 rounded-xl bg-white/80 dark:bg-ink-800/80 border border-washi-200/80 dark:border-ink-700 flex items-start justify-between gap-2"
                          >
                            <div className="space-y-0.5 text-xs">
                              <div className="font-jp font-bold">{ex.kanji}</div>
                              <div className="font-jp text-[11px] opacity-65">{ex.hiragana}</div>
                              <div className="text-[11px] text-indigojp-600 dark:text-indigo-300 font-medium">
                                {ex.cantonese}
                              </div>
                            </div>
                            <AudioButton text={ex.hiragana} size="sm" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Instant Concept Mini-Drill Launchers */}
                {concepts.length > 0 && (
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold opacity-70 inline-flex items-center gap-1">
                      <Sparkles size={13} className="text-vermilion-500" /> 即場針對練習：
                    </span>
                    {concepts.map((c) => (
                      <button
                        key={c.conceptId}
                        onClick={() => startConceptDrill(c)}
                        className="px-3 py-1.5 rounded-xl bg-indigojp-500/10 hover:bg-indigojp-500 text-indigojp-700 dark:text-indigo-300 hover:text-white border border-indigojp-500/30 text-xs font-bold inline-flex items-center gap-1.5 transition-all"
                      >
                        <Swords size={12} />
                        {c.label}（{c.items.length}題）
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: All 22 Conjugation Guides */}
      {bankTab === 'tense-rules' && (
        <div className="space-y-4">
          {filteredTenseForms.length === 0 ? (
            <div className="stationery-card p-10 text-center opacity-75">
              搵唔到符合「{search}」嘅時態規則。
            </div>
          ) : (
            filteredTenseForms.map((f) => (
              <TenseGuideCard key={f.key} formKey={f.key} />
            ))
          )}
        </div>
      )}

      {/* Interactive Concept Mini-Drill Modal */}
      {activeDrill && (
        <div className="fixed inset-0 z-50 bg-ink-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="stationery-card max-w-2xl w-full p-6 md:p-7 space-y-5 animate-pop max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-washi-200 dark:border-ink-700">
              <div>
                <div className="text-[11px] font-bold text-indigojp-500">⚡ 文法庫即場特訓</div>
                <h3 className="font-display font-bold text-base md:text-lg">{activeDrill.title}</h3>
              </div>
              <button
                onClick={() => setActiveDrill(null)}
                className="p-2 rounded-xl hover:bg-washi-200 dark:hover:bg-ink-700"
              >
                <X size={18} />
              </button>
            </div>

            {drillIdx >= activeDrill.items.length ? (
              <div className="py-6 text-center space-y-4">
                <div className="text-4xl">🎯</div>
                <div className="text-xl font-display font-bold">
                  完成！答啱 {drillCorrect} / {activeDrill.items.length} 題
                </div>
                <p className="text-xs opacity-75">
                  答錯嘅題目已自動加入錯題庫，方便你隨時再清！
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      const reshuffled = shuffle(activeDrill.items).map((item) => {
                        const correctText = item.drill.choices[item.drill.answerIndex];
                        const sc = shuffle(item.drill.choices);
                        return { drill: item.drill, shuffledChoices: sc, answerIndex: sc.indexOf(correctText) };
                      });
                      setActiveDrill({ ...activeDrill, items: reshuffled });
                      setDrillIdx(0);
                      setDrillPicked(null);
                      setDrillCorrect(0);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-vermilion-500 text-white font-bold text-sm inline-flex items-center gap-1.5"
                  >
                    <RotateCcw size={15} /> 隨機重練一次
                  </button>
                  <button
                    onClick={() => setActiveDrill(null)}
                    className="px-5 py-2.5 rounded-xl border border-washi-300 dark:border-ink-700 font-bold text-sm"
                  >
                    返回文法庫
                  </button>
                </div>
              </div>
            ) : (
              (() => {
                const current = activeDrill.items[drillIdx];
                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs font-bold opacity-75">
                      <span>
                        第 {drillIdx + 1} / {activeDrill.items.length} 題
                      </span>
                      <span>已答啱：{drillCorrect}</span>
                    </div>

                    <div className="p-5 rounded-2xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 text-center space-y-2">
                      <div className="text-lg md:text-xl font-bold font-jp">
                        {current.drill.prompt}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {current.shuffledChoices.map((choice, cIdx) => {
                        const isAns = cIdx === current.answerIndex;
                        const isPicked = drillPicked === cIdx;
                        let cls =
                          'border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 hover:border-vermilion-500';
                        if (drillPicked !== null) {
                          if (isAns)
                            cls =
                              'border-matcha-500 bg-matcha-500/15 text-matcha-700 dark:text-matcha-300';
                          else if (isPicked)
                            cls = 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300';
                          else cls = 'opacity-45 border-washi-200 dark:border-ink-700';
                        }
                        return (
                          <button
                            key={cIdx}
                            disabled={drillPicked !== null}
                            onClick={() => handleDrillPick(cIdx)}
                            className={`p-3.5 rounded-2xl border-2 text-left font-jp font-bold text-sm transition-all ${cls}`}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>

                    {drillPicked !== null && (
                      <div
                        className={`p-4 rounded-2xl border text-xs space-y-2 animate-pop ${
                          drillPicked === current.answerIndex
                            ? 'bg-matcha-500/10 border-matcha-500/40'
                            : 'bg-rose-500/10 border-rose-500/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold flex items-center gap-1.5">
                            {drillPicked === current.answerIndex ? (
                              <>
                                <CheckCircle2 size={15} className="text-matcha-600" /> 答啱！（+10 XP）
                              </>
                            ) : (
                              <>
                                <XCircle size={15} className="text-rose-500" /> 正確答案：
                                {current.shuffledChoices[current.answerIndex]}
                              </>
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              speakJapanese(current.drill.audioText, progress.preferences.speechRate)
                            }
                            className="px-2.5 py-1 rounded-lg bg-indigojp-500/15 text-indigojp-600 dark:text-indigo-300 font-bold inline-flex items-center gap-1"
                          >
                            <Volume2 size={13} /> 聽例句
                          </button>
                        </div>
                        <p className="opacity-90 leading-relaxed">{current.drill.explanation}</p>
                        <button
                          onClick={handleDrillNext}
                          className="w-full py-2.5 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold text-sm mt-1"
                        >
                          {drillIdx + 1 >= activeDrill.items.length ? '睇結果 →' : '下一題 →'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}
    </div>
  );
};
