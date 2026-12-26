import { ConjugationFormKey } from '../types';

export interface TenseGroupRule {
  groupName: string;
  badgeColor: string;
  rule: string;
  shiftTable?: Array<{ from: string; to: string; example: string }>;
  examples: Array<{ base: string; result: string; steps: string }>;
}

export interface DetailedTenseGuide {
  key: ConjugationFormKey;
  title: string;
  level: 'N5' | 'N4';
  whenToUse: string;
  howToDistinguish?: string;
  groups: TenseGroupRule[];
  exceptions: string[];
}

/**
 * 22 種 N5–N4 時態「手把手詳細變形教學」（廣東話）
 * 清楚列明五段（逐個假名對照表）、一段、不規則、い/な形容詞點變，仲有必記例外！
 */
export const DETAILED_TENSE_GUIDES: Record<ConjugationFormKey, DetailedTenseGuide> = {
  dictionary: {
    key: 'dictionary',
    title: '辭書形（辞書形／原形）',
    level: 'N5',
    whenToUse: '字典查到嘅原本形態，亦係朋友口語嘅「現在／未來肯定」講法。所有其他時態都係由呢個形態變出嚟！',
    howToDistinguish: '記住所有日文動詞原形最後一個字一定係「う段」（う・く・ぐ・す・つ・ぬ・ぶ・む・る）！',
    groups: [
      {
        groupName: '五段動詞（う動詞 / 第一類）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '凡係非「る」結尾（う・く・ぐ・す・つ・ぬ・ぶ・む），或者「る」前面係 a / u / o 音（如 分かる、乗る），99% 係五段動詞！',
        examples: [
          { base: '行く（いく）', result: '詞尾：く', steps: '非 る 結尾 → 必屬五段動詞' },
          { base: '飲む（のむ）', result: '詞尾：む', steps: '非 る 結尾 → 必屬五段動詞' },
          { base: '買う（かう）', result: '詞尾：う', steps: '非 る 結尾 → 必屬五段動詞' },
        ],
      },
      {
        groupName: '一段動詞（る動詞 / 第二類）',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
        rule: '「る」結尾，而且「る」前面嗰個字係 い段（-iru）或者 え段（-eru）音。變形最簡單：直接去掉「る」就搞掂！',
        examples: [
          { base: '食べる（たべる）', result: '詞幹：たべ', steps: 'べ 係 え段 + る → 一段動詞' },
          { base: '見る（みる）', result: '詞幹：み', steps: 'み 係 い段 + る → 一段動詞' },
        ],
      },
      {
        groupName: '不規則動詞（第三類）',
        badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
        rule: '全日文只有兩個不規則動詞：「する（做／〜する複合動詞）」同「来る（くる＝嚟）」，直接背熟佢哋嘅變化！',
        examples: [
          { base: '勉強する', result: 'する 類', steps: '所有「名詞＋する」都跟 する 變' },
          { base: '来る（くる）', result: 'くる 類', steps: '漢字「来」讀音會隨時態變 く/き/こ' },
        ],
      },
    ],
    exceptions: [
      '「假一段」五段動詞必記：帰る（かえる）、走る（はしる）、切る（きる）、入る（はいる）、知る（しる）、要る（いる）— 雖然係 -eru/-iru 結尾，但全部係五段動詞！',
    ],
  },

  masu: {
    key: 'masu',
    title: 'ます形（禮貌現在／未來肯定）',
    level: 'N5',
    whenToUse: '對老師、同事、陌生人講「會做…／每日做…」最基本嘅禮貌形！',
    howToDistinguish: '記住口訣：五段「う段轉い段 + ます」｜一段「去 る + ます」｜する→します｜来る→きます！',
    groups: [
      {
        groupName: '五段動詞（う段 → い段 + ます）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '將最尾嗰個平假名，喺 50音表由「う段」向上移一格去「い段」，再加「ます」！',
        shiftTable: [
          { from: 'う → い', to: 'います', example: '買う(かう) → 買います(かいます)' },
          { from: 'く → き', to: 'きます', example: '行く(いく) → 行きます(いきます)' },
          { from: 'ぐ → ぎ', to: 'ぎます', example: '泳ぐ(およぐ) → 泳ぎます(およぎます)' },
          { from: 'す → し', to: 'します', example: '話す(はなす) → 話します(はなします)' },
          { from: 'つ → ち', to: 'ちます', example: '待つ(まつ) → 待ちます(まちます)' },
          { from: 'ぬ → に', to: 'にます', example: '死ぬ(しぬ) → 死にます(しにます)' },
          { from: 'ぶ → び', to: 'びます', example: '遊ぶ(あそぶ) → 遊びます(あそびます)' },
          { from: 'む → み', to: 'みます', example: '飲む(のむ) → 飲みます(のみます)' },
          { from: 'る → り', to: 'ります', example: '帰る(かえる) → 帰ります(かえります)' },
        ],
        examples: [
          { base: '行く（いく）', result: '行きます（いきます）', steps: '① 認出「く」結尾係五段 → ②「く」轉 い段「き」→ ③ 加「ます」= いきます！' },
          { base: '飲む（のむ）', result: '飲みます（のみます）', steps: '① 詞尾「む」→ ② 轉 い段「み」→ ③ 加「ます」= のみます！' },
        ],
      },
      {
        groupName: '一段動詞（去 る + ます）',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
        rule: '完全唔使轉音！直接刪除最後嘅「る」，接上「ます」。',
        examples: [
          { base: '食べる（たべる）', result: '食べます（たべます）', steps: '去「る」剩「たべ」+ ます = たべます' },
          { base: '見る（みる）', result: '見ます（みます）', steps: '去「る」剩「み」+ ます = みます' },
        ],
      },
      {
        groupName: '不規則動詞（する・来る）',
        badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
        rule: '固定變化，直接記熟：する → します；来る（くる）→ 来ます（きます）。',
        examples: [
          { base: '勉強する', result: '勉強します（べんきょうします）', steps: 'する 直接變 します' },
          { base: '来る（くる）', result: '来ます（きます）', steps: '讀音由「く」變「き」+ ます' },
        ],
      },
      {
        groupName: 'い形容詞 ／ な形容詞',
        badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
        rule: '形容詞唔用 ます，禮貌肯定直接加「です」！（高い→高いです；静か→静かです）',
        examples: [
          { base: '高い（たかい）', result: '高いです', steps: 'い形容詞直接加 です' },
          { base: '静か（しずか）', result: '静かです', steps: 'な形容詞詞幹直接加 です' },
        ],
      },
    ],
    exceptions: [
      '敬語五段動詞「いらっしゃる」嘅 ます形係「いらっしゃいます」（唔係 いらっしゃります）。',
    ],
  },

  masen: {
    key: 'masen',
    title: 'ません形（禮貌現在／未來否定）',
    level: 'N5',
    whenToUse: '禮貌表達「唔做…／唔會做…」。只要識 ます形，將「ます」換成「ません」即成！',
    groups: [
      {
        groupName: '所有動詞（ます → ません）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '第一步先變成 ます形（五段 u→i、一段去る、する→し、来る→き），第二步將「ます」改做「ません」！',
        examples: [
          { base: '行く（いく）', result: '行きません（いきません）', steps: 'く→き + ません = いきません' },
          { base: '食べる（たべる）', result: '食べません（たべません）', steps: '去 る + ません = たべません' },
          { base: '来る（くる）', result: '来ません（きません）', steps: '不規則：くる → きません' },
        ],
      },
      {
        groupName: 'い形容詞 ／ な形容詞 禮貌否定',
        badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
        rule: 'い形容詞：去「い」加「くないです」（いい → よくないです）｜な形容詞：加「じゃないです」。',
        examples: [
          { base: '高い（たかい）', result: '高くないです', steps: '去 い + くないです' },
          { base: 'きれい（な形）', result: 'きれいじゃないです', steps: 'な形容詞直接加 じゃないです' },
        ],
      },
    ],
    exceptions: ['「いい（好）」嘅否定係「よくないです」，千祈唔好講 いくないです！'],
  },

  mashita: {
    key: 'mashita',
    title: 'ました形（禮貌過去肯定）',
    level: 'N5',
    whenToUse: '禮貌講述過去「做咗…」。將 ます形嘅「ます」換成「ました」就搞掂！',
    groups: [
      {
        groupName: '所有動詞（ます → ました）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '五段（u→i）＋ ました｜一段（去る）＋ ました｜する → しました｜来る → きました。',
        examples: [
          { base: '行く（いく）', result: '行きました（いきました）', steps: 'く→き + ました = いきました' },
          { base: '食べる（たべる）', result: '食べました（たべました）', steps: '去 る + ました = たべました' },
        ],
      },
      {
        groupName: 'い形容詞 ／ な形容詞 禮貌過去',
        badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
        rule: 'い形容詞：去「い」加「かったです」（いい→よかったです）｜な形容詞：加「でした」。',
        examples: [
          { base: 'おいしい', result: 'おいしかったです', steps: '去 い + かったです' },
          { base: '静か', result: '静かでした', steps: 'な形容詞直接加 でした' },
        ],
      },
    ],
    exceptions: ['「いい」嘅過去肯定係「よかったです」。'],
  },

  masendeshita: {
    key: 'masendeshita',
    title: 'ませんでした形（禮貌過去否定）',
    level: 'N5',
    whenToUse: '禮貌講述過去「冇做…」。只要喺「ません」後面加「でした」即可！',
    groups: [
      {
        groupName: '所有動詞（ません + でした）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: 'ます詞幹 + ませんでした（五段 u→i、一段去る、する→し、来る→き）。',
        examples: [
          { base: '飲む（のむ）', result: '飲みませんでした', steps: 'む→み + ませんでした' },
          { base: '見る（みる）', result: '見ませんでした', steps: '去 る + ませんでした' },
        ],
      },
      {
        groupName: 'い形容詞 ／ な形容詞',
        badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
        rule: 'い形容詞：去 い + くなかったです｜な形容詞：+ じゃなかったです。',
        examples: [
          { base: '暑い（あつい）', result: '暑くなかったです', steps: '去 い + くなかったです' },
          { base: '元気', result: '元気じゃなかったです', steps: '加 じゃなかったです' },
        ],
      },
    ],
    exceptions: ['「いい」→「よくなかったです」。'],
  },

  tai: {
    key: 'tai',
    title: 'たい形（願望：好想做…）',
    level: 'N5',
    whenToUse: '表達自己想做某件事（「好想去日本」「好想食拉麵」）。變完之後當做 い形容詞咁用！',
    groups: [
      {
        groupName: '所有動詞（ます詞幹 + たい）',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
        rule: '用同 ます形完全一樣嘅詞幹（五段 u→i、一段去る、する→し、来る→き），將「ます」換成「たい」！',
        examples: [
          { base: '行く（いく）', result: '行きたい（いきたい）', steps: '行きます 去 ます + たい = いきたい' },
          { base: '食べる（たべる）', result: '食べたい（たべたい）', steps: '食べます 去 ます + たい = たべたい' },
          { base: '来る（くる）', result: '来たい（きたい）', steps: '来ます 去 ます + たい = きたい' },
        ],
      },
    ],
    exceptions: ['變出嚟嘅「〜たい」當做 い形容詞活用：食べたくない（唔想食）、食べたかった（之前好想食）。'],
  },

  te: {
    key: 'te',
    title: 'て形（連接／請求／進行／許可）',
    level: 'N5',
    whenToUse: '日文最重要嘅萬用形態！用於請求（〜てください）、進行式（〜ている）、問准許（〜てもいい）、串連動作！',
    groups: [
      {
        groupName: '五段動詞（四大音變口訣！）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '五段動詞變 て形要睇最尾嗰個字，分 5 組音變（超好用口訣：うつる→って、ぬぶむ→んで、く→いて、ぐ→いで、す→して）：',
        shiftTable: [
          { from: 'う・つ・る', to: 'って', example: '買う→買って / 待つ→待って / 帰る→帰って' },
          { from: 'ぬ・ぶ・む', to: 'んで', example: '死ぬ→死んで / 遊ぶ→遊んで / 飲む→飲んで' },
          { from: 'く', to: 'いて', example: '書く→書いて / 聞く→聞いて' },
          { from: 'ぐ（濁音）', to: 'いで', example: '泳ぐ→泳いで / 急ぐ→急いで' },
          { from: 'す', to: 'して', example: '話す→話して / 消す→消して' },
        ],
        examples: [
          { base: '飲む（のむ）', result: '飲んで（のんで）', steps: '「む」屬 ぬ・ぶ・む 組 → 變「んで」' },
          { base: '書く（かく）', result: '書いて（かいて）', steps: '「く」變「いて」' },
        ],
      },
      {
        groupName: '一段動詞（去 る + て）',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
        rule: '直接去「る」加「て」！完全唔使音變。',
        examples: [
          { base: '食べる（たべる）', result: '食べて（たべて）', steps: '去 る + て = たべて' },
        ],
      },
      {
        groupName: '不規則動詞 & 形容詞',
        badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
        rule: 'する→して｜来る→きて｜い形容詞：去い加くて（安い→安くて）｜な形容詞：加で（静か→静かで）。',
        examples: [
          { base: '来る（くる）', result: '来て（きて）', steps: '不規則：くる → きて' },
          { base: '安い（やすい）', result: '安くて（やすくて）', steps: '去 い + くて' },
        ],
      },
    ],
    exceptions: [
      '超級必考例外：「行く（いく）」雖然係 く 結尾，但佢嘅 て形係「行って（いって）」，千祈唔係 行いて！',
      '「いい」嘅 て形係「よくて」。',
    ],
  },

  nai: {
    key: 'nai',
    title: 'ない形（普通現在否定）',
    level: 'N5',
    whenToUse: '朋友口語講「唔做…」，以及「〜ないでください（唔好…）」「〜なければいけない（一定要…）」嘅基礎！',
    groups: [
      {
        groupName: '五段動詞（う段 → あ段 + ない，小心 う→わ！）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '將詞尾由「う段」轉去 50音第一行「あ段」再加 ない。唯一特別：「う」要轉「わ」（唔係 あ）！',
        shiftTable: [
          { from: 'う → わ（注意！）', to: 'わない', example: '買う→買わない / 使う→使わない' },
          { from: 'く → か', to: 'かない', example: '行く→行かない / 書く→書かない' },
          { from: 'ぐ → が', to: 'がない', example: '泳ぐ→泳がない' },
          { from: 'す → さ', to: 'さない', example: '話す→話さない' },
          { from: 'つ → た', to: 'たない', example: '待つ→待たない' },
          { from: 'ぬ・ぶ・む', to: 'な・ば・まない', example: '飲む→飲まない / 遊ぶ→遊ばない' },
          { from: 'る → ら', to: 'らない', example: '帰る→帰らない / 走る→走らない' },
        ],
        examples: [
          { base: '買う（かう）', result: '買わない（かわない）', steps: '詞尾「う」轉「わ」+ ない = かわない' },
        ],
      },
      {
        groupName: '一段動詞 & 不規則動詞',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
        rule: '一段：去「る」加「ない」｜する → しない｜来る（くる）→ 来ない（こない，讀音變 こ！）。',
        examples: [
          { base: '食べる（たべる）', result: '食べない（たべない）', steps: '去 る + ない' },
          { base: '来る（くる）', result: '来ない（こない）', steps: '讀音由 く 變 こ + ない！' },
        ],
      },
    ],
    exceptions: [
      '「ある（有）」嘅普通否定直接係「ない」（唔係 あらない！）。',
      'い形容詞：去 い 加 くない（いい→よくない）；な形容詞：加 じゃない。',
    ],
  },

  ta: {
    key: 'ta',
    title: 'た形（普通過去肯定）',
    level: 'N5',
    whenToUse: '朋友口語講「做咗…」，仲有用喺「〜たことがある（曾經試過）」「〜たほうがいい（最好…）」「〜たら（如果）」。',
    groups: [
      {
        groupName: '所有動詞（完全照搬 て形：て→た、で→だ！）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '唔使重背！只要識 て形，將最尾「て」變「た」、「で」變「だ」就 100% 搞掂！',
        shiftTable: [
          { from: 'う・つ・る', to: 'った', example: '買う→買った / 待つ→待った' },
          { from: 'ぬ・ぶ・む', to: 'んだ', example: '飲む→飲んだ / 遊ぶ→遊んだ' },
          { from: 'く → いた / ぐ → いだ', to: 'いた / いだ', example: '書く→書いた / 泳ぐ→泳いだ' },
          { from: 'す → した / 一段 → た', to: 'した / た', example: '話す→話した / 食べる→食べた' },
        ],
        examples: [
          { base: '行く（いく）', result: '行った（いった）', steps: '跟 て形例外 行って → 行った！' },
          { base: '来る（くる）', result: '来た（きた）', steps: '来て → 来た（きた）' },
        ],
      },
    ],
    exceptions: ['い形容詞：去 い 加 かった（いい→よかった）；な形容詞：加 だった。'],
  },

  nakatta: {
    key: 'nakatta',
    title: 'なかった形（普通過去否定）',
    level: 'N5',
    whenToUse: '朋友口語講「之前冇做…」。由 ない形變出嚟！',
    groups: [
      {
        groupName: '所有動詞（ない → なかった）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '第一步先變成 ない形，第二步將尾字「い」換成「かった」（ない → なかった）！',
        examples: [
          { base: '食べる（たべる）', result: '食べなかった', steps: 'たべない → たべなかった' },
          { base: '行く（いく）', result: '行かなかった', steps: 'いかない → いかなかった' },
          { base: '来る（くる）', result: '来なかった（こなかった）', steps: 'こない → こなかった' },
        ],
      },
    ],
    exceptions: ['「ある」→「ない」→「なかった」。い形容詞：高くない→高くなかった；な形容詞：静かじゃなかった。'],
  },

  potential: {
    key: 'potential',
    title: '可能形（識得／做到…）',
    level: 'N4',
    whenToUse: '表達能力或者可能性（「識講日文」「搬得郁呢個箱」）。注意對象助詞通常由「を」改做「が」！',
    groups: [
      {
        groupName: '五段動詞（う段 → え段 + る）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '將詞尾由「う段」轉去「え段」再加「る」！變完之後全部變成一段動詞！',
        shiftTable: [
          { from: 'う→える / く→ける', to: 'える / ける', example: '買う→買える / 書く→書ける' },
          { from: 'す→せる / つ→てる', to: 'せる / てる', example: '話す→話せる / 待つ→待てる' },
          { from: 'ぶ→べる / む→める', to: 'べる / める', example: '運ぶ→運べる / 飲む→飲める' },
          { from: 'る→れる', to: 'れる', example: '帰る→帰れる / 走る→走れる' },
        ],
        examples: [
          { base: '話す（はなす）', result: '話せる（はなせる）', steps: 'す→せ + る = はなせる（識講）' },
        ],
      },
      {
        groupName: '一段動詞（去 る + られる）& 不規則',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
        rule: '一段：去「る」加「られる」（JLPT 標準寫法）｜する → できる｜来る → こられる。',
        examples: [
          { base: '食べる（たべる）', result: '食べられる（たべられる）', steps: '去 る + られる' },
          { base: '勉強する', result: '勉強できる', steps: 'する 嘅可能形永遠係 できる！' },
        ],
      },
    ],
    exceptions: ['變咗可能形之後全部係一段動詞：話せる → 話せます／話せない。'],
  },

  potentialNai: {
    key: 'potentialNai',
    title: '可能否定形（做唔到／唔識…）',
    level: 'N4',
    whenToUse: '表達「做唔到／食唔到／睇唔明」。',
    groups: [
      {
        groupName: '所有動詞（可能形去 る + ない）',
        badgeColor: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200',
        rule: '因為所有可能形都係一段動詞，只要去掉可能形最後嘅「る」加「ない」即可！',
        examples: [
          { base: '話す（はなす）', result: '話せない（はなせない）', steps: '話せる 去 る + ない = はなせない' },
          { base: '食べる（たべる）', result: '食べられない', steps: '食べられる 去 る + ない = たべられない' },
          { base: 'する', result: 'できない', steps: 'できる → できない' },
        ],
      },
    ],
    exceptions: ['来る → こられない。'],
  },

  volitional: {
    key: 'volitional',
    title: '意向形（不如…啦！／打算…）',
    level: 'N4',
    whenToUse: '朋友間邀請「一齊去啦（行こう！）」；配埋「〜と思っている」就係「我打算／計劃…」。',
    groups: [
      {
        groupName: '五段動詞（う段 → お段 + う）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '將詞尾轉去最後一行「お段」再加「う」（發長音）！',
        shiftTable: [
          { from: 'う→おう / く→こう', to: 'おう / こう', example: '買う→買おう / 行く→行こう' },
          { from: 'す→そう / つ→とう', to: 'そう / とう', example: '話す→話そう / 待つ→待とう' },
          { from: 'む→もう / る→ろう', to: 'もう / ろう', example: '飲む→飲もう / 送る→送ろう' },
        ],
        examples: [
          { base: '行く（いく）', result: '行こう（いこう）', steps: 'く→こ + う = いこう' },
        ],
      },
      {
        groupName: '一段動詞（去 る + よう）& 不規則',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
        rule: '一段：去「る」加「よう」｜する → しよう｜来る → こよう。',
        examples: [
          { base: '食べる（たべる）', result: '食べよう（たべよう）', steps: '去 る + よう' },
          { base: '予約する', result: '予約しよう', steps: 'する → しよう' },
        ],
      },
    ],
    exceptions: ['来る 嘅意向形讀「こよう」（唔係 きよう／くよう！）。'],
  },

  mashou: {
    key: 'mashou',
    title: 'ましょう形（禮貌邀請：一齊…啦）',
    level: 'N4',
    whenToUse: '禮貌提議一齊做某事（「一齊食飯啦」），あるいは配 か（ましょうか）主動提出幫手。',
    groups: [
      {
        groupName: '所有動詞（ます → ましょう）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '將 ます形嘅「ます」換成「ましょう」！',
        examples: [
          { base: '行く（いく）', result: '行きましょう', steps: '行きます → 行きましょう' },
          { base: '食べる（たべる）', result: '食べましょう', steps: '食べます → 食べましょう' },
        ],
      },
    ],
    exceptions: [],
  },

  conditionalBa: {
    key: 'conditionalBa',
    title: 'ば形（假設條件：只要…就…）',
    level: 'N4',
    whenToUse: '表達邏輯假設（「只要跑就趕得切」「食咗藥就會好」）。',
    groups: [
      {
        groupName: '五段動詞（う段 → え段 + ば）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '將詞尾轉去「え段」再加「ば」（同可能形一樣用 え段！）。',
        examples: [
          { base: '走る（はしる）', result: '走れば（はしれば）', steps: 'る→れ + ば = はしれば' },
          { base: '休む（やすむ）', result: '休めば（やすめば）', steps: 'む→め + ば = やすめば' },
        ],
      },
      {
        groupName: '一段、不規則與形容詞',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
        rule: '一段：去る+れば｜する→すれば｜来る→くれば｜い形容詞：去い+ければ｜な形容詞：+なら。',
        examples: [
          { base: '食べる（たべる）', result: '食べれば', steps: '去 る + れば' },
          { base: '安い（やすい）', result: '安ければ', steps: '去 い + ければ' },
        ],
      },
    ],
    exceptions: ['「いい」→「よければ」。'],
  },

  conditionalTara: {
    key: 'conditionalTara',
    title: 'たら形（最萬用條件：如果／做完…之後）',
    level: 'N4',
    whenToUse: '既可解「如果」，又可解「完成之後（駅に着いたら電話してください）」，後面可以接請求或命令！',
    groups: [
      {
        groupName: '所有動詞與形容詞（た形 + ら！）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '超簡單公式：先變成「た形」，再喺最尾直接加「ら」！',
        examples: [
          { base: '着く（つく）', result: '着いたら（ついたら）', steps: 'た形 ついた + ら = ついたら' },
          { base: '行く（いく）', result: '行ったら（いったら）', steps: 'た形 いった + ら = いったら' },
          { base: '高い（たかい）', result: '高かったら', steps: 'た形 高かった + ら' },
        ],
      },
    ],
    exceptions: ['「いい」→「よかったら」；な形容詞：「静かだったら」。'],
  },

  obligation: {
    key: 'obligation',
    title: '義務形（なければいけない＝必須要做）',
    level: 'N4',
    whenToUse: '表達「一定要做…／唔做唔得」（例如交報告、食藥）。',
    groups: [
      {
        groupName: '所有動詞（ない形去 い + ければいけない）',
        badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
        rule: '第一步先變成「ない形」，第二步去掉尾字「い」，加上「ければいけない」！',
        examples: [
          { base: '飲む（のむ）', result: '飲まなければいけない', steps: '飲まない 去 い + ければいけない' },
          { base: '食べる（たべる）', result: '食べなければいけない', steps: '食べない 去 い + ければいけない' },
        ],
      },
    ],
    exceptions: ['禮貌講法係「なければいけません」，口語常縮短成「なきゃ」。'],
  },

  passive: {
    key: 'passive',
    title: '被動形（受け身形＝俾人…）',
    level: 'N4',
    whenToUse: '表達「俾老師讚」「俾人踩親隻腳」等被動或受害情況。做動作嗰個人用助詞「に」標示！',
    groups: [
      {
        groupName: '五段動詞（う段 → あ段 + れる）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '同 ない形一樣轉去「あ段」（う 轉 わ！），再加「れる」！',
        examples: [
          { base: '叱る（しかる）', result: '叱られる（しかられる）', steps: 'る→ら + れる = しかられる' },
          { base: '誘う（さそう）', result: '誘われる（さそわれる）', steps: 'う→わ + れる = さそわれる' },
        ],
      },
      {
        groupName: '一段動詞（去 る + られる）& 不規則',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
        rule: '一段：去「る」加「られる」｜する → される｜来る → こられる。',
        examples: [
          { base: '褒める（ほめる）', result: '褒められる（ほめられる）', steps: '去 る + られる' },
        ],
      },
    ],
    exceptions: ['變完之後全部變成一段動詞（褒められる → 褒められました）。'],
  },

  causative: {
    key: 'causative',
    title: '使役形（使役形＝叫人做／准人做）',
    level: 'N4',
    whenToUse: '強制「叫下屬／細路做」，或者允許「准我請假（休ませてください）」。',
    groups: [
      {
        groupName: '五段動詞（う段 → あ段 + せる）',
        badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
        rule: '詞尾轉去「あ段」（う 轉 わ！）再加「せる」！',
        examples: [
          { base: '休む（やすむ）', result: '休ませる（やすませる）', steps: 'む→ま + せる = やすませる' },
          { base: '笑う（わらう）', result: '笑わせる（わらわせる）', steps: 'う→わ + せる = わらわせる' },
        ],
      },
      {
        groupName: '一段動詞（去 る + させる）& 不規則',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
        rule: '一段：去「る」加「させる」｜する → させる｜来る → こさせる。',
        examples: [
          { base: '食べる（たべる）', result: '食べさせる（たべさせる）', steps: '去 る + させる' },
        ],
      },
    ],
    exceptions: ['職場超實用句：「使役て形 + ください」＝「唔該准我…（帰らせてください）」。'],
  },

  causativePassive: {
    key: 'causativePassive',
    title: '使役被動形（使役受け身＝被迫去做）',
    level: 'N4',
    whenToUse: '唔想做但俾上司／父母逼住去做（「俾人逼住 OT」「俾人逼住食菜」）。',
    groups: [
      {
        groupName: '所有動詞（使役形去 る + られる）',
        badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
        rule: '五段：あ段 + せられる｜一段：去る + させられる｜する → させられる｜来る → こさせられる。',
        examples: [
          { base: '食べる（たべる）', result: '食べさせられる', steps: '食べさせる → 食べさせられる' },
          { base: '待つ（まつ）', result: '待たせられる', steps: '待たせる → 待たせられる（口語常簡稱 待たされる）' },
        ],
      },
    ],
    exceptions: ['五段非 す 結尾動詞喺口語經常縮短成「〜される」（例：飲まされる、行かされる）。'],
  },

  imperative: {
    key: 'imperative',
    title: '命令形（強烈命令／緊急指示／打氣）',
    level: 'N4',
    whenToUse: '火警逃生指示（「逃げろ！」）、賽事打氣（「頑張れ！」「走れ！」）或粗魯命令。',
    groups: [
      {
        groupName: '五段（う段 → え段）｜一段（去 る + ろ）｜不規則',
        badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
        rule: '五段直接轉 え段（唔使加任何字！）｜一段去 る 加「ろ」｜する → しろ｜来る → こい（来い）！',
        examples: [
          { base: '行く（いく）', result: '行け（いけ）', steps: 'く 直接轉 え段 け！' },
          { base: '食べる（たべる）', result: '食べろ（たべろ）', steps: '去 る + ろ' },
          { base: '来る（くる）', result: '来い（こい）', steps: '不規則必背：こい！' },
        ],
      },
    ],
    exceptions: ['日常對人千祈唔好亂用命令形，除非係緊急情況或者睇波打氣！'],
  },

  prohibitive: {
    key: 'prohibitive',
    title: '禁止形（唔准做！）',
    level: 'N4',
    whenToUse: '路牌警示（「入るな！唔准入！」）或強烈禁止。',
    groups: [
      {
        groupName: '所有動詞（辭書形直接 + な！）',
        badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
        rule: '全日文最簡單嘅活用：無論五段、一段定不規則，全部直接原形加「な」！',
        examples: [
          { base: '入る（はいる）', result: '入るな（はいるな）', steps: '原形 + な（唔准入！）' },
          { base: '食べる（たべる）', result: '食べるな（たべるな）', steps: '原形 + な（唔准食！）' },
        ],
      },
    ],
    exceptions: ['零例外！所有動詞一律「辭書形＋な」。'],
  },
};
