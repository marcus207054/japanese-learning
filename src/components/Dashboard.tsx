import React from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  GraduationCap,
  Grid,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { AppView } from '../types';
import { useApp } from '../context/AppContext';
import { ALL_VOCAB, CHAPTERS, getCurriculumStats } from '../data';
import { getDailyMissions } from '../data/dailyMissions';
import { getPlayerRank, isCardDue } from '../utils/srsEngine';

interface DashboardProps {
  onNavigate: (view: AppView) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { progress, claimDailyMission } = useApp();
  const stats = getCurriculumStats();
  const rank = getPlayerRank(progress.xp);
  const missions = getDailyMissions(progress.daily.dateKey);

  const mistakeCount = Object.keys(progress.mistakeBank).length;
  const dueSrsCount = Object.values(progress.srsCards).filter((c) => isCardDue(c)).length;
  const masteredCount = Object.values(progress.srsCards).filter((c) => c.repetitions >= 2).length;

  return (
    <div className="space-y-6 animate-pop">
      {/* Hero Banner */}
      <section className="stationery-card p-6 md:p-8 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 text-[140px] font-jp font-black text-vermilion-500/5 select-none pointer-events-none">
          道場
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-vermilion-500/10 text-vermilion-600 dark:text-vermilion-500 text-xs font-bold">
              <Sparkles size={14} />
              Lv.{rank.level}/{rank.maxLevel} · {rank.title}（{rank.jpTitle}）
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight">
              歡迎返嚟 <span className="text-vermilion-500">言葉道場</span>！
            </h1>
            <p className="text-sm text-ink-700 dark:text-washi-300">
              專為剛學完 50音、目標直衝 JLPT N4 嘅香港／廣東話學員打造：內建完整 <strong>{ALL_VOCAB.length} 個 N5＋N4 核心詞彙</strong>、<strong>{stats.totalFormCount} 種動詞／形容詞活用形</strong>，加埋官方規格模擬試！
            </p>

            {/* XP Bar */}
            <div className="pt-2 max-w-md">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span>{progress.xp} XP</span>
                <span className="opacity-70">下一個段位：{rank.nextLevelXp} XP</span>
              </div>
              <div className="h-3 rounded-full bg-washi-200 dark:bg-ink-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-vermilion-500 to-amber-500 rounded-full transition-all duration-700 xp-bar-shine"
                  style={{ width: `${rank.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Stat Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 gap-3 shrink-0">
            <div className="p-3.5 rounded-2xl bg-washi-100 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 hover-lift">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-600 dark:text-orange-400">
                <Flame size={15} className="animate-float" /> 連續打卡
              </div>
              <div className="text-2xl font-display font-bold mt-0.5">{progress.streak}日</div>
              <div className="text-[11px] opacity-70 flex items-center gap-1 mt-0.5">
                <Shield size={11} className="text-cyan-500" /> {progress.streakFreezes} 張護盾
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-washi-100 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 hover-lift">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigojp-600 dark:text-indigo-400">
                <Trophy size={15} /> 最高連擊
              </div>
              <div className="text-2xl font-display font-bold mt-0.5">{progress.bestCombo}x</div>
              <div className="text-[11px] opacity-70 mt-0.5">{masteredCount} 個熟手詞彙</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-washi-100 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 hover-lift">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-matcha-600 dark:text-matcha-500">
                <Compass size={15} /> 通關單元
              </div>
              <div className="text-2xl font-display font-bold mt-0.5">
                {progress.completedBossUnitIds.length}/{CHAPTERS.length}
              </div>
              <div className="text-[11px] opacity-70 mt-0.5">已擊敗 Boss</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-washi-100 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 hover-lift">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                <ShieldAlert size={15} /> 錯題庫
              </div>
              <div className="text-2xl font-display font-bold mt-0.5">{mistakeCount}</div>
              <div className="text-[11px] opacity-70 mt-0.5">{dueSrsCount} 張 SRS 到期</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-column Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Daily Missions Board */}
        <section className="lg:col-span-2 stationery-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-display font-bold flex items-center gap-2">
                <Award className="text-vermilion-500" size={20} />
                每日任務佈告欄
              </h2>
              <p className="text-xs text-ink-700/70 dark:text-washi-300/70">
                每日零點更新 · 完成任務拎額外 XP 同連勝保護盾
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-washi-100 dark:bg-ink-900 border border-washi-200 dark:border-ink-700">
              已領取 {progress.daily.claimedMissionIds.length}/{missions.length}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {missions.map((mission) => {
              const current = progress.daily[mission.metric] ?? 0;
              const pct = Math.min(100, Math.round((current / mission.target) * 100));
              const done = current >= mission.target;
              const claimed = progress.daily.claimedMissionIds.includes(mission.id);

              return (
                <div
                  key={mission.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    claimed
                      ? 'bg-matcha-500/5 border-matcha-500/30 opacity-80'
                      : done
                      ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-400 dark:border-amber-600'
                      : 'bg-washi-50 dark:bg-ink-900 border-washi-200 dark:border-ink-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm">{mission.title}</div>
                      <div className="text-xs opacity-75 mt-0.5">{mission.description}</div>
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigojp-500/15 text-indigojp-600 dark:text-indigo-300 shrink-0">
                      +{mission.xpReward} XP
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-semibold mb-1">
                      <span>
                        {Math.min(current, mission.target)} / {mission.target}
                      </span>
                      {mission.grantsStreakFreeze && (
                        <span className="text-cyan-600 dark:text-cyan-400">+1 連勝護盾</span>
                      )}
                    </div>
                    <div className="h-2 rounded-full bg-washi-200 dark:bg-ink-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          claimed || done ? 'bg-matcha-500' : 'bg-vermilion-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {done && !claimed && (
                    <button
                      onClick={() => claimDailyMission(mission.id)}
                      className="mt-3 w-full py-1.5 rounded-xl bg-vermilion-500 hover:bg-vermilion-600 text-white text-xs font-bold shadow-arcade"
                    >
                      領取獎勵！
                    </button>
                  )}
                  {claimed && (
                    <div className="mt-2.5 flex items-center gap-1 text-xs font-bold text-matcha-600 dark:text-matcha-500">
                      <CheckCircle2 size={14} /> 已領取
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Curriculum Scope Card */}
        <section className="stationery-card p-6 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-lg font-display font-bold flex items-center gap-2">
              <BookOpen className="text-indigojp-500" size={20} />
              收錄詞庫與時態總覽
            </h2>
            <p className="text-xs opacity-70 mt-0.5">
              全廣東話解釋＋程式動態動詞／形容詞活用引擎
            </p>

            <div className="mt-4 space-y-3 text-sm">
              <div className="p-3 rounded-xl bg-washi-100 dark:bg-ink-900 border border-washi-200 dark:border-ink-700">
                <div className="flex justify-between font-bold">
                  <span className="text-emerald-600 dark:text-emerald-400">JLPT N5 完整範圍</span>
                  <span>{stats.n5WordCount} 詞 · {stats.n5FormCount} 種時態</span>
                </div>
                <p className="text-xs opacity-75 mt-1">
                  {stats.n5UnitCount} 個單元（{stats.n5ConjugatableCount} 個可活用動詞／形容詞）＋ 官方規格 {stats.n5MockQuestions} 題模擬試。
                </p>
              </div>

              <div className="p-3 rounded-xl bg-washi-100 dark:bg-ink-900 border border-washi-200 dark:border-ink-700">
                <div className="flex justify-between font-bold">
                  <span className="text-violet-600 dark:text-violet-400">JLPT N4 完整範圍</span>
                  <span>{stats.n4WordCount} 詞 · +{stats.n4FormCount} 種時態</span>
                </div>
                <p className="text-xs opacity-75 mt-1">
                  {stats.n4UnitCount} 個單元（{stats.n4ConjugatableCount} 個可活用動詞／形容詞）＋ 官方規格 {stats.n4MockQuestions} 題模擬試。
                </p>
              </div>

              <div className="p-3 rounded-xl bg-washi-100 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 flex justify-between items-center text-xs font-semibold">
                <span>系統總計</span>
                <span className="font-bold text-vermilion-500">
                  {stats.totalKana} 假名 · {ALL_VOCAB.length} 詞彙 · {stats.totalFormCount} 種活用
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('path')}
            className="w-full py-2.5 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold text-sm hover:opacity-90 transition-opacity"
          >
            繼續學習路線 →
          </button>
        </section>
      </div>

      {/* Quick Jump Grid */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            view: 'kana' as AppView,
            title: '50音極速道場',
            desc: '互動平假名／片假名發音表 ＋ 60秒限時反應挑戰賽。',
            icon: <Grid size={22} />,
            accent: 'text-orange-500 bg-orange-500/10',
          },
          {
            view: 'conjugation' as AppView,
            title: '22種時態活用道場',
            desc: '免切換輸入法！直打羅馬字自動變平假名，狂練 N5–N4 全時態。',
            icon: <Swords size={22} />,
            accent: 'text-vermilion-500 bg-vermilion-500/10',
          },
          {
            view: 'mistakes' as AppView,
            title: `錯題庫復仇戰 (${mistakeCount})`,
            desc: '自動收集答錯嘅詞彙同活用，復仇清零即拎額外 XP！',
            icon: <ShieldAlert size={22} />,
            accent: 'text-rose-500 bg-rose-500/10',
          },
          {
            view: 'jlpt' as AppView,
            title: 'JLPT 官方規格模擬試',
            desc: '完整 N5（89題）同 N4（98題）限時實戰，含★排序、讀解同聽解！',
            icon: <GraduationCap size={22} />,
            accent: 'text-indigojp-500 bg-indigojp-500/10',
          },
        ].map((card) => (
          <button
            key={card.view}
            onClick={() => onNavigate(card.view)}
            className="stationery-card p-5 text-left hover:border-vermilion-500 hover:-translate-y-0.5 transition-all group"
          >
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.accent} mb-3`}>
              {card.icon}
            </div>
            <div className="font-display font-bold text-base group-hover:text-vermilion-500 transition-colors">
              {card.title}
            </div>
            <p className="text-xs text-ink-700/80 dark:text-washi-300/80 mt-1">{card.desc}</p>
          </button>
        ))}
      </section>
    </div>
  );
};
