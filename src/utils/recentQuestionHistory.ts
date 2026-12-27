/**
 * 跨場次防重複出題記憶庫（LocalStorage）
 * 記錄每個章節最近考過／練過嘅題目簽章（signature），
 * 下次再入測驗或練習時自動優先抽「未見過／最耐未見」嘅題目，杜絕死背同一組題！
 */

const HISTORY_KEY = 'kotoba_dojo_recent_q_history_v1';
const FORMAT_HISTORY_KEY = 'kotoba_dojo_last_format_v2';
const MAX_PER_BUCKET = 180;

type HistoryMap = Record<string, string[]>;
export interface FormatStreakRecord {
  format: string;
  streak: number;
}
type FormatMap = Record<string, FormatStreakRecord>;

function loadFormatMap(): FormatMap {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(FORMAT_HISTORY_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as FormatMap;
  } catch {
    return {};
  }
}

function saveFormatMap(map: FormatMap): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const keys = Object.keys(map);
    const trimmed =
      keys.length > 2000
        ? Object.fromEntries(keys.slice(-1500).map((k) => [k, map[k]]))
        : map;
    localStorage.setItem(FORMAT_HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage errors
  }
}

export function getLastFormats(): FormatMap {
  return loadFormatMap();
}

export function recordLastFormats(updates: Record<string, string>): void {
  if (typeof localStorage === 'undefined') return;
  const entries = Object.entries(updates);
  if (entries.length === 0) return;
  const prev = loadFormatMap();
  for (const [k, fmt] of entries) {
    const old = prev[k];
    if (old && old.format === fmt) {
      prev[k] = { format: fmt, streak: old.streak + 1 };
    } else {
      prev[k] = { format: fmt, streak: 1 };
    }
  }
  saveFormatMap(prev);
}

function loadHistory(): HistoryMap {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as HistoryMap;
  } catch {
    return {};
  }
}

function saveHistory(map: HistoryMap): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors (e.g., SSR / Node self-test / quota)
  }
}

export function getRecentSignatures(bucketKey: string): string[] {
  if (typeof localStorage === 'undefined') return [];
  const map = loadHistory();
  return map[bucketKey] ?? [];
}

export function recordSeenSignatures(bucketKey: string, signatures: string[]): void {
  if (typeof localStorage === 'undefined' || signatures.length === 0) return;
  const map = loadHistory();
  const prev = map[bucketKey] ?? [];
  // Keep latest order: remove duplicates of incoming then append to end
  const incomingSet = new Set(signatures);
  const merged = [...prev.filter((s) => !incomingSet.has(s)), ...signatures];
  map[bucketKey] = merged.slice(-MAX_PER_BUCKET);
  saveHistory(map);
}

/**
 * 根據最近出現順序排序候選池：
 * 1. 從未見過嘅排最前（內部隨機打亂）
 * 2. 最耐之前見過嘅排中間
 * 3. 剛剛見過嘅排最後
 */
export function prioritizeFreshItems<T>(
  items: T[],
  getSig: (item: T) => string,
  recentOrder: string[]
): T[] {
  const rankMap = new Map<string, number>();
  recentOrder.forEach((sig, idx) => rankMap.set(sig, idx));

  const unseen: T[] = [];
  const seen: Array<{ item: T; rank: number }> = [];

  for (const item of items) {
    const sig = getSig(item);
    const rank = rankMap.get(sig);
    if (rank === undefined) {
      unseen.push(item);
    } else {
      seen.push({ item, rank });
    }
  }

  // Shuffle unseen randomly
  for (let i = unseen.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [unseen[i], unseen[j]] = [unseen[j], unseen[i]];
  }

  // Sort seen oldest-first (with tiny jitter so even repeats don't lock into a rigid cycle)
  seen.sort((a, b) => a.rank - b.rank + (Math.random() - 0.5) * 4);

  return [...unseen, ...seen.map((s) => s.item)];
}
