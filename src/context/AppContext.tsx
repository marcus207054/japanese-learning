import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ConjugationFormKey,
  JLPTAttemptResult,
  MistakeItem,
  TestGrade,
  UserProgress,
} from '../types';
import { pickHigherGrade } from '../utils/gradingEngine';
import { getDailyMissions, getTodayDateKey } from '../data/dailyMissions';
import { CHAPTERS } from '../data/chapters';
import { ALL_VOCAB } from '../data';
import { FORM_META_MAP } from '../utils/conjugationEngine';
import { updateSRSCard } from '../utils/srsEngine';
import {
  isFirebaseConfigured,
  loadCloudProgress,
  saveCloudProgress,
  signInWithGoogle,
  signOutGoogle,
  subscribeToAuth,
} from '../services/firebase';

const STORAGE_KEY = 'kotoba_dojo_progress_v2';
const LAST_SYNCED_UID_KEY = 'kotoba_dojo_last_synced_uid_v1';
const LOCAL_OWNER_KEY = 'kotoba_dojo_local_owner_v1'; // 'guest' or Google uid

function createInitialProgress(): UserProgress {
  const today = getTodayDateKey();
  return {
    xp: 0,
    streak: 1,
    streakFreezes: 1,
    lastActiveDate: today,
    bestCombo: 0,
    unlockedUnitIds: ['ch-01'],
    completedLessonUnitIds: [],
    completedDrillUnitIds: [],
    completedBossUnitIds: [],
    chapterTestsPassed: {},
    srsCards: {},
    mistakeBank: {},
    daily: {
      dateKey: today,
      srsReviews: 0,
      conjugations: 0,
      lessonsCompleted: 0,
      mistakesCleared: 0,
      kanaDrills: 0,
      claimedMissionIds: [],
    },
    jlptHistory: [],
    preferences: {
      showFurigana: true,
      speechRate: 1.0,
      darkMode: false,
      includeListening: true,
    },
    updatedAt: Date.now(),
  };
}

const VOCAB_BY_ID = new Map(ALL_VOCAB.map((v) => [v.id, v]));

/**
 * 徹底淨化錯題庫題目：
 * 確保「輸入平假名」嘅錯題復仇戰，絕對唔會出現「問廣東話意思但要你打平假名」或者「題目已經劇透答案」嘅情況！
 */
function sanitizeMistakeItem(item: MistakeItem): MistakeItem | null {
  if (item.kind === 'vocab' && item.vocabId) {
    const w = VOCAB_BY_ID.get(item.vocabId);
    if (w) {
      return {
        ...item,
        prompt: `「${w.meaning}」嘅日文平假名係咩？`,
        expected: w.hiragana,
        expectedKanji: w.kanji,
        reason: `${w.meaning} ＝ ${w.kanji}（${w.hiragana}）。例句：${w.example.kanji}（${w.example.cantonese}）`,
      };
    }
  }

  if (item.kind === 'conjugation' && item.vocabId && item.formKey) {
    const w = VOCAB_BY_ID.get(item.vocabId);
    const meta = FORM_META_MAP[item.formKey];
    if (w && meta) {
      return {
        ...item,
        prompt: `將「${w.kanji}」變成【${meta.label}】`,
      };
    }
  }

  // Fallback guard for any legacy saved mistake without vocabId
  if (item.kind !== 'kana') {
    const asksMeaning = item.prompt.includes('廣東話意思係咩');
    const leaksAnswer = item.expected && item.prompt.includes(item.expected);
    if (asksMeaning || leaksAnswer) {
      return null; // drop broken legacy entry
    }
  }

  return item;
}

