import { DailyMission } from '../types';

const MISSION_POOL: DailyMission[] = [
  {
    id: 'm-srs-15',
    title: '主動回憶衝刺',
    description: '完成 15 次 SRS 詞彙或者動詞活用複習',
    metric: 'srsReviews',
    target: 15,
    xpReward: 120,
    grantsStreakFreeze: true,
  },
  {
    id: 'm-conj-10',
    title: '活用道場鍛鍊',
    description: '喺活用道場答啱 10 條動詞／形容詞變化',
    metric: 'conjugations',
    target: 10,
    xpReward: 100,
  },
  {
    id: 'm-lesson-1',
    title: '路線開拓者',
    description: '完成 1 個學習路線單元課堂或 Boss 戰',
    metric: 'lessonsCompleted',
    target: 1,
    xpReward: 90,
  },
  {
    id: 'm-mistake-5',
    title: '錯題庫清道夫',
    description: '喺錯題庫重新擊敗 5 條弱項題目',
    metric: 'mistakesCleared',
    target: 5,
    xpReward: 110,
  },
  {
    id: 'm-kana-15',
    title: '50音閃電熱身',
    description: '喺 50音極速挑戰答中 15 個假名',
    metric: 'kanaDrills',
    target: 15,
    xpReward: 80,
  },
];

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyMissions(dateKey = getTodayDateKey()): DailyMission[] {
  const seed = dateKey.split('-').reduce((acc, part) => acc + Number(part), 0);
  const core = [MISSION_POOL[0], MISSION_POOL[1], MISSION_POOL[2]];
  const fourth = seed % 2 === 0 ? MISSION_POOL[3] : MISSION_POOL[4];
  return [...core, fourth];
}
