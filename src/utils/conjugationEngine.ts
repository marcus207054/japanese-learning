import {
  ConjugatedForm,
  ConjugationFormKey,
  JLPTLevel,
  PartOfSpeech,
  VocabItem,
} from '../types';

export interface FormMeta {
  key: ConjugationFormKey;
  label: string;
  jpLabel: string;
  level: JLPTLevel;
  shortDesc: string;
}

/**
 * Complete JLPT N5 (10 forms) + JLPT N4 (12 forms) = 22 Conjugation Forms
 */
export const CONJUGATION_FORM_LIST: FormMeta[] = [
  // N5 核心活用形 (10種)
  { key: 'dictionary', label: '辭書形（普通現在）', jpLabel: '辞書形', level: 'N5', shortDesc: '字典入面嘅基本原形' },
  { key: 'masu', label: 'ます形（禮貌現在）', jpLabel: 'ます形', level: 'N5', shortDesc: '禮貌肯定現在／未來式' },
  { key: 'masen', label: 'ません形（禮貌否定）', jpLabel: 'ません形', level: 'N5', shortDesc: '禮貌否定現在／未來式' },
  { key: 'mashita', label: 'ました形（禮貌過去）', jpLabel: 'ました形', level: 'N5', shortDesc: '禮貌肯定過去式' },
  { key: 'masendeshita', label: 'ませんでした形（禮貌過去否定）', jpLabel: 'ませんでした形', level: 'N5', shortDesc: '禮貌否定過去式' },
  { key: 'nai', label: 'ない形（普通否定）', jpLabel: 'ない形', level: 'N5', shortDesc: '口語否定、〜ないでください' },
  { key: 'ta', label: 'た形（普通過去）', jpLabel: 'た形', level: 'N5', shortDesc: '口語過去、〜たことがある' },
  { key: 'nakatta', label: 'なかった形（普通過去否定）', jpLabel: 'なかった形', level: 'N5', shortDesc: '口語過去否定式' },
  { key: 'te', label: 'て形（連接／請求）', jpLabel: 'て形', level: 'N5', shortDesc: '〜てください、〜ている、動作連接' },
  { key: 'tai', label: 'たい形（想做某事）', jpLabel: 'たい形', level: 'N5', shortDesc: '表達自己嘅願望「好想…」' },

  // N4 進階活用形 (12種)
  { key: 'potential', label: '可能形（識得／做到）', jpLabel: '可能形', level: 'N4', shortDesc: '表達能力或者可能性「做到…」' },
  { key: 'potentialNai', label: '可能否定形（做唔到）', jpLabel: '可能否定形', level: 'N4', shortDesc: '表達能力不足「做唔到…」' },
  { key: 'volitional', label: '意向形（不如…啦）', jpLabel: '意向形', level: 'N4', shortDesc: '口語邀請、〜ようと思う' },
  { key: 'mashou', label: 'ましょう形（禮貌邀請）', jpLabel: 'ましょう形', level: 'N4', shortDesc: '禮貌邀請「一齊…啦」' },
  { key: 'conditionalBa', label: 'ば形（假設條件）', jpLabel: 'ば形', level: 'N4', shortDesc: '假設條件「如果…就…」' },
  { key: 'conditionalTara', label: 'たら形（如果／一旦）', jpLabel: 'たら形', level: 'N4', shortDesc: '最萬用條件句「如果／做完…之後」' },
  { key: 'passive', label: '受け身形（被動）', jpLabel: '受け身形', level: 'N4', shortDesc: '「俾人…」被動語態' },
  { key: 'causative', label: '使役形（叫／俾人做）', jpLabel: '使役形', level: 'N4', shortDesc: '強制「叫人做」或允許「俾人做」' },
  { key: 'causativePassive', label: '使役受け身形（被迫做）', jpLabel: '使役受け身形', level: 'N4', shortDesc: '唔想做但俾人逼住去做' },
  { key: 'imperative', label: '命令形（強烈命令）', jpLabel: '命令形', level: 'N4', shortDesc: '緊急指示、打氣或者粗魯命令' },
  { key: 'prohibitive', label: '禁止形（唔准做！）', jpLabel: '禁止形', level: 'N4', shortDesc: '強烈禁止「唔准…！」' },
  { key: 'obligation', label: '義務形（必須要做）', jpLabel: 'なければいけない', level: 'N4', shortDesc: '「一定要做…」義務表達' },
];

