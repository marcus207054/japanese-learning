import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Flame,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { ALL_VOCAB } from '../data';
import { JLPTLevel, PartOfSpeech, VocabItem } from '../types';
import {
  getAllConjugations,
  isConjugatable,
  posBadgeLabel,
} from '../utils/conjugationEngine';
import { getMasteryRank } from '../utils/srsEngine';
import { useApp } from '../context/AppContext';
import { AudioButton } from './AudioButton';
import { getRomajiKanaPreview, matchesVocabSearch } from '../utils/japaneseSearch';

const PAGE_SIZE = 40;

export const VocabExplorer: React.FC = () => {
  const { progress, updatePreferences, recordSRSReview, addXp, addMistake } = useApp();
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | JLPTLevel>('ALL');
  const [posFilter, setPosFilter] = useState<'ALL' | PartOfSpeech>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(ALL_VOCAB[0]?.id ?? null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // SRS Sprint state
  const [sprintOpen, setSprintOpen] = useState(false);
  const [sprintQueue, setSprintQueue] = useState<VocabItem[]>([]);
  const [sprintIndex, setSprintIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [sprintCombo, setSprintCombo] = useState(0);

  const kanaPreview = useMemo(() => getRomajiKanaPreview(search), [search]);

  const filtered = useMemo(() => {
    return ALL_VOCAB.filter((w) => {
      if (levelFilter !== 'ALL' && w.level !== levelFilter) return false;
      if (posFilter !== 'ALL' && w.pos !== posFilter) return false;
      return matchesVocabSearch(w, search);
    });
  }, [search, levelFilter, posFilter]);

  const displayed = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  const startSrsSprint = () => {
    const pool = [...filtered].sort(() => Math.random() - 0.5).slice(0, 15);
    if (pool.length === 0) return;
    setSprintQueue(pool);
    setSprintIndex(0);
    setRevealed(false);
    setSprintCombo(0);
    setSprintOpen(true);
  };

  const handleSrsGrade = (quality: 1 | 4 | 5) => {
    const word = sprintQueue[sprintIndex];
    if (!word) return;
    const correct = quality >= 4;
    recordSRSReview(word.id, correct, quality);
    if (correct) {
      const nextCombo = sprintCombo + 1;
      setSprintCombo(nextCombo);
      addXp(10 + Math.min(nextCombo, 8) * 2, nextCombo);
    } else {
      setSprintCombo(0);
      addMistake({
        id: `vocab-${word.id}`,
        kind: 'vocab',
        prompt: `「${word.meaning}」嘅日文平假名係咩？`,
        expected: word.hiragana,
        expectedKanji: word.kanji,
        reason: `${word.kanji} 讀做「${word.hiragana}」，廣東話解「${word.meaning}」。`,
        vocabId: word.id,
      });
    }

    if (sprintIndex + 1 < sprintQueue.length) {
      setSprintIndex((i) => i + 1);
      setRevealed(false);
    } else {
      setSprintOpen(false);
    }
  };

  const showFurigana = progress.preferences.showFurigana;

  return (
    <div className="space-y-6 animate-pop">
      <div className="stationery-card p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <BookOpen className="text-indigojp-500" size={24} />
              N5 &amp; N4 完整詞庫與 22 種活用表
            </h1>
            <p className="text-sm text-ink-700/80 dark:text-washi-300/80 mt-1">
              共收錄 <strong>{ALL_VOCAB.length} 個 N5＋N4 核心詞彙</strong> — 每張卡都有漢字、完整平假名、廣東話解釋、例句朗讀，同埋全 22 種動詞／形容詞彩色活用表！
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => updatePreferences({ showFurigana: !showFurigana })}
              className="px-3.5 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 text-xs font-bold flex items-center gap-1.5 hover:border-vermilion-500"
            >
              {showFurigana ? <Eye size={14} /> : <EyeOff size={14} />}
              振假名：{showFurigana ? '開' : '關'}
            </button>
            <button
              onClick={startSrsSprint}
              disabled={filtered.length === 0}
              className="px-4 py-2 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-arcade disabled:opacity-50"
            >
              <Sparkles size={14} />
              SRS 主動回憶抽考 ({Math.min(15, filtered.length)})
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-washi-200 dark:border-ink-700">
          <div className="relative w-full sm:flex-1 min-w-0">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="搜尋漢字、平假名、廣東話，或直打羅馬字（如 a, no, su, tabe）..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 text-sm focus:outline-none focus:border-vermilion-500"
            />
            {kanaPreview && (
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-jp font-bold px-2 py-0.5 rounded-lg bg-vermilion-500/15 text-vermilion-600 dark:text-vermilion-400">
                → {kanaPreview}
              </span>
            )}
          </div>

          <div className="flex gap-1.5">
            {([
              { id: 'ALL', label: '全部' },
              { id: 'N5', label: 'N5' },
              { id: 'N4', label: 'N4' },
            ] as const).map((lvl) => (
              <button
                key={lvl.id}
                onClick={() => {
                  setLevelFilter(lvl.id);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  levelFilter === lvl.id
                    ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 border-transparent'
                    : 'border-washi-200 dark:border-ink-700'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>

          <select
            value={posFilter}
            onChange={(e) => {
              setPosFilter(e.target.value as 'ALL' | PartOfSpeech);
              setVisibleCount(PAGE_SIZE);
            }}
            className="px-3 py-1.5 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 text-xs font-bold"
          >
            <option value="ALL">所有詞性</option>
            <option value="godan">五段動詞 (う)</option>
            <option value="ichidan">一段動詞 (る)</option>
            <option value="irregular">不規則動詞</option>
            <option value="i-adj">い形容詞</option>
            <option value="na-adj">な形容詞</option>
            <option value="noun">名詞</option>
            <option value="adverb">副詞</option>
            <option value="expression">常用表達</option>
          </select>

          <span className="text-xs font-semibold opacity-70 ml-auto">
            搵到 {filtered.length} 個詞彙
          </span>
        </div>
      </div>

      {/* Vocab Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {displayed.map((word) => {
          const badge = posBadgeLabel(word.pos);
          const mastery = getMasteryRank(progress.srsCards[word.id]);
          const conjugatable = isConjugatable(word.pos);
          const isExpanded = expandedId === word.id;
          const conjugations = isExpanded && conjugatable ? getAllConjugations(word) : [];

          return (
            <div
              key={word.id}
              className={`stationery-card p-5 space-y-3 transition-all ${
                isExpanded ? 'md:col-span-2 ring-2 ring-vermilion-500/30' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        word.level === 'N5'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                      }`}
                    >
                      {word.level}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.colorClass}`}>
                      {badge.label}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${mastery.colorClass}`}>
                      熟練度：{mastery.label}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-3 pt-1 flex-wrap">
                    {showFurigana && word.kanji !== word.hiragana ? (
                      <ruby className="font-jp font-black text-2xl md:text-3xl">
                        {word.kanji}
                        <rt className="text-xs font-medium text-vermilion-500">{word.hiragana}</rt>
                      </ruby>
                    ) : (
                      <span className="font-jp font-black text-2xl md:text-3xl">{word.kanji}</span>
                    )}
                    <span className="font-jp text-sm font-semibold px-2.5 py-0.5 rounded-lg bg-washi-100 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 text-ink-700 dark:text-washi-200">
                      {word.hiragana}
                    </span>
                  </div>
                  <div className="text-base font-bold text-ink-900 dark:text-washi-50">
                    {word.meaning}
                  </div>
                </div>

                <AudioButton text={word.hiragana} size="md" label="讀音" />
              </div>

              {/* Example Sentence */}
              <div className="p-3.5 rounded-xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="font-jp font-bold text-sm">{word.example.kanji}</div>
                    <div className="font-jp text-xs text-vermilion-600 dark:text-vermilion-500">
                      {word.example.hiragana}
                    </div>
                    <div className="text-xs opacity-85">{word.example.cantonese}</div>
                  </div>
                  <AudioButton text={word.example.kanji} size="sm" />
                </div>
              </div>

              {conjugatable && (
                <div>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : word.id)}
                    className="w-full py-2 px-3 rounded-xl bg-washi-100 dark:bg-ink-900 hover:bg-washi-200/70 dark:hover:bg-ink-700 text-xs font-bold flex items-center justify-between transition-colors"
                  >
                    <span>
                      {isExpanded
                        ? '收起活用變化表'
                        : `展開完整活用變化表（${word.pos === 'i-adj' || word.pos === 'na-adj' ? '11' : '22'} 種時態）`}
                    </span>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  {isExpanded && (
                    <div className="mt-3 overflow-x-auto rounded-xl border border-washi-200 dark:border-ink-700">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-washi-100 dark:bg-ink-900 border-b border-washi-200 dark:border-ink-700">
                          <tr>
                            <th className="p-2.5 font-bold">活用形</th>
                            <th className="p-2.5 font-bold">漢字（詞幹＋詞尾）</th>
                            <th className="p-2.5 font-bold">完整平假名</th>
                            <th className="p-2.5 font-bold hidden sm:table-cell">變化規則（廣東話）</th>
                            <th className="p-2.5 text-right">朗讀</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-washi-200 dark:divide-ink-700">
                          {conjugations.map((c) => (
                            <tr key={c.key} className="hover:bg-washi-50 dark:hover:bg-ink-900/60">
                              <td className="p-2.5">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                                      c.level === 'N5'
                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                                    }`}
                                  >
                                    {c.level}
                                  </span>
                                  <span className="font-bold">{c.label}</span>
                                </div>
                              </td>
                              <td className="p-2.5 font-jp text-sm font-bold">
                                <span className="text-indigojp-600 dark:text-indigo-300">{c.stemKanji}</span>
                                <span className="text-vermilion-500 underline decoration-vermilion-500/40 decoration-2 underline-offset-2">
                                  {c.endingKanji}
                                </span>
                              </td>
                              <td className="p-2.5 font-jp text-sm">
                                <span className="opacity-80">{c.stemKana}</span>
                                <span className="font-bold text-vermilion-500">{c.endingKana}</span>
                              </td>
                              <td className="p-2.5 text-[11px] opacity-80 hidden sm:table-cell max-w-xs">
                                {c.explanation}
                              </td>
                              <td className="p-2.5 text-right">
                                <AudioButton text={c.fullKana} size="sm" />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pagination Load More */}
      {visibleCount < filtered.length && (
        <div className="text-center pt-2">
          <button
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="px-6 py-2.5 rounded-xl bg-washi-100 dark:bg-ink-800 border border-washi-200 dark:border-ink-700 hover:border-vermilion-500 font-bold text-sm"
          >
            載入更多詞彙（仲有 {filtered.length - visibleCount} 個）
          </button>
        </div>
      )}

      {/* SRS Sprint Modal */}
      {sprintOpen && sprintQueue[sprintIndex] && (
        <div className="fixed inset-0 z-50 bg-ink-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="stationery-card max-w-lg w-full p-6 space-y-5 relative animate-pop">
            <button
              onClick={() => setSprintOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-washi-100 dark:hover:bg-ink-700"
            >
              <X size={18} />
            </button>

            <div className="flex items-center justify-between text-xs font-bold pr-8">
              <span>
                SRS 主動回憶 · {sprintIndex + 1} / {sprintQueue.length}
              </span>
              <span className="flex items-center gap-1 text-orange-500">
                <Flame size={14} /> 連擊 {sprintCombo}x
              </span>
            </div>

            {(() => {
              const w = sprintQueue[sprintIndex];
              return (
                <div className="space-y-4 text-center">
                  <div className="p-8 rounded-2xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700">
                    <div className="text-xs font-bold opacity-60 mb-2">
                      試下諗下呢個詞嘅讀音同廣東話意思
                    </div>
                    <div className="text-5xl font-jp font-black">{w.kanji}</div>
                    <div className="mt-3">
                      <AudioButton text={w.hiragana} size="sm" label="聽發音提示" />
                    </div>
                  </div>

                  {!revealed ? (
                    <button
                      onClick={() => setRevealed(true)}
                      className="w-full py-3.5 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold"
                    >
                      揭開答案
                    </button>
                  ) : (
                    <div className="space-y-4 animate-pop">
                      <div className="p-4 rounded-2xl bg-washi-100 dark:bg-ink-900 space-y-1">
                        <div className="font-jp text-xl font-bold text-vermilion-500">
                          {w.hiragana}
                        </div>
                        <div className="font-bold text-lg">{w.meaning}</div>
                        <div className="text-xs font-jp opacity-80 pt-1">
                          {w.example.kanji}（{w.example.cantonese}）
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => handleSrsGrade(1)}
                          className="py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 font-bold text-xs"
                        >
                          唔記得（6小時）
                        </button>
                        <button
                          onClick={() => handleSrsGrade(4)}
                          className="py-2.5 rounded-xl bg-indigojp-500 hover:bg-indigojp-600 text-white font-bold text-xs"
                        >
                          諗到（SM-2）
                        </button>
                        <button
                          onClick={() => handleSrsGrade(5)}
                          className="py-2.5 rounded-xl bg-matcha-500 hover:bg-matcha-600 text-white font-bold text-xs"
                        >
                          勁熟（+XP）
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
