import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Database,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  ShieldOff,
  Trash2,
  Trophy,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  adminDeleteCloudUser,
  adminSaveCloudUser,
  AdminUserRecord,
  listAllCloudUsers,
} from '../services/firebase';
import { CHAPTERS } from '../data/chapters';
import { MILESTONE_EXAMS } from '../data/milestones';
import { TestGrade, UserProgress } from '../types';
import { getPlayerRank } from '../utils/srsEngine';
import { getTodayDateKey } from '../data/dailyMissions';

const GRADE_OPTIONS: Array<'' | TestGrade> = ['', 'A+', 'A', 'B', 'C', 'F'];

export function getAdminEmailList(): string[] {
  return String(import.meta.env.VITE_ADMIN_EMAIL ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isEmailAdmin(email?: string | null): boolean {
  if (!email) return false;
  return getAdminEmailList().includes(email.trim().toLowerCase());
}

function formatDateTime(ts?: number): string {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleString('zh-HK', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export const AdminConsole: React.FC = () => {
  const { user } = useApp();
  const isAdmin = isEmailAdmin(user?.email);

  const [records, setRecords] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [draft, setDraft] = useState<UserProgress | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showRawJson, setShowRawJson] = useState(false);
  const [rawJsonText, setRawJsonText] = useState('');
  const [rawJsonError, setRawJsonError] = useState<string | null>(null);
  const [copiedRules, setCopiedRules] = useState(false);
  const [editorTab, setEditorTab] = useState<'overview' | 'chapters' | 'mistakes' | 'json'>('overview');

  const adminEmails = useMemo(() => {
    const list = getAdminEmailList();
    if (list.length > 0) return list;
    return user?.email ? [user.email.toLowerCase()] : ['your-admin@gmail.com'];
  }, [user?.email]);

  const firestoreRulesSnippet = useMemo(() => {
    const emailArray = adminEmails.map((e) => `'${e}'`).join(', ');
    return `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null &&
        request.auth.token.email_verified == true &&
        request.auth.token.email in [${emailArray}];
    }

    match /users/{userId} {
      allow read, write: if request.auth != null &&
        (request.auth.uid == userId || isAdmin());
    }
  }
}`;
  }, [adminEmails]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listAllCloudUsers();
      setRecords(list);
      if (list.length > 0) {
        const existing = selectedUid ? list.find((r) => r.uid === selectedUid) : null;
        const target = existing ?? list[0];
        setSelectedUid(target.uid);
        setDraft(JSON.parse(JSON.stringify(target.progress)) as UserProgress);
        setRawJsonText(JSON.stringify(target.progress, null, 2));
        setDirty(false);
      } else {
        setSelectedUid(null);
        setDraft(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '讀取 Firestore 用戶列表失敗');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      void fetchUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) => {
      const email = r.progress.accountProfile?.email?.toLowerCase() ?? '';
      const name = r.progress.accountProfile?.displayName?.toLowerCase() ?? '';
      return r.uid.toLowerCase().includes(q) || email.includes(q) || name.includes(q);
    });
  }, [records, search]);

  const selectUser = (rec: AdminUserRecord) => {
    setSelectedUid(rec.uid);
    const cloned = JSON.parse(JSON.stringify(rec.progress)) as UserProgress;
    setDraft(cloned);
    setRawJsonText(JSON.stringify(cloned, null, 2));
    setRawJsonError(null);
    setDirty(false);
  };

  const updateDraft = (updater: (prev: UserProgress) => UserProgress) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      setRawJsonText(JSON.stringify(next, null, 2));
      setDirty(true);
      return next;
    });
  };

  const handleSave = async () => {
    if (!selectedUid || !draft) return;
    setSaving(true);
    setError(null);
    try {
      await adminSaveCloudUser(selectedUid, draft);
      setRecords((prev) =>
        prev.map((r) =>
          r.uid === selectedUid
            ? { ...r, progress: { ...draft, updatedAt: Date.now() } }
            : r
        )
      );
      setDirty(false);
      showToast('✅ 已儲存修改到雲端 Firestore！對方重新整理網頁就會同步最新資料。');
    } catch (err) {
      setError(err instanceof Error ? err.message : '儲存失敗');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUid) return;
    const rec = records.find((r) => r.uid === selectedUid);
    const label = rec?.progress.accountProfile?.email || selectedUid;
    if (!window.confirm(`確定要永久刪除「${label}」嘅雲端進度紀錄？呢個動作無法復原！`)) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await adminDeleteCloudUser(selectedUid);
      const remaining = records.filter((r) => r.uid !== selectedUid);
      setRecords(remaining);
      if (remaining.length > 0) {
        selectUser(remaining[0]);
      } else {
        setSelectedUid(null);
        setDraft(null);
      }
      showToast(`🗑️ 已刪除「${label}」嘅雲端資料`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '刪除失敗');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickUnlockAll = () => {
    updateDraft((prev) => ({
      ...prev,
      unlockedUnitIds: CHAPTERS.map((c) => c.id),
    }));
  };

  const handleQuickMasterAll = () => {
    updateDraft((prev) => {
      const allIds = CHAPTERS.map((c) => c.id);
      const passed: NonNullable<UserProgress['chapterTestsPassed']> = {};
      const grades: NonNullable<UserProgress['chapterTestGrades']> = {};
      for (const ch of CHAPTERS) {
        passed[ch.id] = ch.isVocabOnly
          ? { vocab: true, boss: true }
          : { vocab: true, tense: true, boss: true };
        grades[ch.id] = ch.isVocabOnly
          ? { vocab: 'A+', boss: 'A+' }
          : { vocab: 'A+', tense: 'A+', boss: 'A+' };
      }
      for (const ms of MILESTONE_EXAMS) {
        for (const st of ms.stages) {
          passed[st.storageId] = {
            ...(passed[st.storageId] ?? {}),
            [st.testKind]: true,
          };
          grades[st.storageId] = {
            ...(grades[st.storageId] ?? {}),
            [st.testKind]: 'A+',
          };
        }
      }
      return {
        ...prev,
        unlockedUnitIds: allIds,
        completedLessonUnitIds: allIds,
        completedDrillUnitIds: allIds,
        completedBossUnitIds: allIds,
        chapterTestsPassed: passed,
        chapterTestGrades: grades,
      };
    });
  };

  const handleQuickClearMistakes = () => {
    updateDraft((prev) => ({ ...prev, mistakeBank: {} }));
  };

  const handleQuickResetFresh = () => {
    const today = getTodayDateKey();
    updateDraft((prev) => ({
      ...prev,
      xp: 0,
      streak: 1,
      streakFreezes: 1,
      bestCombo: 0,
      lastActiveDate: today,
      unlockedUnitIds: ['ch-01'],
      completedLessonUnitIds: [],
      completedDrillUnitIds: [],
      completedBossUnitIds: [],
      chapterTestsPassed: {},
      chapterTestGrades: {},
      milestoneGrades: {},
      srsCards: {},
      mistakeBank: {},
      jlptHistory: [],
      daily: {
        dateKey: today,
        srsReviews: 0,
        conjugations: 0,
        lessonsCompleted: 0,
        mistakesCleared: 0,
        kanaDrills: 0,
        claimedMissionIds: [],
      },
    }));
  };

  const applyRawJson = () => {
    try {
      const parsed = JSON.parse(rawJsonText) as UserProgress;
      setDraft(parsed);
      setRawJsonError(null);
      setDirty(true);
      showToast('已套用 JSON 修改，記得撳「儲存修改到雲端」生效！');
    } catch (e) {
      setRawJsonError(e instanceof Error ? e.message : 'JSON 格式無效');
    }
  };

  const copyRules = async () => {
    try {
      await navigator.clipboard.writeText(firestoreRulesSnippet);
      setCopiedRules(true);
      window.setTimeout(() => setCopiedRules(false), 2000);
    } catch {
      // ignore
    }
  };

  if (!isAdmin) {
    return (
      <div className="stationery-card p-8 max-w-xl mx-auto text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center mx-auto">
          <ShieldOff size={28} />
        </div>
        <h1 className="text-xl font-display font-bold">權限不足（僅限管理員帳號）</h1>
        <p className="text-sm opacity-80">
          呢個後台管理頁只開放畀喺環境變數 <code className="px-1.5 py-0.5 rounded bg-washi-200 dark:bg-ink-900 text-xs">VITE_ADMIN_EMAIL</code> 設定咗嘅管理員 Google 帳號存取。
        </p>
      </div>
    );
  }

  const totalXpAll = records.reduce((sum, r) => sum + (r.progress.xp || 0), 0);
  const totalMistakesAll = records.reduce(
    (sum, r) => sum + Object.keys(r.progress.mistakeBank || {}).length,
    0
  );
  const avgCompleted =
    records.length > 0
      ? (
          records.reduce(
            (sum, r) => sum + (r.progress.completedBossUnitIds?.length || 0),
            0
          ) / records.length
        ).toFixed(1)
      : '0';

  const isPermissionError = Boolean(
    error && error.toLowerCase().includes('permission')
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="stationery-card p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-2 border-indigojp-500/30 bg-gradient-to-r from-indigojp-500/5 via-white to-violet-500/5 dark:from-indigojp-500/10 dark:via-ink-800 dark:to-violet-500/10">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-black px-2.5 py-0.5 rounded-full bg-indigojp-500/15 text-indigojp-700 dark:text-indigo-300">
            <ShieldCheck size={14} /> 管理員專屬後台 · {user?.email}
          </div>
          <h1 className="text-xl md:text-2xl font-display font-bold flex items-center gap-2">
            <Database size={22} className="text-indigojp-500" />
            學員帳號與雲端進度管理中心
          </h1>
          <p className="text-xs opacity-75">
            直接喺網站檢視、編輯、解鎖或清理所有 Google 登入學員嘅 Firestore 進度，唔使再開 Firebase Console！
          </p>
        </div>

        <button
          onClick={() => void fetchUsers()}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 text-xs font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 shrink-0"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          {loading ? '載入中...' : '重新整理雲端資料'}
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center justify-between gap-2 animate-pop">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={16} />
            {toast}
          </span>
          <button onClick={() => setToast(null)} className="opacity-70 hover:opacity-100">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Firestore Rules Permission Helper */}
      {error && (
        <div className="stationery-card p-5 border-2 border-amber-500/50 bg-amber-500/10 space-y-3">
          <div className="flex items-start gap-2.5 text-amber-900 dark:text-amber-200">
            <AlertTriangle size={20} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <div className="space-y-1 text-xs">
              <div className="font-bold text-sm">
                {isPermissionError
                  ? '需要喺 Firebase Firestore Rules 開放一次管理員權限（只需貼上發佈一次！）'
                  : '雲端操作發生錯誤'}
              </div>
              <div className="opacity-85">錯誤詳情：{error}</div>
            </div>
          </div>

          {isPermissionError && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">
                  去 Firebase Console → Firestore Database → 規則 (Rules)，將內容換成以下規則再撳「發佈」：
                </span>
                <button
                  onClick={() => void copyRules()}
                  className="px-3 py-1.5 rounded-lg bg-ink-900 dark:bg-washi-50 text-white dark:text-ink-900 text-[11px] font-bold inline-flex items-center gap-1.5"
                >
                  {copiedRules ? <Check size={13} /> : <Copy size={13} />}
                  {copiedRules ? '已複製規則！' : '一鍵複製規則'}
                </button>
              </div>
              <pre className="p-3.5 rounded-xl bg-ink-900 text-washi-100 text-[11px] overflow-x-auto font-mono leading-relaxed">
                {firestoreRulesSnippet}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="stationery-card p-4 hover-lift">
          <div className="text-[11px] font-bold opacity-65 flex items-center gap-1.5">
            <Users size={14} className="text-indigojp-500" /> 總雲端帳號數
          </div>
          <div className="text-2xl font-display font-bold mt-1">{records.length}</div>
        </div>
        <div className="stationery-card p-4 hover-lift">
          <div className="text-[11px] font-bold opacity-65 flex items-center gap-1.5">
            <Trophy size={14} className="text-amber-500" /> 全站累積 XP
          </div>
          <div className="text-2xl font-display font-bold mt-1">{totalXpAll.toLocaleString()}</div>
        </div>
        <div className="stationery-card p-4 hover-lift">
          <div className="text-[11px] font-bold opacity-65">平均通關課數</div>
          <div className="text-2xl font-display font-bold mt-1">{avgCompleted} / 24</div>
        </div>
        <div className="stationery-card p-4 hover-lift">
          <div className="text-[11px] font-bold opacity-65">全站累積錯題</div>
          <div className="text-2xl font-display font-bold mt-1">{totalMistakesAll}</div>
        </div>
      </div>

      {/* Main Split Workspace: User List + Selected User Editor */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Left: User List */}
        <div className="lg:col-span-4 stationery-card p-4 space-y-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜尋姓名、Email 或 UID..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 text-xs focus:outline-none focus:border-indigojp-500"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredRecords.length === 0 ? (
              <div className="p-6 text-center text-xs opacity-65">
                {loading ? '正在讀取雲端學員資料...' : '暫時搵唔到符合條件嘅帳號紀錄'}
              </div>
            ) : (
              filteredRecords.map((rec) => {
                const isSelected = rec.uid === selectedUid;
                const rank = getPlayerRank(rec.progress.xp || 0);
                const prof = rec.progress.accountProfile;
                const completedCount = rec.progress.completedBossUnitIds?.length || 0;
                const mistakesCount = Object.keys(rec.progress.mistakeBank || {}).length;
                const isMe = rec.uid === user?.uid;

                return (
                  <button
                    key={rec.uid}
                    onClick={() => selectUser(rec)}
                    className={`w-full text-left p-3 rounded-2xl border transition-all flex items-start gap-3 ${
                      isSelected
                        ? 'border-indigojp-500 bg-indigojp-500/10 shadow-sm'
                        : 'border-washi-200 dark:border-ink-700 bg-washi-50/70 dark:bg-ink-900/60 hover:border-indigojp-400'
                    }`}
                  >
                    {prof?.photoURL ? (
                      <img
                        src={prof.photoURL}
                        alt=""
                        className="w-9 h-9 rounded-full object-cover shrink-0 border border-washi-200 dark:border-ink-700"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-indigojp-500/20 text-indigojp-700 dark:text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0">
                        {(prof?.displayName || prof?.email || rec.uid).slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs truncate">
                          {prof?.displayName || '未命名學員'}
                          {isMe && (
                            <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-indigojp-500 text-white">
                              自己
                            </span>
                          )}
                        </span>
                        <span className="text-[10px] font-bold text-vermilion-500 shrink-0">
                          Lv.{rank.level}
                        </span>
                      </div>
                      <div className="text-[11px] opacity-70 truncate">
                        {prof?.email || `UID: ${rec.uid}`}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold opacity-75">
                        <span>{rec.progress.xp || 0} XP</span>
                        <span>· {completedCount}/24 課</span>
                        <span>· {mistakesCount} 錯題</span>
                        <span>· {formatDateTime(rec.progress.updatedAt)}</span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Selected User Inspector & Editor */}
        <div className="lg:col-span-8 stationery-card p-5 md:p-6 space-y-5">
          {!draft || !selectedUid ? (
            <div className="p-10 text-center text-sm opacity-65">
              請喺左邊揀一個學員帳號進行檢視同管理。
            </div>
          ) : (
            <>
              {/* Selected User Banner + Save Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-washi-200 dark:border-ink-700">
                <div className="min-w-0">
                  <div className="font-display font-bold text-base truncate">
                    {draft.accountProfile?.displayName || '未命名學員'}
                  </div>
                  <div className="text-xs opacity-75 truncate">
                    {draft.accountProfile?.email || '（尚未記錄 Email，對方下次登入會自動補上）'}
                  </div>
                  <div className="text-[11px] font-mono opacity-55 truncate">
                    UID: {selectedUid} · 最後更新：{formatDateTime(draft.updatedAt)}
                  </div>
                </div>

                <button
                  onClick={() => void handleSave()}
                  disabled={saving || !dirty}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-all shrink-0 ${
                    dirty
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-arcade'
                      : 'bg-washi-200 dark:bg-ink-700 opacity-60 cursor-not-allowed'
                  }`}
                >
                  <Save size={15} />
                  {saving ? '儲存中...' : dirty ? '儲存修改到雲端 Firestore' : '已係最新狀態'}
                </button>
              </div>

              {/* Editor Sub-tabs */}
              <div className="flex flex-wrap gap-2">
                {([
                  { id: 'overview', label: '📊 數值與快捷操作' },
                  { id: 'chapters', label: `📚 24 課解鎖與印章 (${draft.completedBossUnitIds?.length || 0}/24)` },
                  { id: 'mistakes', label: `🛡️ 錯題庫 (${Object.keys(draft.mistakeBank || {}).length})` },
                  { id: 'json', label: '🧾 原始 JSON' },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setEditorTab(t.id);
                      if (t.id === 'json') setShowRawJson(true);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      editorTab === t.id
                        ? 'bg-ink-900 text-white dark:bg-washi-50 dark:text-ink-900 border-transparent'
                        : 'border-washi-200 dark:border-ink-700 hover:border-indigojp-500'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* SUB-TAB 1: Overview & Quick Actions */}
              {editorTab === 'overview' && (
                <div className="space-y-5 animate-tab-in">
                  <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                    <label className="space-y-1 text-xs font-bold">
                      <span className="opacity-75">總經驗值 (XP)</span>
                      <input
                        type="number"
                        min={0}
                        value={draft.xp || 0}
                        onChange={(e) =>
                          updateDraft((p) => ({ ...p, xp: Math.max(0, Number(e.target.value) || 0) }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 font-bold"
                      />
                    </label>
                    <label className="space-y-1 text-xs font-bold">
                      <span className="opacity-75">連續打卡 (日)</span>
                      <input
                        type="number"
                        min={0}
                        value={draft.streak || 0}
                        onChange={(e) =>
                          updateDraft((p) => ({ ...p, streak: Math.max(0, Number(e.target.value) || 0) }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 font-bold"
                      />
                    </label>
                    <label className="space-y-1 text-xs font-bold">
                      <span className="opacity-75">連勝護盾數</span>
                      <input
                        type="number"
                        min={0}
                        value={draft.streakFreezes || 0}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            streakFreezes: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 font-bold"
                      />
                    </label>
                    <label className="space-y-1 text-xs font-bold">
                      <span className="opacity-75">最高連擊 (Combo)</span>
                      <input
                        type="number"
                        min={0}
                        value={draft.bestCombo || 0}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            bestCombo: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-washi-200 dark:border-ink-700 bg-washi-50 dark:bg-ink-900 font-bold"
                      />
                    </label>
                  </div>

                  {/* Quick Admin Buttons */}
                  <div className="p-4 rounded-2xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 space-y-3">
                    <div className="text-xs font-black opacity-75">⚡ 管理員一鍵操作（撳完記得右上角「儲存修改」）</div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={handleQuickUnlockAll}
                        className="px-3 py-2 rounded-xl bg-indigojp-500/15 text-indigojp-700 dark:text-indigo-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-indigojp-500/25"
                      >
                        <Unlock size={14} /> 解鎖全部 24 課
                      </button>
                      <button
                        onClick={handleQuickMasterAll}
                        className="px-3 py-2 rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-amber-500/25"
                      >
                        <Trophy size={14} /> 全部 24 課＋大考 A+ 通關
                      </button>
                      <button
                        onClick={handleQuickClearMistakes}
                        className="px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-emerald-500/25"
                      >
                        🧹 清空錯題庫
                      </button>
                      <button
                        onClick={handleQuickResetFresh}
                        className="px-3 py-2 rounded-xl bg-orange-500/15 text-orange-700 dark:text-orange-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-orange-500/25"
                      >
                        <RotateCcw size={14} /> 重設為全新進度（第 1 課）
                      </button>
                      <button
                        onClick={() => void handleDeleteUser()}
                        disabled={saving}
                        className="px-3 py-2 rounded-xl bg-rose-500/15 text-rose-700 dark:text-rose-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-rose-500/25"
                      >
                        <Trash2 size={14} /> 刪除整個雲端紀錄
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: 24 Chapters Progress & Grades */}
              {editorTab === 'chapters' && (
                <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1 animate-tab-in">
                  {CHAPTERS.map((ch) => {
                    const unlocked = draft.unlockedUnitIds?.includes(ch.id) ?? false;
                    const passed = draft.chapterTestsPassed?.[ch.id] ?? {};
                    const grades = draft.chapterTestGrades?.[ch.id] ?? {};

                    const toggleUnlocked = () => {
                      updateDraft((p) => {
                        const set = new Set(p.unlockedUnitIds || ['ch-01']);
                        if (set.has(ch.id) && ch.id !== 'ch-01') set.delete(ch.id);
                        else set.add(ch.id);
                        return { ...p, unlockedUnitIds: Array.from(set) };
                      });
                    };

                    const setTestGrade = (kind: 'vocab' | 'tense' | 'boss', val: '' | TestGrade) => {
                      updateDraft((p) => {
                        const nextGrades = { ...(p.chapterTestGrades || {}) };
                        const chG = { ...(nextGrades[ch.id] || {}) };
                        const nextPassed = { ...(p.chapterTestsPassed || {}) };
                        const chP = { ...(nextPassed[ch.id] || {}) };

                        if (!val) {
                          delete chG[kind];
                          chP[kind] = false;
                        } else {
                          chG[kind] = val;
                          chP[kind] = val !== 'F';
                        }
                        nextGrades[ch.id] = chG;
                        nextPassed[ch.id] = chP;

                        const allCleared = ch.isVocabOnly
                          ? Boolean(chP.vocab && chP.boss)
                          : Boolean(chP.vocab && chP.tense && chP.boss);
                        const bossSet = new Set(p.completedBossUnitIds || []);
                        if (allCleared) bossSet.add(ch.id);
                        else bossSet.delete(ch.id);

                        return {
                          ...p,
                          chapterTestGrades: nextGrades,
                          chapterTestsPassed: nextPassed,
                          completedBossUnitIds: Array.from(bossSet),
                        };
                      });
                    };

                    return (
                      <div
                        key={ch.id}
                        className="p-3 rounded-xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base">{ch.bossEmoji}</span>
                          <span className="font-bold truncate">
                            第 {ch.order} 課：{ch.title}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={toggleUnlocked}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                              unlocked
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                                : 'border-washi-300 dark:border-ink-600 opacity-60'
                            }`}
                          >
                            {unlocked ? '🔓 已解鎖' : '🔒 未解鎖'}
                          </button>

                          {(['vocab', ...(ch.isVocabOnly ? [] : ['tense']), 'boss'] as Array<
                            'vocab' | 'tense' | 'boss'
                          >).map((kind) => (
                            <label key={kind} className="inline-flex items-center gap-1 text-[11px]">
                              <span className="opacity-70">
                                {kind === 'vocab' ? '詞' : kind === 'tense' ? '時' : 'Boss'}
                              </span>
                              <select
                                value={grades[kind] ?? (passed[kind] ? 'A' : '')}
                                onChange={(e) =>
                                  setTestGrade(kind, e.target.value as '' | TestGrade)
                                }
                                className="px-1.5 py-0.5 rounded-lg border border-washi-200 dark:border-ink-700 bg-white dark:bg-ink-800 font-bold text-[11px]"
                              >
                                {GRADE_OPTIONS.map((opt) => (
                                  <option key={opt || 'none'} value={opt}>
                                    {opt || '—'}
                                  </option>
                                ))}
                              </select>
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SUB-TAB 3: Mistake Bank */}
              {editorTab === 'mistakes' && (
                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1 animate-tab-in">
                  {Object.keys(draft.mistakeBank || {}).length === 0 ? (
                    <div className="p-8 text-center text-xs opacity-65">
                      呢位學員目前錯題庫係空嘅！
                    </div>
                  ) : (
                    Object.entries(draft.mistakeBank).map(([key, item]) => (
                      <div
                        key={key}
                        className="p-3 rounded-xl bg-washi-50 dark:bg-ink-900 border border-washi-200 dark:border-ink-700 flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="font-bold break-words">{item.prompt}</div>
                          <div className="font-jp text-vermilion-600 dark:text-vermilion-400 font-bold">
                            正解：{item.expected} {item.expectedKanji ? `（${item.expectedKanji}）` : ''}
                          </div>
                          <div className="text-[11px] opacity-70">錯咗 {item.wrongCount} 次</div>
                        </div>
                        <button
                          onClick={() =>
                            updateDraft((p) => {
                              const next = { ...p.mistakeBank };
                              delete next[key];
                              return { ...p, mistakeBank: next };
                            })
                          }
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/15 shrink-0"
                          title="移除此錯題"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* SUB-TAB 4: Raw JSON Editor */}
              {editorTab === 'json' && showRawJson && (
                <div className="space-y-2 animate-tab-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <Code2 size={14} /> 進階原始 JSON 檢視與編輯
                    </span>
                    <button
                      onClick={applyRawJson}
                      className="px-3 py-1.5 rounded-lg bg-indigojp-500 text-white text-xs font-bold hover:bg-indigojp-600"
                    >
                      套用 JSON 到草稿
                    </button>
                  </div>
                  {rawJsonError && (
                    <div className="text-xs text-rose-500 font-bold">JSON 錯誤：{rawJsonError}</div>
                  )}
                  <textarea
                    value={rawJsonText}
                    onChange={(e) => setRawJsonText(e.target.value)}
                    rows={16}
                    className="w-full p-3 rounded-xl border border-washi-200 dark:border-ink-700 bg-ink-900 text-washi-100 font-mono text-[11px] focus:outline-none focus:border-indigojp-500"
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