function normalizeProgressForToday(raw: UserProgress): UserProgress {
  const today = getTodayDateKey();
  const next: UserProgress = { ...raw };

  // Auto-clean any legacy broken Mistake Bank items
  if (next.mistakeBank) {
    const cleanedBank: Record<string, MistakeItem> = {};
    for (const [k, v] of Object.entries(next.mistakeBank)) {
      const fixed = sanitizeMistakeItem(v);
      if (fixed) cleanedBank[k] = fixed;
    }
    next.mistakeBank = cleanedBank;
  }

  // Ensure ch-01 is always unlocked
  if (!next.unlockedUnitIds || !next.unlockedUnitIds.includes('ch-01')) {
    next.unlockedUnitIds = Array.from(new Set(['ch-01', ...(next.unlockedUnitIds || [])]));
  }

  if (!next.daily || next.daily.dateKey !== today) {
    next.daily = {
      dateKey: today,
      srsReviews: 0,
      conjugations: 0,
      lessonsCompleted: 0,
      mistakesCleared: 0,
      kanaDrills: 0,
      claimedMissionIds: [],
    };
  }

  if (next.lastActiveDate && next.lastActiveDate !== today) {
    const last = new Date(`${next.lastActiveDate}T00:00:00`);
    const now = new Date(`${today}T00:00:00`);
    const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      next.streak = (next.streak || 0) + 1;
    } else if (diffDays === 2 && (next.streakFreezes || 0) > 0) {
      next.streakFreezes -= 1;
      next.streak = (next.streak || 0) + 1;
    } else if (diffDays > 1) {
      next.streak = 1;
    }
    next.lastActiveDate = today;
  }

  return next;
}

function loadLocalProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as UserProgress;
    return normalizeProgressForToday({ ...createInitialProgress(), ...parsed });
  } catch {
    return createInitialProgress();
  }
}

interface AppContextValue {
  progress: UserProgress;
  user: User | null;
  isFirebaseConfigured: boolean;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  syncError: string | null;
  authError: string | null;
  clearAuthError: () => void;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  addXp: (amount: number, combo?: number) => void;
  recordSRSReview: (itemId: string, correct: boolean, qualityOverride?: number) => void;
  recordConjugationHit: (vocabId: string, formKey: ConjugationFormKey, correct: boolean, combo?: number) => void;
  recordKanaHit: (correct: boolean, combo?: number) => void;
  completeUnitLesson: (unitId: string) => void;
  completeUnitDrill: (unitId: string) => void;
  completeUnitBoss: (unitId: string) => void;
  recordChapterTestPass: (chapterId: string, testKind: 'vocab' | 'tense' | 'boss' | 'ai', grade?: TestGrade) => boolean;
  recordChapterTestFail: (chapterId: string, testKind: 'vocab' | 'tense' | 'boss' | 'ai') => void;
  recordMilestoneGrade: (milestoneId: string, grade: TestGrade, passed: boolean) => void;
  unlockAllForTesting: () => void;
  clearChapterTestRecord: (chapterId: string, testKind: 'vocab' | 'tense' | 'boss' | 'ai') => void;
  clearAllMistakes: () => void;
  unlockUnit: (unitId: string) => void;
  addMistake: (mistake: Omit<MistakeItem, 'wrongCount' | 'clearedCount' | 'updatedAt'>) => void;
  resolveMistake: (mistakeId: string, correct: boolean) => void;
  claimDailyMission: (missionId: string) => void;
  saveJLPTAttempt: (result: JLPTAttemptResult) => void;
  updatePreferences: (patch: Partial<UserProgress['preferences']>) => void;
  resetAllProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<UserProgress>(() => loadLocalProgress());
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const hydratingCloudRef = useRef<boolean>(false);

  useEffect(() => {
    const root = document.documentElement;
    if (progress.preferences.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.preferences.darkMode]);

  useEffect(() => {
    // Do not overwrite localStorage or Firestore while switching/hydrating a cloud account!
    if (hydratingCloudRef.current) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      localStorage.setItem(LOCAL_OWNER_KEY, user ? user.uid : 'guest');
    } catch {
      // ignore
    }

    if (user && isFirebaseConfigured) {
      setSyncStatus('syncing');
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = window.setTimeout(async () => {
        if (hydratingCloudRef.current) return;
        try {
          await saveCloudProgress(user.uid, progress, {
            email: user.email ?? undefined,
            displayName: user.displayName ?? undefined,
            photoURL: user.photoURL ?? undefined,
            lastLoginAt: Date.now(),
          });
          setSyncError(null);
          setSyncStatus('synced');
        } catch (err) {
          console.error('Firestore save error:', err);
          setSyncError(err instanceof Error ? err.message : 'Firestore 寫入失敗');
          setSyncStatus('error');
        }
      }, 900);
    } else {
      setSyncStatus('local');
    }
  }, [progress, user]);

