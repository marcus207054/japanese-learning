export interface ConjugationRuleCard {
  id: string;
  title: string;
  level: 'N5' | 'N4';
  summary: string;
  formula: string;
  examples: Array<{ base: string; result: string; note: string }>;
}

export const CONJUGATION_RULE_CARDS: ConjugationRuleCard[] = [
  {
    id: 'verb-groups',
    title: '日文動詞三大分類',
    level: 'N5',
    summary: '所有日文動詞都分為第一類五段動詞（う動詞）、第二類一段動詞（る動詞）同第三類不規則動詞（する・来る）。',
    formula: '一段多數係 -iru/-eru 結尾直接去 る；五段按五十音 a-i-u-e-o 五行轉換！',
    examples: [
      { base: '食べる (たべる)', result: '一段動詞', note: '去 る → たべ + ます / ない / て' },
      { base: '飲む (のむ)', result: '五段動詞', note: 'む 按五行轉：ま・み・む・め・も' },
      { base: 'する / 来る', result: '不規則動詞', note: '使用率極高，必須直接背熟！' },
    ],
  },
  {
    id: 'te-ta-song',
    title: '五段動詞 て形・た形 音變口訣',
    level: 'N5',
    summary: 'て形同た形嘅音變完全一樣，只要將 て/で 換成 た/だ 就搞掂！',
    formula: 'う・つ・る → って｜ぬ・ぶ・む → んで｜く → いて｜ぐ → いで｜す → して',
    examples: [
      { base: '買う・待つ・取る', result: '買って・待って・取って', note: 'う・つ・る 促音便 → って / った' },
      { base: '死ぬ・遊ぶ・飲む', result: '死んで・遊んで・飲んで', note: 'ぬ・ぶ・む 撥音便 → んで / んだ' },
      { base: '行く（必考例外！）', result: '行って / 行った', note: '唯一 く 結尾變 って 嘅動詞！' },
    ],
  },
  {
    id: 'nai-form',
    title: '普通否定（ない形）同過去否定',
    level: 'N5',
    summary: '五段轉去 あ段加 ない（注意 う 轉 わ！），一段直接去 る 加 ない。過去否定將 ない 變 なかった。',
    formula: '五段：u → a + ない（う→わない）｜一段：去 る + ない',
    examples: [
      { base: '買う (かう)', result: '買わない (かわない)', note: 'う 要變 わ，千祈唔好變 あ！' },
      { base: '来る (くる)', result: '来ない (こない)', note: '漢字讀音由 く 變成 こ' },
      { base: 'ある', result: 'ない / なかった', note: '特別例外，直接係 ない' },
    ],
  },
  {
    id: 'n4-potential-volitional',
    title: 'N4 可能形（「做到」）同 意向形（「不如…」）',
    level: 'N4',
    summary: '可能形：五段轉 え段加 る、一段加 られる。意向形：五段轉 お段加 う、一段加 よう。',
    formula: '可能形：え段 + る / られる｜意向形：お段 + う / よう',
    examples: [
      { base: '話す (はなす)', result: '話せる / 話そう', note: 'す → せる（識講）/ そう（傾下啦）' },
      { base: '見る (みる)', result: '見られる / 見よう', note: '一段去 る 加 られる / よう' },
      { base: 'する', result: 'できる / しよう', note: 'する 嘅可能形永遠係 できる！' },
    ],
  },
  {
    id: 'n4-passive-causative',
    title: 'N4 被動（受け身）、使役（使役）同 使役被動',
    level: 'N4',
    summary: '全部用五段 あ段！被動加 れる/られる（「俾人…」），使役加 せる/させる（「叫／俾人做」），使役被動係「被迫去做」。',
    formula: '被動：あ段 + れる/られる｜使役：あ段 + せる/させる｜命令：え段 / ろ',
    examples: [
      { base: '褒める (ほめる)', result: '褒められる', note: '俾人讚（一段被動）' },
      { base: '書く (かく)', result: '書かれる / 書かせる', note: '被寫 / 叫人寫' },
      { base: '食べる (たべる)', result: '食べさせられる', note: '被迫去食（使役被動）' },
    ],
  },
];
