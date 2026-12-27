import React, { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  ChevronDown,
  Cloud,
  CloudOff,
  Compass,
  Download,
  Flame,
  GraduationCap,
  Grid,
  Headphones,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Sun,
  Swords,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { AppView } from '../types';
import { CHAPTERS } from '../data/chapters';
import { clearSavedChapterTest } from '../utils/testSaveStore';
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
    clearChapterTestRecord,
    clearAllMistakes,
    resetAllProgress,
  } = useApp();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'dojo' | 'bank' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  const mistakeCount = Object.keys(progress.mistakeBank).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const go = (view: AppView) => {
    onNavigate(view);
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  const dojoItems: Array<{ id: AppView; label: string; desc: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'kana', label: '50音道場', desc: '平假名・片假名圖表與速記', icon: <Grid size={16} /> },
    { id: 'conjugation', label: '活用道場', desc: '自由多選 22 種動詞／形容詞活用', icon: <Swords size={16} /> },
    { id: 'mistakes', label: '錯題庫', desc: '針對復仇清除所有答錯題目', icon: <ShieldAlert size={16} />, badge: mistakeCount },
  ];

  const bankItems: Array<{ id: AppView; label: string; desc: string; icon: React.ReactNode }> = [
    { id: 'vocab', label: 'N5/N4 詞彙庫', desc: '1,571 詞・支援羅馬字搜尋與活用表', icon: <BookOpen size={16} /> },
    { id: 'grammar', label: 'N5/N4 文法庫', desc: '全 24 課文法句型・22 種規則與速練', icon: <BookMarked size={16} /> },
  ];

  const isDojoActive = activeView === 'kana' || activeView === 'conjugation' || activeView === 'mistakes';
  const isBankActive = activeView === 'vocab' || activeView === 'grammar';

  const toggleSpeed = () => {
    updatePreferences({
      speechRate: progress.preferences.speechRate === 1.0 ? 0.75 : 1.0,
    });
  };

  return (
    <>
      <header className="sticky top-0 z-30 backdrop-blur-md bg-washi-50/95 dark:bg-ink-900/95 border-b border-washi-200 dark:border-ink-700">
        {/* Clean Single-Row Top Bar (Desktop & Mobile) */}
        <div ref={navRef} className="max-w-7xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
          {/* Logo */}
          <button
            onClick={() => go('dashboard')}
            className="flex items-center gap-2 text-left group shrink-0 min-w-0"
          >
            <div className="w-9 h-9 rounded-xl bg-vermilion-500 text-white flex items-center justify-center font-jp font-black text-lg shadow-arcade group-hover:scale-105 transition-transform shrink-0">
              言
            </div>
            <div className="leading-tight min-w-0">
              <div className="font-display font-bold text-sm sm:text-base tracking-tight flex items-center gap-1.5 whitespace-nowrap">
                言葉道場
                <span className="hidden xl:inline text-[10px] font-bold px-1.5 py-0.5 rounded bg-vermilion-500/15 text-vermilion-600 dark:text-vermilion-500">
                  廣東話版
                </span>
              </div>
              <div className="hidden sm:block text-[11px] text-ink-700/70 dark:text-washi-300/70 font-jp whitespace-nowrap">
                ことば道場 · 50音→N4
              </div>
            </div>
          </button>

          {/* Desktop Single-Row Grouped Navigation (lg+) */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => go('dashboard')}
              className={`px-3 py-2 rounded-xl text-xs xl:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeView === 'dashboard'
                  ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 shadow-sm'
                  : 'text-ink-700 dark:text-washi-200 hover:bg-washi-200/70 dark:hover:bg-ink-800'
              }`}
            >
              <LayoutDashboard size={16} />
              主頁
            </button>

            <button
              onClick={() => go('path')}
              className={`px-3 py-2 rounded-xl text-xs xl:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeView === 'path'
                  ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 shadow-sm'
                  : 'text-ink-700 dark:text-washi-200 hover:bg-washi-200/70 dark:hover:bg-ink-800'
              }`}
            >
              <Compass size={16} />
              學習路線
            </button>

            {/* Dropdown 1: 道場練習 */}
            <div className="relative">
              <button
                onClick={() => setOpenDropdown((d) => (d === 'dojo' ? null : 'dojo'))}
                className={`px-3 py-2 rounded-xl text-xs xl:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  isDojoActive || openDropdown === 'dojo'
                    ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 shadow-sm'
                    : 'text-ink-700 dark:text-washi-200 hover:bg-washi-200/70 dark:hover:bg-ink-800'
                }`}
              >
                <Swords size={16} />
                道場練習
                {mistakeCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-vermilion-500 text-white leading-none">
                    {mistakeCount}
                  </span>
                )}
                <ChevronDown
                  size={14}
                  className={`transition-transform ${openDropdown === 'dojo' ? 'rotate-180' : ''}`}
                />
              </button>

              {openDropdown === 'dojo' && (
                <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-white dark:bg-ink-800 border border-washi-200 dark:border-ink-700 shadow-xl p-2 space-y-1 animate-pop z-40">
                  {dojoItems.map((item) => {
                    const active = activeView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => go(item.id)}
                        className={`w-full p-2.5 rounded-xl text-left flex items-start gap-2.5 transition-colors ${
                          active
                            ? 'bg-vermilion-500/10 text-vermilion-600 dark:text-vermilion-400'
                            : 'hover:bg-washi-100 dark:hover:bg-ink-900'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">{item.icon}</div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold flex items-center justify-between gap-2">
                            <span>{item.label}</span>
                            {item.badge !== undefined && item.badge > 0 && (
                              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-vermilion-500 text-white">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] opacity-65 mt-0.5">{item.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Dropdown 2: 知識庫 */}
            <div className="relative">
              <button
                onClick={() => setOpenDropdown((d) => (d === 'bank' ? null : 'bank'))}
                className={`px-3 py-2 rounded-xl text-xs xl:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  isBankActive || openDropdown === 'bank'
                    ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 shadow-sm'
                    : 'text-ink-700 dark:text-washi-200 hover:bg-washi-200/70 dark:hover:bg-ink-800'
                }`}
              >
                <BookOpen size={16} />
                知識庫
                <ChevronDown
                  size={14}
                  className={`transition-transform ${openDropdown === 'bank' ? 'rotate-180' : ''}`}
                />
              </button>

              {openDropdown === 'bank' && (
                <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-white dark:bg-ink-800 border border-washi-200 dark:border-ink-700 shadow-xl p-2 space-y-1 animate-pop z-40">
                  {bankItems.map((item) => {
                    const active = activeView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => go(item.id)}
                        className={`w-full p-2.5 rounded-xl text-left flex items-start gap-2.5 transition-colors ${
                          active
                            ? 'bg-vermilion-500/10 text-vermilion-600 dark:text-vermilion-400'
                            : 'hover:bg-washi-100 dark:hover:bg-ink-900'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">{item.icon}</div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold">{item.label}</div>
                          <div className="text-[11px] opacity-65 mt-0.5">{item.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              onClick={() => go('jlpt')}
              className={`px-3 py-2 rounded-xl text-xs xl:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                activeView === 'jlpt'
                  ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 shadow-sm'
                  : 'text-ink-700 dark:text-washi-200 hover:bg-washi-200/70 dark:hover:bg-ink-800'
              }`}
            >
              <GraduationCap size={16} />
              JLPT模擬試
            </button>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-washi-100 dark:bg-ink-800 border border-washi-200 dark:border-ink-700 text-xs font-bold whitespace-nowrap">
              <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400" title="連續學習日數">
                <Flame size={14} />
                {progress.streak}日
              </span>
              <span className="text-washi-300 dark:text-ink-700">|</span>
              <span className="flex items-center gap-1 text-indigojp-600 dark:text-indigo-400" title="總經驗值">
                <Sparkles size={13} />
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
              className={`p-2 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 transition-colors ${
                progress.preferences.includeListening === false
                  ? 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  : 'border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-800 hover:border-vermilion-500'
              }`}
            >
              <Headphones size={15} />
              <span className="hidden 2xl:inline">
                {progress.preferences.includeListening === false ? '聽力關' : '聽力開'}
              </span>
            </button>

            <button
              onClick={toggleSpeed}
              title="切換日文朗讀語速（0.75x 慢速 / 1.0x 正常）"
              className="px-2 py-1.5 rounded-xl border border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-xs font-bold flex items-center gap-1 hover:border-vermilion-500 transition-colors whitespace-nowrap"
            >
              <Volume2 size={14} className="text-vermilion-500" />
              <span>{progress.preferences.speechRate === 0.75 ? '0.75x' : '1.0x'}</span>
            </button>

            <button
              onClick={() => updatePreferences({ darkMode: !progress.preferences.darkMode })}
              title="切換淺色／深色模式"
              className="p-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-800 hover:border-vermilion-500 transition-colors"
            >
              {progress.preferences.darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <button
              onClick={() => setShowAuthModal(true)}
              title={user ? '雲端同步帳號' : '訪客模式／登入雲端同步'}
              className="p-2 sm:px-2.5 sm:py-1.5 rounded-xl border border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-800 hover:border-indigojp-500 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {user ? (
                <>
                  <Cloud size={15} className="text-matcha-500" />
                  <span className="hidden 2xl:inline max-w-[80px] truncate">
                    {user.displayName?.split(' ')[0] || '已同步'}
                  </span>
                </>
              ) : (
                <>
                  <CloudOff size={15} className="text-amber-500" />
                  <span className="hidden 2xl:inline">訪客</span>
                </>
              )}
            </button>

            {/* Mobile / Tablet Hamburger Button (< lg) */}
            <button
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="開啟導航選單"
              className="lg:hidden relative p-2 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 font-bold"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              {!mobileMenuOpen && mistakeCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 text-[9px] font-black rounded-full bg-vermilion-500 text-white flex items-center justify-center">
                  {mistakeCount > 9 ? '9+' : mistakeCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Slide-Down Menu Panel (Only visible when hamburger is tapped) */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-900 px-4 py-4 space-y-4 shadow-xl animate-pop">
            {/* Compact Status Bar on Mobile */}
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-washi-100 dark:bg-ink-800 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-orange-600 dark:text-orange-400">
                <Flame size={15} /> 連續 {progress.streak} 日
              </span>
              <span className="flex items-center gap-1.5 text-indigojp-600 dark:text-indigo-400">
                <Sparkles size={14} /> {progress.xp} XP
              </span>
            </div>

            {/* Group 1: Core */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold opacity-55 px-1">學習核心</div>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'dashboard', label: '道場主頁', icon: <LayoutDashboard size={15} /> },
                  { id: 'path', label: '學習路線', icon: <Compass size={15} /> },
                  { id: 'jlpt', label: 'JLPT模擬試', icon: <GraduationCap size={15} /> },
                ] as const).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => go(item.id)}
                    className={`p-2.5 rounded-xl text-xs font-bold flex flex-col items-center gap-1 border ${
                      activeView === item.id
                        ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 border-transparent'
                        : 'border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-800'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Group 2: 道場練習 */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold opacity-55 px-1">道場練習</div>
              <div className="grid grid-cols-3 gap-2">
                {dojoItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => go(item.id)}
                    className={`relative p-2.5 rounded-xl text-xs font-bold flex flex-col items-center gap-1 border ${
                      activeView === item.id
                        ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 border-transparent'
                        : 'border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-800'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="absolute top-1 right-1.5 px-1.5 py-0 text-[9px] font-black rounded-full bg-vermilion-500 text-white">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Group 3: 知識庫 */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold opacity-55 px-1">知識庫</div>
              <div className="grid grid-cols-2 gap-2">
                {bankItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => go(item.id)}
                    className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border ${
                      activeView === item.id
                        ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 border-transparent'
                        : 'border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-800'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Account & Cloud Sync Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-ink-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="stationery-card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 relative animate-pop space-y-5">
            <button
              onClick={() => {
                setShowAuthModal(false);
                setConfirmReset(false);
                clearAuthError();
              }}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-washi-100 dark:hover:bg-ink-700"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold flex items-center gap-2">
              {user ? <Cloud className="text-matcha-500" size={20} /> : <CloudOff className="text-amber-500" size={20} />}
              帳號同步與紀錄管理
            </h3>

            {user ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-matcha-500/10 border border-matcha-500/30 text-sm">
                  <div className="font-bold">{user.displayName || 'Google 學員'}</div>
                  <div className="text-xs opacity-75">{user.email}</div>
                  <div className="mt-2 text-xs font-semibold text-matcha-600 dark:text-matcha-500">
                    Cloud Firestore 狀態：{syncStatus === 'syncing' ? '同步緊...' : syncStatus === 'synced' ? '已跨裝置同步' : '已連線'}
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="w-full py-2 px-4 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-semibold text-xs flex items-center justify-center gap-2 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                >
                  <LogOut size={15} />
                  登出（切換返訪客本地儲存）
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-ink-700 dark:text-washi-300">
                  你而家用緊 <strong>訪客模式（Local Storage）</strong>。登入 Google 帳號即可跨手機與電腦即時同步所有印章、XP、錯題庫同學習進度。
                </p>

                {authError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                    {authError}
                  </div>
                )}

                {isFirebaseConfigured && (
                  <button
                    onClick={loginWithGoogle}
                    className="w-full py-2.5 px-4 rounded-xl bg-indigojp-500 hover:bg-indigojp-600 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-arcade"
                  >
                    <LogIn size={16} />
                    用 Google 帳號登入（跨裝置同步）
                  </button>
                )}
              </div>
            )}

            {/* Record & Cloud Data Manager */}
            <div className="pt-4 border-t border-washi-200 dark:border-ink-700 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold">🗂️ 學習紀錄管理（刪除後即時同步雲端）</h4>
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(progress, null, 2)], {
                      type: 'application/json',
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `kotoba-dojo-backup-${new Date().toISOString().slice(0, 10)}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-washi-200 dark:border-ink-700 text-[11px] font-bold inline-flex items-center gap-1 hover:border-indigojp-500"
                >
                  <Download size={12} /> 備份 JSON
                </button>
              </div>

              {/* Per-chapter individual test record remover */}
              {(() => {
                const recordedChapters = CHAPTERS.filter((ch) => {
                  const p = progress.chapterTestsPassed?.[ch.id];
                  const g = progress.chapterTestGrades?.[ch.id];
                  return Boolean(
                    p?.vocab || p?.tense || p?.boss || p?.ai || g?.vocab || g?.tense || g?.boss || g?.ai
                  );
                });

                if (recordedChapters.length === 0) {
                  return (
                    <div className="p-3 rounded-xl bg-washi-50 dark:bg-ink-900 text-xs opacity-65 text-center">
                      暫時未有任何章節測驗紀錄。
                    </div>
                  );
                }

                const kindLabels: Array<{ key: 'vocab' | 'tense' | 'boss' | 'ai'; label: string }> = [
                  { key: 'vocab', label: '詞彙試' },
                  { key: 'tense', label: '時態試' },
                  { key: 'boss', label: 'Boss戰' },
                  { key: 'ai', label: 'AI挑戰' },
                ];

                return (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {recordedChapters.map((ch) => {
                      const p = progress.chapterTestsPassed?.[ch.id] ?? {};
                      const g = progress.chapterTestGrades?.[ch.id] ?? {};
                      return (
                        <div
                          key={ch.id}
                          className="p-2.5 rounded-xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 space-y-1.5"
                        >
                          <div className="text-xs font-bold">
                            第 {ch.order} 課：{ch.title}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {kindLabels.map(({ key, label }) => {
                              if (!p[key] && !g[key]) return null;
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => {
                                    clearChapterTestRecord(ch.id, key);
                                    clearSavedChapterTest(ch.id, key);
                                  }}
                                  title={`點擊清除第 ${ch.order} 課「${label}」嘅過關同印章紀錄`}
                                  className="px-2 py-1 rounded-lg bg-white dark:bg-ink-800 border border-washi-200 dark:border-ink-700 hover:border-rose-500 hover:text-rose-500 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                                >
                                  <span>
                                    {label} {g[key] ? `(${g[key]})` : '✓'}
                                  </span>
                                  <X size={11} />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Quick Bulk Actions */}
              <div className="flex flex-wrap gap-2 pt-1">
                {mistakeCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAllMistakes}
                    className="flex-1 py-2 px-3 rounded-xl border border-amber-400/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-amber-500/20"
                  >
                    <Trash2 size={13} /> 清空錯題庫 ({mistakeCount})
                  </button>
                )}

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="flex-1 py-2 px-3 rounded-xl border border-rose-400/60 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-rose-500/20"
                  >
                    <RotateCcw size={13} /> 重設全部進度
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      resetAllProgress();
                      setConfirmReset(false);
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <Trash2 size={13} /> 確認徹底清空所有紀錄！
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