export const FORM_META_MAP: Record<ConjugationFormKey, FormMeta> = Object.fromEntries(
  CONJUGATION_FORM_LIST.map((m) => [m.key, m])
) as Record<ConjugationFormKey, FormMeta>;

const GODAN_TABLE: Record<
  string,
  { a: string; i: string; u: string; e: string; o: string; te: string; ta: string }
> = {
  う: { a: 'わ', i: 'い', u: 'う', e: 'え', o: 'お', te: 'って', ta: 'った' },
  く: { a: 'か', i: 'き', u: 'く', e: 'け', o: 'こ', te: 'いて', ta: 'いた' },
  ぐ: { a: 'が', i: 'ぎ', u: 'ぐ', e: 'げ', o: 'ご', te: 'いで', ta: 'いだ' },
  す: { a: 'さ', i: 'し', u: 'す', e: 'せ', o: 'そ', te: 'して', ta: 'した' },
  つ: { a: 'た', i: 'ち', u: 'つ', e: 'て', o: 'と', te: 'って', ta: 'った' },
  ぬ: { a: 'な', i: 'に', u: 'ぬ', e: 'ね', o: 'の', te: 'んで', ta: 'んだ' },
  ぶ: { a: 'ば', i: 'び', u: 'ぶ', e: 'べ', o: 'ぼ', te: 'んで', ta: 'んだ' },
  む: { a: 'ま', i: 'み', u: 'む', e: 'め', o: 'も', te: 'んで', ta: 'んだ' },
  る: { a: 'ら', i: 'り', u: 'る', e: 'れ', o: 'ろ', te: 'って', ta: 'った' },
};

export function isConjugatable(pos: PartOfSpeech): boolean {
  return pos === 'godan' || pos === 'ichidan' || pos === 'irregular' || pos === 'i-adj' || pos === 'na-adj';
}

export function getApplicableForms(pos: PartOfSpeech): ConjugationFormKey[] {
  if (pos === 'godan' || pos === 'ichidan' || pos === 'irregular') {
    return CONJUGATION_FORM_LIST.map((f) => f.key);
  }
  if (pos === 'i-adj' || pos === 'na-adj') {
    return [
      'dictionary',
      'masu',
      'masen',
      'mashita',
      'masendeshita',
      'nai',
      'ta',
      'nakatta',
      'te',
      'conditionalBa',
      'conditionalTara',
    ];
  }
  return [];
}

function buildForm(
  key: ConjugationFormKey,
  stemKana: string,
  endingKana: string,
  stemKanji: string,
  endingKanji: string,
  explanation: string
): ConjugatedForm {
  const meta = FORM_META_MAP[key];
  return {
    key,
    label: meta.label,
    jpLabel: meta.jpLabel,
    level: meta.level,
    stemKana,
    endingKana,
    fullKana: stemKana + endingKana,
    stemKanji,
    endingKanji,
    fullKanji: stemKanji + endingKanji,
    romajiHint: `${stemKana} + ${endingKana}`,
    explanation,
  };
}

