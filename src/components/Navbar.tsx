import React, { useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Cloud,
  CloudOff,
  Compass,
  Flame,
  GraduationCap,
  Grid,
  Headphones,
  LayoutDashboard,
  LogIn,
  LogOut,
  Moon,
  ShieldAlert,
  Sparkles,
  Sun,
  Swords,
  Volume2,
  X,
} from 'lucide-react';
import { AppView } from '../types';
import { useApp } from '../context/AppContext';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeView, onNavigate }) => {
  const {
    progress,
    user,
    isFirebaseConfigured,
    syncStatus,
    authError,
    clearAuthError,
    loginWithGoogle,
    logout,
    updatePreferences,
  } = useApp();

  const [showAuthModal, setShowAuthModal] = useState(false);

  const mistakeCount = Object.keys(progress.mistakeBank).length;

  const navItems: Array<{ id: AppView; label: string; shortLabel: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'dashboard', label: '道場主頁', shortLabel: '主頁', icon: <LayoutDashboard size={15} /> },
    { id: 'kana', label: '50音道場', shortLabel: '50音', icon: <Grid size={15} /> },
    { id: 'path', label: '學習路線', shortLabel: '路線', icon: <Compass size={15} /> },
    { id: 'vocab', label: 'N5/N4詞庫', shortLabel: '詞庫', icon: <BookOpen size={15} /> },
    { id: 'grammar', label: 'N5/N4文法庫', shortLabel: '文法庫', icon: <BookMarked size={15} /> },
    { id: 'conjugation', label: '活用道場', shortLabel: '活用', icon: <Swords size={15} /> },
    { id: 'mistakes', label: '錯題庫', shortLabel: '錯題', icon: <ShieldAlert size={15} />, badge: mistakeCount },
    { id: 'jlpt', label: 'JLPT模擬試', shortLabel: '模擬試', icon: <GraduationCap size={15} /> },
  ];

  const toggleSpeed = () => {
    updatePreferences({
      speechRate: progress.preferences.speechRate === 1.0 ? 0.75 : 1.0,
    });
  };

  return (
    <>
      <header className="sticky top-0 z-30 backdrop-blur-md bg-washi-50/95 dark:bg-ink-900/95 border-b border-washi-200 dark:border-ink-700">
        {/* Row 1: Brand Logo + Right Status & Quick Controls (Zero Overlap at any width) */}
        <div className="max-w-7xl mx-auto px-2.5 sm:px-4 h-14 flex items-center justify-between gap-2">
          {/* Logo */}
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 text-left group shrink-0 min-w-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-vermilion-500 text-white flex items-center justify-center font-jp font-black text-base sm:text-lg shadow-arcade group-hover:scale-105 transition-transform shrink-0">
              言
            </div>
            <div className="leading-tight min-w-0">
              <div className="font-display font-bold text-sm sm:text-base tracking-tight flex items-center gap-1.5 whitespace-nowrap">
                言葉道場
                <span className="hidden sm:inline text-[10px] font-bold px-1.5 py-0.5 rounded bg-vermilion-500/15 text-vermilion-600 dark:text-vermilion-500">
                  廣東話版
                </span>
              </div>
              <div className="hidden sm:block text-[11px] text-ink-700/70 dark:text-washi-300/70 font-jp whitespace-nowrap">
                ことば道場 · 50音→N4
              </div>
            </div>
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-washi-100 dark:bg-ink-800 border border-washi-200 dark:border-ink-700 text-xs font-bold">
              <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400" title="連續學習日數">
                <Flame size={15} />
                {progress.streak}日
              </span>
              <span className="text-washi-300 dark:text-ink-700">|</span>
              <span className="flex items-center gap-1 text-indigojp-600 dark:text-indigo-400" title="總經驗值">
                <Sparkles size={14} />
                {progress.xp} XP
              </span>
            </div>

            <button
              onClick={() =>
                updatePreferences({
                  includeListening: progress.preferences.includeListening === false ? true : false,
                })
              }
              title="開關聽力題目（關閉後測驗與練習會自動用文字題取代聽力題）"
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 transition-colors ${
                progress.preferences.includeListening === false
                  ? 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  : 'border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-800 hover:border-vermilion-500'
              }`}
            >
              <Headphones size={14} />
              <span className="hidden sm:inline">
                {progress.preferences.includeListening === false ? '聽力關' : '聽力開'}
              </span>
            </button>

            <button
              onClick={toggleSpeed}
              title="切換日文朗讀語速（0.75x 慢速 / 1.0x 正常）"
              className="px-2 sm:px-2.5 py-1.5 rounded-xl border border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs font-bold flex items-center gap-1 hover:border-vermilion-500 transition-colors"
            >
              <Volume2 size={14} className="text-vermilion-500" />
              <span className="sm:hidden">
                {progress.preferences.speechRate === 0.75 ? '0.75x' : '1.0x'}
              </span>
              <span className="hidden sm:inline">
                {progress.preferences.speechRate === 0.75 ? '0.75x 慢' : '1.0x 正常'}
              </span>
            </button>

            <button
              onClick={() => updatePreferences({ darkMode: !progress.preferences.darkMode })}
              title="切換淺色／深色模式"
              className="p-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-800 hover:border-vermilion-500 transition-colors"
            >
              {progress.preferences.darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              onClick={() => setShowAuthModal(true)}
              className="px-3 py-1.5 rounded-xl border border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-800 hover:border-indigojp-500 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {user ? (
                <>
                  <Cloud size={15} className="text-matcha-500" />
                  <span className="hidden md:inline max-w-[100px] truncate">
                    {user.displayName?.split(' ')[0] || '已同步'}
                  </span>
                </>
              ) : (
                <>
                  <CloudOff size={15} className="text-amber-500" />
                  <span className="hidden md:inline">訪客模式</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Row 2: Desktop Single-Row Nav + Mobile 4x2 Zero-Scroll Grid */}
        <nav className="border-t border-washi-200/80 dark:border-ink-700/80 bg-washi-100/60 dark:bg-ink-900/60">
          {/* Mobile (< md): 4-col x 2-row compact grid — ZERO horizontal scroll! */}
          <div className="md:hidden grid grid-cols-4 gap-1 px-2 py-1.5">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`relative px-1.5 py-1.5 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all ${
                    active
                      ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 shadow-sm'
                      : 'text-ink-700 dark:text-washi-200 bg-white/70 dark:bg-ink-800/70'
                  }`}
                >
                  {item.icon}
                  <span className="truncate max-w-full leading-tight">{item.shortLabel}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute top-0.5 right-1 px-1 py-0 text-[9px] font-black rounded-full bg-vermilion-500 text-white leading-tight">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tablet & Desktop (md+): Clean wrapped/centered bar — ZERO horizontal scroll! */}
          <div className="hidden md:flex max-w-7xl mx-auto px-4 py-1.5 flex-wrap items-center justify-center gap-1.5">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 shadow-sm'
                      : 'text-ink-700 dark:text-washi-200 hover:bg-washi-200/80 dark:hover:bg-ink-800'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-vermilion-500 text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Account & Cloud Sync Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-ink-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="stationery-card max-w-md w-full p-6 relative animate-pop">
            <button
              onClick={() => {
                setShowAuthModal(false);
                clearAuthError();
              }}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-washi-100 dark:hover:bg-ink-700"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold flex items-center gap-2">
              {user ? <Cloud className="text-matcha-500" size={20} /> : <CloudOff className="text-amber-500" size={20} />}
              Google 帳號與雲端同步
            </h3>

            {user ? (
              <div className="mt-4 space-y-4">
                <div className="p-3.5 rounded-xl bg-matcha-500/10 border border-matcha-500/30 text-sm">
                  <div className="font-bold">{user.displayName || 'Google 學員'}</div>
                  <div className="text-xs opacity-75">{user.email}</div>
                  <div className="mt-2 text-xs font-semibold text-matcha-600 dark:text-matcha-500">
                    Cloud Firestore 狀態：{syncStatus === 'syncing' ? '同步緊...' : syncStatus === 'synced' ? '已跨裝置同步' : '已連線'}
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="w-full py-2.5 px-4 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                >
                  <LogOut size={16} />
                  登出（切換返訪客本地儲存）
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-ink-700 dark:text-washi-300">
                  你而家用緊 <strong>訪客模式（Local Storage）</strong>。所有 XP、連續日數、SRS 溫習進度、錯題庫同 JLPT 模擬試成績都會自動儲喺你部機嘅瀏覽器入面。
                </p>

                {authError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                    {authError}
                  </div>
                )}

                {isFirebaseConfigured ? (
                  <button
                    onClick={loginWithGoogle}
                    className="w-full py-3 px-4 rounded-xl bg-indigojp-500 hover:bg-indigojp-600 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-arcade"
                  >
                    <LogIn size={16} />
                    用 Google 帳號登入（跨裝置同步）
                  </button>
                ) : (
                  <div className="p-3.5 rounded-xl bg-washi-100 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 text-xs space-y-2">
                    <div className="font-bold text-amber-600 dark:text-amber-400">
                      未設定 Firebase 金鑰（訪客模式已自動啟用）
                    </div>
                    <p className="opacity-80">
                      如果想開啟免費 Google 登入同雲端同步：
                    </p>
                    <ol className="list-decimal ml-4 space-y-1 opacity-80">
                      <li>去 console.firebase.google.com 開一個免費 Spark 專案</li>
                      <li>開啟 Google 登入（Authentication）同 Cloud Firestore</li>
                      <li>複製 <code>.env.example</code> 做 <code>.env</code> 並填入你嘅 <code>VITE_FIREBASE_*</code></li>
                      <li>重新啟動伺服器（詳細步驟請睇 <code>FIREBASE_SETUP.md</code>）</li>
                    </ol>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