  useEffect(() => {
    const unsub = subscribeToAuth(async (firebaseUser) => {
      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }

      if (firebaseUser) {
        hydratingCloudRef.current = true;
        setUser(firebaseUser);
        setSyncStatus('syncing');
        try {
          const cloud = await loadCloudProgress(firebaseUser.uid);
          const localOwner = localStorage.getItem(LOCAL_OWNER_KEY);

          const profileMeta = {
            email: firebaseUser.email ?? undefined,
            displayName: firebaseUser.displayName ?? undefined,
            photoURL: firebaseUser.photoURL ?? undefined,
            lastLoginAt: Date.now(),
          };

          if (cloud) {
            // ALWAYS trust this account's own Cloud Firestore record — never overwrite it with
            // another account's leftover localStorage data!
            const normalized = normalizeProgressForToday({
              ...createInitialProgress(),
              ...cloud,
              accountProfile: { ...cloud.accountProfile, ...profileMeta },
            });
            setProgress(normalized);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
            localStorage.setItem(LOCAL_OWNER_KEY, firebaseUser.uid);
            // Backfill accountProfile if missing in older cloud docs
            if (!cloud.accountProfile?.email && profileMeta.email) {
              await saveCloudProgress(firebaseUser.uid, normalized, profileMeta);
            }
          } else {
            // Cloud document doesn't exist yet for this UID (brand new account OR admin deleted it).
            // ONLY migrate local progress if it genuinely belongs to an unauthenticated Guest with activity!
            const localGuestProgress = localOwner === 'guest' ? loadLocalProgress() : null;
            const hasGuestActivity = Boolean(
              localGuestProgress &&
                (localGuestProgress.xp > 0 ||
                  localGuestProgress.completedBossUnitIds.length > 0 ||
                  Object.keys(localGuestProgress.chapterTestsPassed ?? {}).length > 0)
            );
            const initialForUser: UserProgress = hasGuestActivity && localGuestProgress
              ? normalizeProgressForToday({ ...localGuestProgress, accountProfile: profileMeta })
              : { ...createInitialProgress(), accountProfile: profileMeta };

            setProgress(initialForUser);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(initialForUser));
            localStorage.setItem(LOCAL_OWNER_KEY, firebaseUser.uid);
            await saveCloudProgress(firebaseUser.uid, initialForUser, profileMeta);
          }

          localStorage.setItem(LAST_SYNCED_UID_KEY, firebaseUser.uid);
          setSyncError(null);
          setSyncStatus('synced');
        } catch (err) {
          console.error('Firestore initial sync error:', err);
          setSyncError(err instanceof Error ? err.message : 'Firestore 連線失敗');
          setSyncStatus('error');
        } finally {
          hydratingCloudRef.current = false;
        }
      } else {
        setUser(null);
        const prevOwner = localStorage.getItem(LOCAL_OWNER_KEY);
        // If signing out from a Google account, wipe cached progress so the next account NEVER inherits it!
        if (prevOwner && prevOwner !== 'guest') {
          const fresh = createInitialProgress();
          setProgress(fresh);
          localStorage.removeItem(STORAGE_KEY);
          localStorage.setItem(LOCAL_OWNER_KEY, 'guest');
        }
        localStorage.removeItem(LAST_SYNCED_UID_KEY);
        setSyncStatus('local');
      }
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mutate = (updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => ({
      ...updater(prev),
      lastActiveDate: getTodayDateKey(),
      updatedAt: Date.now(),
    }));
  };

  const loginWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google 登入失敗。');
    }
  };

  const logout = async () => {
    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    const keptPrefs = progress.preferences;
    await signOutGoogle();
    setUser(null);
    const fresh: UserProgress = {
      ...createInitialProgress(),
      preferences: keptPrefs,
    };
    setProgress(fresh);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LAST_SYNCED_UID_KEY);
    localStorage.setItem(LOCAL_OWNER_KEY, 'guest');
    setSyncStatus('local');
  };

  // Silently rebalance per-question XP (~30% of original) so 50 levels feel rewarding across 24 units
  const addXp = (amount: number, combo = 0) => {
    const scaled = Math.max(1, Math.round(amount * 0.3));
    mutate((prev) => ({
      ...prev,
      xp: prev.xp + scaled,
      bestCombo: Math.max(prev.bestCombo, combo),
    }));
  };

  const recordSRSReview = (itemId: string, correct: boolean, qualityOverride?: number) => {
    mutate((prev) => ({
      ...prev,
      srsCards: {
        ...prev.srsCards,
        [itemId]: updateSRSCard(prev.srsCards[itemId], itemId, correct, qualityOverride),
      },
      daily: {
        ...prev.daily,
        srsReviews: prev.daily.srsReviews + 1,
      },
    }));
  };

  const recordConjugationHit = (
    vocabId: string,
    formKey: ConjugationFormKey,
    correct: boolean,
    combo = 0
  ) => {
    const cardKey = `${vocabId}::${formKey}`;
    mutate((prev) => ({
      ...prev,
      xp: prev.xp + (correct ? 3 + Math.min(Math.floor(combo / 3), 3) : 0),
      bestCombo: Math.max(prev.bestCombo, combo),
      srsCards: {
        ...prev.srsCards,
        [cardKey]: updateSRSCard(prev.srsCards[cardKey], cardKey, correct),
      },
      daily: {
        ...prev.daily,
        srsReviews: prev.daily.srsReviews + 1,
        conjugations: prev.daily.conjugations + (correct ? 1 : 0),
      },
    }));
  };

  const recordKanaHit = (correct: boolean, combo = 0) => {
    mutate((prev) => ({
      ...prev,
      xp: prev.xp + (correct ? 1 + (combo >= 5 ? 1 : 0) : 0),
      bestCombo: Math.max(prev.bestCombo, combo),
      daily: {
        ...prev.daily,
        kanaDrills: prev.daily.kanaDrills + (correct ? 1 : 0),
      },
    }));
  };

  const completeUnitLesson = (unitId: string) => {
    mutate((prev) => {
      const already = prev.completedLessonUnitIds.includes(unitId);
      return {
        ...prev,
        xp: prev.xp + (already ? 8 : 25),
        completedLessonUnitIds: already
          ? prev.completedLessonUnitIds
          : [...prev.completedLessonUnitIds, unitId],
        daily: {
          ...prev.daily,
          lessonsCompleted: prev.daily.lessonsCompleted + 1,
        },
      };
    });
  };

  const completeUnitDrill = (unitId: string) => {
    mutate((prev) => {
      const already = prev.completedDrillUnitIds.includes(unitId);
      return {
        ...prev,
        xp: prev.xp + (already ? 10 : 30),
        completedDrillUnitIds: already
          ? prev.completedDrillUnitIds
          : [...prev.completedDrillUnitIds, unitId],
      };
    });
  };

  const completeUnitBoss = (unitId: string) => {
    mutate((prev) => {
      const already = prev.completedBossUnitIds.includes(unitId);
      const chapterIndex = CHAPTERS.findIndex((c) => c.id === unitId);
      const nextChapter = chapterIndex >= 0 ? CHAPTERS[chapterIndex + 1] : undefined;
      const unlocked = new Set(prev.unlockedUnitIds);
      unlocked.add(unitId);
      if (nextChapter) unlocked.add(nextChapter.id);

      return {
        ...prev,
        xp: prev.xp + (already ? 15 : 55),
        unlockedUnitIds: Array.from(unlocked),
        completedBossUnitIds: already
          ? prev.completedBossUnitIds
          : [...prev.completedBossUnitIds, unitId],
        daily: {
          ...prev.daily,
          lessonsCompleted: prev.daily.lessonsCompleted + 1,
        },
      };
    });
  };

  const recordChapterTestPass = (
    chapterId: string,
    testKind: 'vocab' | 'tense' | 'boss' | 'ai',
    grade: TestGrade = 'A'
  ): boolean => {
    const chapterIndex = CHAPTERS.findIndex((c) => c.id === chapterId);
    const chapter = CHAPTERS[chapterIndex];
    const nextChapter = chapterIndex >= 0 ? CHAPTERS[chapterIndex + 1] : undefined;
    const prevRecord = progress.chapterTestsPassed?.[chapterId] ?? {};
    const nextRecord = { ...prevRecord, [testKind]: true };
    // AI challenge is optional and NEVER unlocks/counts as Boss or main progression!
    const allPassed =
      testKind === 'ai'
        ? false
        : chapter?.isVocabOnly
        ? Boolean(nextRecord.vocab && nextRecord.boss)
        : Boolean(nextRecord.vocab && nextRecord.tense && nextRecord.boss);

    mutate((prev) => {
      const existing = prev.chapterTestsPassed?.[chapterId] ?? {};
      const updated = { ...existing, [testKind]: true };
      const existingGrades = prev.chapterTestGrades?.[chapterId] ?? {};
      const bestGrade = pickHigherGrade(existingGrades[testKind], grade);
      const unlocked = new Set(prev.unlockedUnitIds);
      if (chapterIndex >= 0) {
        unlocked.add(chapterId);
      }
      const completedBoss = new Set(prev.completedBossUnitIds);

      if (chapterIndex >= 0 && allPassed) {
        completedBoss.add(chapterId);
        if (nextChapter) unlocked.add(nextChapter.id);
      }

      const firstTimeThisTest = !existing[testKind];
      const xpBonus =
        testKind === 'ai'
          ? firstTimeThisTest
            ? 30
            : 12
          : firstTimeThisTest
          ? testKind === 'boss'
            ? 60
            : 35
          : 12;

      return {
        ...prev,
        xp: prev.xp + xpBonus,
        unlockedUnitIds: Array.from(unlocked),
        completedBossUnitIds: Array.from(completedBoss),
        chapterTestsPassed: {
          ...(prev.chapterTestsPassed ?? {}),
          [chapterId]: updated,
        },
        chapterTestGrades: {
          ...(prev.chapterTestGrades ?? {}),
          [chapterId]: {
            ...existingGrades,
            [testKind]: bestGrade,
          },
        },
        daily: {
          ...prev.daily,
          lessonsCompleted: prev.daily.lessonsCompleted + (firstTimeThisTest && testKind !== 'ai' ? 1 : 0),
        },
      };
    });

    return allPassed;
  };

  const recordChapterTestFail = (chapterId: string, testKind: 'vocab' | 'tense' | 'boss' | 'ai') => {
    mutate((prev) => {
      const existingGrades = prev.chapterTestGrades?.[chapterId] ?? {};
      const nextGrade = pickHigherGrade(existingGrades[testKind], 'F');
      return {
        ...prev,
        chapterTestGrades: {
          ...(prev.chapterTestGrades ?? {}),
          [chapterId]: {
            ...existingGrades,
            [testKind]: nextGrade,
          },
        },
      };
    });
  };

  const recordMilestoneGrade = (milestoneId: string, grade: TestGrade, passed: boolean) => {
    mutate((prev) => {
      const existing = prev.milestoneGrades?.[milestoneId];
      const best = pickHigherGrade(existing, grade);
      const firstPass = passed && (!existing || existing === 'F');
      return {
        ...prev,
        xp: prev.xp + (passed ? (firstPass ? 120 : 30) : 0),
        milestoneGrades: {
          ...(prev.milestoneGrades ?? {}),
          [milestoneId]: best,
        },
        daily: {
          ...prev.daily,
          lessonsCompleted: prev.daily.lessonsCompleted + (firstPass ? 1 : 0),
        },
      };
    });
  };

  const unlockAllForTesting = () => {
    const allIds = CHAPTERS.map((c) => c.id);
    mutate((prev) => ({
      ...prev,
      unlockedUnitIds: allIds,
      completedBossUnitIds: allIds,
    }));
  };

  const clearChapterTestRecord = (
    chapterId: string,
    testKind: 'vocab' | 'tense' | 'boss' | 'ai'
  ) => {
    mutate((prev) => {
      const nextPassed = { ...(prev.chapterTestsPassed?.[chapterId] ?? {}) };
      delete nextPassed[testKind];
      const nextGrades = { ...(prev.chapterTestGrades?.[chapterId] ?? {}) };
      delete nextGrades[testKind];

      const ch = CHAPTERS.find((c) => c.id === chapterId);
      const stillAllPassed = ch?.isVocabOnly
        ? Boolean(nextPassed.vocab && nextPassed.boss)
        : Boolean(nextPassed.vocab && nextPassed.tense && nextPassed.boss);

      return {
        ...prev,
        completedBossUnitIds: stillAllPassed
          ? prev.completedBossUnitIds
          : prev.completedBossUnitIds.filter((id) => id !== chapterId),
        chapterTestsPassed: {
          ...(prev.chapterTestsPassed ?? {}),
          [chapterId]: nextPassed,
        },
        chapterTestGrades: {
          ...(prev.chapterTestGrades ?? {}),
          [chapterId]: nextGrades,
        },
      };
    });
  };

  const clearAllMistakes = () => {
    mutate((prev) => ({
      ...prev,
      mistakeBank: {},
    }));
  };

  const unlockUnit = (unitId: string) => {
    mutate((prev) => ({
      ...prev,
      unlockedUnitIds: Array.from(new Set([...prev.unlockedUnitIds, unitId])),
    }));
  };

  const addMistake = (mistake: Omit<MistakeItem, 'wrongCount' | 'clearedCount' | 'updatedAt'>) => {
    mutate((prev) => {
      const existing = prev.mistakeBank[mistake.id];
      const candidate: MistakeItem = {
        ...mistake,
        wrongCount: (existing?.wrongCount ?? 0) + 1,
        clearedCount: existing?.clearedCount ?? 0,
        updatedAt: Date.now(),
      };
      const sanitized = sanitizeMistakeItem(candidate);
      if (!sanitized) return prev;
      return {
        ...prev,
        mistakeBank: {
          ...prev.mistakeBank,
          [mistake.id]: sanitized,
        },
      };
    });
  };

  const resolveMistake = (mistakeId: string, correct: boolean) => {
    mutate((prev) => {
      const item = prev.mistakeBank[mistakeId];
      if (!item) return prev;
      const nextBank = { ...prev.mistakeBank };

      if (correct) {
        delete nextBank[mistakeId];
        return {
          ...prev,
          xp: prev.xp + 5,
          mistakeBank: nextBank,
          daily: {
            ...prev.daily,
            mistakesCleared: prev.daily.mistakesCleared + 1,
            srsReviews: prev.daily.srsReviews + 1,
          },
        };
      } else {
        nextBank[mistakeId] = {
          ...item,
          wrongCount: item.wrongCount + 1,
          updatedAt: Date.now(),
        };
        return {
          ...prev,
          mistakeBank: nextBank,
        };
      }
    });
  };

  const claimDailyMission = (missionId: string) => {
    const mission = getDailyMissions(progress.daily.dateKey).find((m) => m.id === missionId);
    if (!mission) return;
    mutate((prev) => {
      if (prev.daily.claimedMissionIds.includes(missionId)) return prev;
      return {
        ...prev,
        xp: prev.xp + mission.xpReward,
        streakFreezes: prev.streakFreezes + (mission.grantsStreakFreeze ? 1 : 0),
        daily: {
          ...prev.daily,
          claimedMissionIds: [...prev.daily.claimedMissionIds, missionId],
        },
      };
    });
  };

  const saveJLPTAttempt = (result: JLPTAttemptResult) => {
    mutate((prev) => ({
      ...prev,
      xp: prev.xp + (result.passed ? 200 : 80),
      jlptHistory: [result, ...prev.jlptHistory].slice(0, 20),
    }));
  };

  const updatePreferences = (patch: Partial<UserProgress['preferences']>) => {
    mutate((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  };

  const resetAllProgress = () => {
    setProgress(createInitialProgress());
  };

  return (
    <AppContext.Provider
      value={{
        progress,
        user,
        isFirebaseConfigured,
        syncStatus,
        syncError,
        authError,
        clearAuthError: () => setAuthError(null),
        loginWithGoogle,
        logout,
        addXp,
        recordSRSReview,
        recordConjugationHit,
        recordKanaHit,
        completeUnitLesson,
        completeUnitDrill,
        completeUnitBoss,
        recordChapterTestPass,
        recordChapterTestFail,
        recordMilestoneGrade,
        unlockAllForTesting,
        clearChapterTestRecord,
        clearAllMistakes,
        unlockUnit,
        addMistake,
        resolveMistake,
        claimDailyMission,
        saveJLPTAttempt,
        updatePreferences,
        resetAllProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