export function conjugateWord(
  word: Pick<VocabItem, 'kanji' | 'hiragana' | 'pos'>,
  form: ConjugationFormKey
): ConjugatedForm | null {
  const { kanji, hiragana, pos } = word;
  if (!isConjugatable(pos)) return null;

  // 1. 五段動詞 (Godan)
  if (pos === 'godan') {
    const lastKana = hiragana.slice(-1);
    const row = GODAN_TABLE[lastKana];
    if (!row) return null;

    const stemKana = hiragana.slice(0, -1);
    const stemKanji = kanji.slice(0, -1);
    const isIku =
      hiragana === 'いく' ||
      (hiragana.endsWith('いく') && (kanji === '行く' || kanji.endsWith('行く')));
    const isAru = hiragana === 'ある' && (kanji === 'ある' || kanji === '有る');
    const isIrassharu = hiragana === 'いらっしゃる';

    switch (form) {
      case 'dictionary':
        return buildForm(form, stemKana, lastKana, stemKanji, lastKana, `五段動詞，詞尾係「${lastKana}」。`);
      case 'masu':
        if (isIrassharu) {
          return buildForm(form, stemKana, 'います', stemKanji, 'います', '敬語例外：いらっしゃる 嘅 ます形係「いらっしゃいます」（唔係 り）。');
        }
        return buildForm(form, stemKana, `${row.i}ます`, stemKanji, `${row.i}ます`, `詞尾「${lastKana}」轉去 い段「${row.i}」再加 ます。`);
      case 'masen':
        if (isIrassharu) {
          return buildForm(form, stemKana, 'いません', stemKanji, 'いません', '敬語例外：いらっしゃいます → いらっしゃいません。');
        }
        return buildForm(form, stemKana, `${row.i}ません`, stemKanji, `${row.i}ません`, `詞尾「${lastKana}」轉去 い段「${row.i}」加 ません。`);
      case 'mashita':
        if (isIrassharu) {
          return buildForm(form, stemKana, 'いました', stemKanji, 'いました', '敬語例外：いらっしゃいました。');
        }
        return buildForm(form, stemKana, `${row.i}ました`, stemKanji, `${row.i}ました`, `詞尾「${lastKana}」轉去 い段「${row.i}」加 ました。`);
      case 'masendeshita':
        if (isIrassharu) {
          return buildForm(form, stemKana, 'いませんでした', stemKanji, 'いませんでした', '敬語例外：いらっしゃいませんでした。');
        }
        return buildForm(form, stemKana, `${row.i}ませんでした`, stemKanji, `${row.i}ませんでした`, `詞尾「${lastKana}」轉去 い段「${row.i}」加 ませんでした。`);
      case 'nai':
        if (isAru) {
          return buildForm(form, '', 'ない', '', 'ない', '特別例外：「ある」嘅普通否定直接係「ない」！');
        }
        return buildForm(
          form,
          stemKana,
          `${row.a}ない`,
          stemKanji,
          `${row.a}ない`,
          lastKana === 'う'
            ? '五段詞尾「う」要轉「わ」（唔係 あ！）再加 ない。'
            : `詞尾「${lastKana}」轉去 あ段「${row.a}」再加 ない。`
        );
      case 'ta':
        if (isIku) {
          return buildForm(form, stemKana, 'った', stemKanji, 'った', '經典例外：「行く（いく）」嘅 た形係「行った」，唔係「行いた」！');
        }
        return buildForm(form, stemKana, row.ta, stemKanji, row.ta, `五段音變規則：「${lastKana}」→「${row.ta}」。`);
      case 'nakatta':
        if (isAru) {
          return buildForm(form, '', 'なかった', '', 'なかった', '例外：ある → ない → なかった。');
        }
        return buildForm(form, stemKana, `${row.a}なかった`, stemKanji, `${row.a}なかった`, `由 ない形（${row.a}ない）去 い 加 かった。`);
      case 'te':
        if (isIku) {
          return buildForm(form, stemKana, 'って', stemKanji, 'って', '經典例外：「行く（いく）」嘅 て形係「行って」，唔係「行いて」！');
        }
        return buildForm(form, stemKana, row.te, stemKanji, row.te, `五段音變規則：「${lastKana}」→「${row.te}」。`);
      case 'tai':
        return buildForm(form, stemKana, `${row.i}たい`, stemKanji, `${row.i}たい`, `ます形詞幹（${row.i}）加 たい，表示「好想…」。`);
      case 'potential':
        return buildForm(form, stemKana, `${row.e}る`, stemKanji, `${row.e}る`, `詞尾「${lastKana}」轉去 え段「${row.e}」再加 る（可能形）。`);
      case 'potentialNai':
        return buildForm(form, stemKana, `${row.e}ない`, stemKanji, `${row.e}ない`, `可能形變做一段動詞，去 る 加 ない（做唔到）。`);
      case 'volitional':
        return buildForm(form, stemKana, `${row.o}う`, stemKanji, `${row.o}う`, `詞尾「${lastKana}」轉去 お段「${row.o}」再加 う。`);
      case 'mashou':
        return buildForm(form, stemKana, `${row.i}ましょう`, stemKanji, `${row.i}ましょう`, `ます形詞幹（${row.i}）加 ましょう（禮貌邀請）。`);
      case 'conditionalBa':
        return buildForm(form, stemKana, `${row.e}ば`, stemKanji, `${row.e}ば`, `詞尾「${lastKana}」轉去 え段「${row.e}」再加 ば。`);
      case 'conditionalTara':
        if (isIku) {
          return buildForm(form, stemKana, 'ったら', stemKanji, 'ったら', 'た形（行った）直接加 ら → 行ったら。');
        }
        return buildForm(form, stemKana, `${row.ta}ら`, stemKanji, `${row.ta}ら`, `た形（${row.ta}）直接加 ら。`);
      case 'passive':
        return buildForm(form, stemKana, `${row.a}れる`, stemKanji, `${row.a}れる`, `詞尾「${lastKana}」轉 あ段「${row.a}」再加 れる（被動）。`);
      case 'causative':
        return buildForm(form, stemKana, `${row.a}せる`, stemKanji, `${row.a}せる`, `詞尾「${lastKana}」轉 あ段「${row.a}」再加 せる（使役）。`);
      case 'causativePassive':
        return buildForm(
          form,
          stemKana,
          `${row.a}せられる`,
          stemKanji,
          `${row.a}せられる`,
          `使役形（${row.a}せる）再變被動 → ${row.a}せられる（口語常縮短為 ${lastKana === 'す' ? 'させられる' : `${row.a}される`}）。`
        );
      case 'imperative':
        return buildForm(form, stemKana, row.e, stemKanji, row.e, `五段命令形直接將「${lastKana}」轉去 え段「${row.e}」！`);
      case 'prohibitive':
        return buildForm(form, stemKana, `${lastKana}な`, stemKanji, `${lastKana}な`, `辭書形直接加「な」＝強烈禁止「唔准…！」`);
      case 'obligation':
        if (isAru) {
          return buildForm(form, '', 'なければいけない', '', 'なければいけない', 'ある → ない → なければいけない。');
        }
        return buildForm(form, stemKana, `${row.a}なければいけない`, stemKanji, `${row.a}なければいけない`, `由 ない形（${row.a}ない）去 い 加 ければいけない（必須要做）。`);
    }
  }

  // 2. 一段動詞 (Ichidan)
  if (pos === 'ichidan') {
    const stemKana = hiragana.slice(0, -1);
    const stemKanji = kanji.slice(0, -1);

    switch (form) {
      case 'dictionary':
        return buildForm(form, stemKana, 'る', stemKanji, 'る', `一段動詞（る動詞）：詞幹係「${stemKana}」。`);
      case 'masu':
        return buildForm(form, stemKana, 'ます', stemKanji, 'ます', '去掉「る」加 ます。');
      case 'masen':
        return buildForm(form, stemKana, 'ません', stemKanji, 'ません', '去掉「る」加 ません。');
      case 'mashita':
        return buildForm(form, stemKana, 'ました', stemKanji, 'ました', '去掉「る」加 ました。');
      case 'masendeshita':
        return buildForm(form, stemKana, 'ませんでした', stemKanji, 'ませんでした', '去掉「る」加 ませんでした。');
      case 'nai':
        return buildForm(form, stemKana, 'ない', stemKanji, 'ない', '去掉「る」加 ない。');
      case 'ta':
        return buildForm(form, stemKana, 'た', stemKanji, 'た', '去掉「る」加 た。');
      case 'nakatta':
        return buildForm(form, stemKana, 'なかった', stemKanji, 'なかった', '去掉「る」加 なかった。');
      case 'te':
        return buildForm(form, stemKana, 'て', stemKanji, 'て', '去掉「る」加 て。');
      case 'tai':
        return buildForm(form, stemKana, 'たい', stemKanji, 'たい', '去掉「る」加 たい（好想…）。');
      case 'potential':
        return buildForm(form, stemKana, 'られる', stemKanji, 'られる', '去掉「る」加 られる（JLPT 標準寫法，口語常講「れる」）。');
      case 'potentialNai':
        return buildForm(form, stemKana, 'られない', stemKanji, 'られない', '去掉「る」加 られない（做唔到）。');
      case 'volitional':
        return buildForm(form, stemKana, 'よう', stemKanji, 'よう', '去掉「る」加 よう。');
      case 'mashou':
        return buildForm(form, stemKana, 'ましょう', stemKanji, 'ましょう', '去掉「る」加 ましょう（禮貌邀請）。');
      case 'conditionalBa':
        return buildForm(form, stemKana, 'れば', stemKanji, 'れば', '去掉「る」加 れば。');
      case 'conditionalTara':
        return buildForm(form, stemKana, 'たら', stemKanji, 'たら', 'た形直接加 ら → たら。');
      case 'passive':
        return buildForm(form, stemKana, 'られる', stemKanji, 'られる', '去掉「る」加 られる（被動）。');
      case 'causative':
        return buildForm(form, stemKana, 'させる', stemKanji, 'させる', '去掉「る」加 させる（使役）。');
      case 'causativePassive':
        return buildForm(form, stemKana, 'させられる', stemKanji, 'させられる', '去掉「る」加 させられる（被迫做）。');
      case 'imperative':
        return buildForm(form, stemKana, 'ろ', stemKanji, 'ろ', '一段動詞命令形：去掉「る」加 ろ！');
      case 'prohibitive':
        return buildForm(form, stemKana, 'るな', stemKanji, 'るな', '辭書形直接加 な（禁止形：唔准…！）。');
      case 'obligation':
        return buildForm(form, stemKana, 'なければいけない', stemKanji, 'なければいけない', '去掉「る」加 なければいけない（必須要做）。');
    }
  }

  // 3. 不規則動詞 (する / 〜する / 来る)
  if (pos === 'irregular') {
    if (hiragana.endsWith('する')) {
      const prefixKana = hiragana.slice(0, -2);
      const prefixKanji = kanji.endsWith('する') ? kanji.slice(0, -2) : prefixKana;

      const suruMap: Record<ConjugationFormKey, [string, string]> = {
        dictionary: ['する', '第三類不規則動詞「する」。'],
        masu: ['します', '不規則：する → します。'],
        masen: ['しません', '不規則：する → しません。'],
        mashita: ['しました', '不規則：する → しました。'],
        masendeshita: ['しませんでした', '不規則：する → しませんでした。'],
        nai: ['しない', '不規則：する → しない。'],
        ta: ['した', '不規則：する → した。'],
        nakatta: ['しなかった', '不規則：する → しなかった。'],
        te: ['して', '不規則：する → して。'],
        tai: ['したい', '不規則：する → したい（好想做）。'],
        potential: ['できる', '不規則：する 嘅可能形係「できる」！'],
        potentialNai: ['できない', '不規則：する 嘅可能否定係「できない」。'],
        volitional: ['しよう', '不規則：する → しよう。'],
        mashou: ['しましょう', '不規則：する → しましょう。'],
        conditionalBa: ['すれば', '不規則：する → すれば。'],
        conditionalTara: ['したら', '不規則：する → したら。'],
        passive: ['される', '不規則：する 嘅被動形係「される」。'],
        causative: ['させる', '不規則：する 嘅使役形係「させる」。'],
        causativePassive: ['させられる', '不規則：する 嘅使役被動係「させられる」。'],
        imperative: ['しろ', '不規則：する 嘅命令形係「しろ」（書面語係 せよ）。'],
        prohibitive: ['するな', '辭書形直接加 な → するな（唔准做！）。'],
        obligation: ['しなければいけない', '不規則：しない → しなければいけない。'],
      };
      const [ending, expl] = suruMap[form];
      return buildForm(form, prefixKana, ending, prefixKanji, ending, expl);
    }

    if (hiragana.endsWith('くる')) {
      const prefixKana = hiragana.slice(0, -2);
      const hasKanjiKuru = kanji.endsWith('来る');
      const prefixKanji = hasKanjiKuru ? kanji.slice(0, -2) : prefixKana;
      const kanjiStem = hasKanjiKuru ? `${prefixKanji}来` : prefixKana;

      const kuruMap: Record<ConjugationFormKey, [string, string, string]> = {
        dictionary: ['くる', 'る', '第三類不規則動詞「来る（くる）」。'],
        masu: ['きます', 'ます', '不規則：来る 讀音變「き」+ ます。'],
        masen: ['きません', 'ません', '不規則：来る 讀音變「き」+ ません。'],
        mashita: ['きました', 'ました', '不規則：来る 讀音變「き」+ ました。'],
        masendeshita: ['きませんでした', 'ませんでした', '不規則：来る 讀音變「き」+ ませんでした。'],
        nai: ['こない', 'ない', '不規則：来る 讀音變「こ」+ ない！'],
        ta: ['きた', 'た', '不規則：来る 讀音變「き」+ た。'],
        nakatta: ['こなかった', 'なかった', '不規則：来る 讀音變「こ」+ なかった。'],
        te: ['きて', 'て', '不規則：来る 讀音變「き」+ て。'],
        tai: ['きたい', 'たい', '不規則：来る 讀音變「き」+ たい（好想嚟）。'],
        potential: ['こられる', 'られる', '不規則：来る 可能形讀「こられる」。'],
        potentialNai: ['こられない', 'られない', '不規則：来る 可能否定讀「こられない」。'],
        volitional: ['こよう', 'よう', '不規則：来る 意向形讀「こよう」。'],
        mashou: ['きましょう', 'ましょう', '不規則：来る → きましょう。'],
        conditionalBa: ['くれば', 'れば', '不規則：来る ば形讀「くれば」。'],
        conditionalTara: ['きたら', 'たら', '不規則：きた + ら = 「きたら」。'],
        passive: ['こられる', 'られる', '不規則：来る 被動形讀「こられる」。'],
        causative: ['こさせる', 'させる', '不規則：来る 使役形讀「こさせる」。'],
        causativePassive: ['こさせられる', 'させられる', '不規則：来る 使役被動讀「こさせられる」。'],
        imperative: ['こい', 'い', '不規則：来る 命令形係「こい（来い）」！'],
        prohibitive: ['くるな', 'るな', '辭書形加 な → くるな（唔准過嚟！）。'],
        obligation: ['こなければいけない', 'なければいけない', '不規則：こない → こなければいけない。'],
      };
      const [kanaEnd, kanjiEnd, expl] = kuruMap[form];
      return buildForm(
        form,
        prefixKana,
        kanaEnd,
        hasKanjiKuru ? kanjiStem : prefixKana,
        hasKanjiKuru ? kanjiEnd : kanaEnd,
        expl
      );
    }
    return null;
  }

  // 4. い形容詞
  if (pos === 'i-adj') {
    const isIi = hiragana === 'いい' || (kanji === '良い' && hiragana === 'いい');
    const baseStemKana = isIi ? 'よ' : hiragana.slice(0, -1);
    const baseStemKanji = isIi ? (kanji === '良い' ? '良' : 'よ') : kanji.slice(0, -1);

    switch (form) {
      case 'dictionary':
        return buildForm(form, hiragana.slice(0, -1), 'い', kanji.slice(0, -1), 'い', isIi ? '例外 い形容詞：「いい」活用時要用詞幹「よ」。' : 'い形容詞原形。');
      case 'masu':
        return buildForm(form, hiragana.slice(0, -1), 'いです', kanji.slice(0, -1), 'いです', 'い形容詞直接加 です 變禮貌現在式。');
      case 'masen':
        return buildForm(form, baseStemKana, 'くないです', baseStemKanji, 'くないです', isIi ? '例外：いい → よくないです。' : '去 い 加 くないです（或者 くありません）。');
      case 'mashita':
        return buildForm(form, baseStemKana, 'かったです', baseStemKanji, 'かったです', isIi ? '例外：いい → よかったです。' : '去 い 加 かったです。');
      case 'masendeshita':
        return buildForm(form, baseStemKana, 'くなかったです', baseStemKanji, 'くなかったです', isIi ? '例外：いい → よくなかったです。' : '去 い 加 くなかったです。');
      case 'nai':
        return buildForm(form, baseStemKana, 'くない', baseStemKanji, 'くない', isIi ? '例外：いい → よくない。' : '去 い 加 くない。');
      case 'ta':
        return buildForm(form, baseStemKana, 'かった', baseStemKanji, 'かった', isIi ? '例外：いい → よかった。' : '去 い 加 かった。');
      case 'nakatta':
        return buildForm(form, baseStemKana, 'くなかった', baseStemKanji, 'くなかった', isIi ? '例外：いい → よくなかった。' : '去 い 加 くなかった。');
      case 'te':
        return buildForm(form, baseStemKana, 'くて', baseStemKanji, 'くて', isIi ? '例外：いい → よくて。' : '去 い 加 くて（連接兩個形容詞）。');
      case 'conditionalBa':
        return buildForm(form, baseStemKana, 'ければ', baseStemKanji, 'ければ', isIi ? '例外：いい → よければ。' : '去 い 加 ければ。');
      case 'conditionalTara':
        return buildForm(form, baseStemKana, 'かったら', baseStemKanji, 'かったら', isIi ? '例外：いい → よかったら。' : '去 い 加 かったら。');
      default:
        return null;
    }
  }

  // 5. な形容詞
  if (pos === 'na-adj') {
    const stemKana = hiragana.endsWith('な') ? hiragana.slice(0, -1) : hiragana;
    const stemKanji = kanji.endsWith('な') ? kanji.slice(0, -1) : kanji;

    switch (form) {
      case 'dictionary':
        return buildForm(form, stemKana, 'だ', stemKanji, 'だ', 'な形容詞普通結尾加 だ（修飾名詞時加 な）。');
      case 'masu':
        return buildForm(form, stemKana, 'です', stemKanji, 'です', 'な形容詞禮貌肯定：詞幹 + です。');
      case 'masen':
        return buildForm(form, stemKana, 'じゃないです', stemKanji, 'じゃないです', 'な形容詞禮貌否定：詞幹 + じゃないです（或 ではありません）。');
      case 'mashita':
        return buildForm(form, stemKana, 'でした', stemKanji, 'でした', 'な形容詞禮貌過去：詞幹 + でした。');
      case 'masendeshita':
        return buildForm(form, stemKana, 'じゃなかったです', stemKanji, 'じゃなかったです', 'な形容詞禮貌過去否定：詞幹 + じゃなかったです。');
      case 'nai':
        return buildForm(form, stemKana, 'じゃない', stemKanji, 'じゃない', 'な形容詞普通否定：詞幹 + じゃない。');
      case 'ta':
        return buildForm(form, stemKana, 'だった', stemKanji, 'だった', 'な形容詞普通過去：詞幹 + だった。');
      case 'nakatta':
        return buildForm(form, stemKana, 'じゃなかった', stemKanji, 'じゃなかった', 'な形容詞普通過去否定：詞幹 + じゃなかった。');
      case 'te':
        return buildForm(form, stemKana, 'で', stemKanji, 'で', 'な形容詞て形連接：詞幹 + で。');
      case 'conditionalBa':
        return buildForm(form, stemKana, 'なら', stemKanji, 'なら', 'な形容詞條件形：詞幹 + なら。');
      case 'conditionalTara':
        return buildForm(form, stemKana, 'だったら', stemKanji, 'だったら', 'な形容詞 たら形：詞幹 + だったら。');
      default:
        return null;
    }
  }

  return null;
}

export function getAllConjugations(
  word: Pick<VocabItem, 'kanji' | 'hiragana' | 'pos'>
): ConjugatedForm[] {
  const keys = getApplicableForms(word.pos);
  return keys
    .map((k) => conjugateWord(word, k))
    .filter((f): f is ConjugatedForm => f !== null);
}

export function posBadgeLabel(pos: PartOfSpeech): { label: string; colorClass: string } {
  switch (pos) {
    case 'godan':
      return { label: '五段動詞 (う)', colorClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200' };
    case 'ichidan':
      return { label: '一段動詞 (る)', colorClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200' };
    case 'irregular':
      return { label: '不規則動詞', colorClass: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200' };
    case 'i-adj':
      return { label: 'い形容詞', colorClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200' };
    case 'na-adj':
      return { label: 'な形容詞', colorClass: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200' };
    case 'noun':
      return { label: '名詞', colorClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200' };
    case 'adverb':
      return { label: '副詞', colorClass: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-200' };
    case 'particle':
      return { label: '助詞', colorClass: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200' };
    case 'expression':
      return { label: '常用表達', colorClass: 'bg-pink-100 text-pink-800 dark:bg-pink-900/40 dark:text-pink-200' };
  }
}
