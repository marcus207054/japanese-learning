import { JLPTMockSet, JLPTQuestion } from '../types';

type QInit = Omit<JLPTQuestion, 'id'>;

function buildQuestions(prefix: string, list: QInit[]): JLPTQuestion[] {
  return list.map((item, idx) => ({ ...item, id: `${prefix}-${idx + 1}` }));
}

const N5_CLOZE_PASSAGE =
  'わたしの うちは えきから ちかいです。うちから えきまで あるいて ごふんぐらいです。えきの まえに おおきい スーパーが [ (22) ]。わたしは まいにち かいしゃの かえりに、その スーパーで たべものを [ (23) ]。きのうは さかなと やさいを かいました。スーパーの となりには はなやも あります。[ (24) ]、ははの たんじょうびに きれいな はなを かいました。ははは [ (25) ] よろこびました。わたしも とても [ (26) ]。';

const N5_MEDIUM_PASSAGE =
  'わたしは まいしゅう にちようびに、ともだちの リーさんと としょかんへ いきます。わたしたちは ごぜん じゅうじに えきの まえで あいます。それから、バスに のって としょかんへ いきます。としょかんでは にじかんぐらい にほんごを べんきょうします。リーさんは かんじが じょうずですから、いつも わたしに かんじを おしえてくれます。ひるごはんは としょかんの ちかくの レストランで たべます。そこの カレーは やすくて とても おいしいです。ごごは こうえんを さんぽしたり、きっさてんで おちゃを のんだり します。';

const N5_INFO_PASSAGE =
  '【さくら日本語学校・夏休みのお知らせ】\n・休み：8月10日（土）〜 8月18日（日）\n・8月19日（月）午前9時から 授業が 始まります。\n・図書館は 8月12日（月）〜 8月15日（木）だけ 休みです。ほかの 日は 午前10時から 午後4時まで 開いています。\n・宿題の さくぶんは 8月19日（月）の 授業の ときに 先生に 出してください。';

const rawN5Questions: QInit[] = [
  // =========================================================================
  // SECTION 1: 言語知識（文字・語彙）— 33 題 (官方 25 分鐘)
  // 問題1 漢字読み (12 題)
  // =========================================================================
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'まいにち「電車」で がっこうへ いきます。',
    choices: ['てんしゃ', 'でんしゃ', 'でんちゃ', 'だんしゃ'], answerIndex: 1,
    explanation: '「電車」讀做 でんしゃ。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: '「昨日」は とても さむかったです。',
    choices: ['きょう', 'あした', 'きのう', 'まいにち'], answerIndex: 2,
    explanation: '「昨日」係特殊讀音 きのう（尋日）。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'あついですから、まどを「開けて」ください。',
    choices: ['しめて', 'あけて', 'つけて', 'かけて'], answerIndex: 1,
    explanation: '「開ける」讀做 あける（開門／開窗），て形係 あけて。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'ここに なまえを「書いて」ください。',
    choices: ['きいて', 'かいて', 'いって', 'かって'], answerIndex: 1,
    explanation: '「書く」讀做 かく（寫），て形音變係 かいて。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: '「新しい」くつを かいました。',
    choices: ['あたらしい', 'ふるい', 'たかい', 'やすい'], answerIndex: 0,
    explanation: '「新しい」讀做 あたらしい（新嘅）。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'えきの「北」に ぎんこうが あります。',
    choices: ['ひがし', 'にし', 'みなみ', 'きた'], answerIndex: 3,
    explanation: '方位漢字：東（ひがし）、西（にし）、南（みなみ）、北（きた）。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'この かばんは「五千円」です。',
    choices: ['ごひゃくえん', 'ごせんえん', 'ごまんえん', 'ごじゅうえん'], answerIndex: 1,
    explanation: '五千讀做 ごせん，円讀做 えん → ごせんえん。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: '「雨」が ふっていますから、かさを もっていきます。',
    choices: ['ゆき', 'かぜ', 'あめ', 'くも'], answerIndex: 2,
    explanation: '「雨」讀做 あめ。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'あしたは「木曜日」です。',
    choices: ['げつようび', 'かようび', 'すいようび', 'もくようび'], answerIndex: 3,
    explanation: '「木曜日」讀做 もくようび（星期四）。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: '「外国」の ともだちが にほんへ きました。',
    choices: ['がいこく', 'かいこく', 'がいごく', 'そとくに'], answerIndex: 0,
    explanation: '「外国」讀做 がいこく。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'きょうは「半分」だけ たべました。',
    choices: ['はんぷん', 'はんぶん', 'ばんぶん', 'はんふん'], answerIndex: 1,
    explanation: '「半分」讀做 はんぶん（一半）。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'つくえの「上」に とけいが あります。',
    choices: ['した', 'まえ', 'うえ', 'なか'], answerIndex: 2,
    explanation: '「上」讀做 うえ（上面）。',
  },

  // 問題2 表記 (8 題)
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: '「にほんご」を べんきょうして います。',
    choices: ['日本話', '日本語', '日本言', '日本文'], answerIndex: 1,
    explanation: 'にほんご 嘅漢字係「日本語」。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: 'あさ ろくじに「おきます」。',
    choices: ['起きます', '行きます', '来ます', '置きます'], answerIndex: 0,
    explanation: '起身嘅 おきます 漢字係「起きます」（置きます係擺低）。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: '「スーパー」で りんごを かいました。',
    choices: ['スパ一', 'スーパー', 'スパー', 'スーパ'], answerIndex: 1,
    explanation: '超級市場片假名係「スーパー」（兩邊都有長音 ー）。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: '「みぎ」へ まがって ください。',
    choices: ['左', '右', '石', '後'], answerIndex: 1,
    explanation: 'みぎ（右邊）漢字係「右」；左係 ひだり。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: 'この へやは とても「ひろい」です。',
    choices: ['大きい', '広い', '長い', '高い'], answerIndex: 1,
    explanation: 'ひろい（寬敞／闊）嘅漢字係「広い」。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: 'まいあさ「しんぶん」を よみます。',
    choices: ['新聞', '新文', '親聞', '新門'], answerIndex: 0,
    explanation: 'しんぶん（報紙）嘅漢字係「新聞」。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: '「ともだち」と えいがを みました。',
    choices: ['友連', '友達', '有達', '友建'], answerIndex: 1,
    explanation: 'ともだち（朋友）嘅漢字係「友達」。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: '「やすみ」の ひに やまへ いきます。',
    choices: ['体み', '休み', '住み', '作み'], answerIndex: 1,
    explanation: 'やすみ（假期／休息）漢字係「休み」。',
  },

  // 問題3 文脈規定 (8 題)
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'この みせの ラーメンは やすくて とても ___ です。',
    choices: ['いそがしい', 'むずかしい', 'おいしい', 'あぶない'], answerIndex: 2,
    explanation: '形容拉麵好食要用「おいしい」。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'しゅくだいを ___ ないで ください。',
    choices: ['わすれ', 'すわり', 'およぎ', 'はしり'], answerIndex: 0,
    explanation: '「忘れる（わすれる）」＝唔記得 → 忘れないでください（唔好唔記得做功課）。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'かぜを ひきましたから、___ を のみました。',
    choices: ['くすり', 'はし', 'きって', 'かぎ'], answerIndex: 0,
    explanation: '感冒要食藥，日文食藥用「薬（くすり）を飲む」。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'へやが くらいですから、でんきを ___ ください。',
    choices: ['けして', 'つけて', 'あけて', 'しめて'], answerIndex: 1,
    explanation: '間房黑漆漆所以要開燈：「電気をつける」。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'ゆうびんきょくで ___ を かって、てがみに はりました。',
    choices: ['きっぷ', 'きって', 'さいふ', 'ちず'], answerIndex: 1,
    explanation: '貼喺信封上嘅係郵票「切手（きって）」（切符係車飛）。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'さむいですから、___ を きて ください。',
    choices: ['くつ', 'ぼうし', 'コート', 'めがね'], answerIndex: 2,
    explanation: '動詞「着る（きる）」只用於上身衫／大褸（コート）；鞋用履く、帽用かぶる、眼鏡用かける。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'おなかが すきました。なにか ___ たいです。',
    choices: ['たべ', 'あそび', 'ね', 'あるき'], answerIndex: 0,
    explanation: '肚餓（お腹が空く）所以想食嘢 → 食べたいです。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'あしたは テストが ありますから、___ べんきょうします。',
    choices: ['たくさん', 'あまり', 'ぜんぜん', 'まだ'], answerIndex: 0,
    explanation: '肯定句講溫好多書用「たくさん」；あまり／ぜんぜん 要配否定句。',
  },

  // 問題4 言い換え類義 (5 題)
  {
    section: 'vocab', mondai: '問題4 言い換え類義', subtype: 'paraphrase',
    prompt: '「こんばん」いっしょに ごはんを たべませんか。（揀意思最接近嘅句子）',
    choices: [
      'きょうの よる いっしょに ごはんを たべませんか。',
      'きのうの よる いっしょに ごはんを たべませんか。',
      'あしたの あさ いっしょに ごはんを たべませんか。',
      'きょうの ひる いっしょに ごはんを たべませんか。',
    ], answerIndex: 0,
    explanation: '「今晩（こんばん）」＝「今日の夜（今晚）」。',
  },
  {
    section: 'vocab', mondai: '問題4 言い換え類義', subtype: 'paraphrase',
    prompt: 'この もんだいは とても「やさしい」です。（揀意思最接近嘅句子）',
    choices: [
      'この もんだいは とても むずかしいです。',
      'この もんだいは とても かんたんです。',
      'この もんだいは とても ながいです。',
      'この もんだいは とても あたらしいです。',
    ], answerIndex: 1,
    explanation: '「易しい（やさしい）」＝容易＝「簡単（かんたん）」。',
  },
  {
    section: 'vocab', mondai: '問題4 言い換え類義', subtype: 'paraphrase',
    prompt: '「りょうしん」は とうきょうに すんでいます。（揀意思最接近嘅句子）',
    choices: [
      'あにと あねは とうきょうに すんでいます。',
      'ちちと ははは とうきょうに すんでいます。',
      'おとうとと いもうとは とうきょうに すんでいます。',
      'おじいさんと おばあさんは とうきょうに すんでいます。',
    ], answerIndex: 1,
    explanation: '「両親（りょうしん）」＝父母＝「父と母」。',
  },
  {
    section: 'vocab', mondai: '問題4 言い換え類義', subtype: 'paraphrase',
    prompt: '「おてあらい」は どこですか。（揀意思最接近嘅句子）',
    choices: [
      'だいどころは どこですか。',
      'トイレは どこですか。',
      'げんかんは どこですか。',
      'しょくどうは どこですか。',
    ], answerIndex: 1,
    explanation: '「お手洗い（おてあらい）」＝洗手間＝「トイレ」。',
  },
  {
    section: 'vocab', mondai: '問題4 言い換え類義', subtype: 'paraphrase',
    prompt: 'わたしの「うち」は えきの ちかくです。（揀意思最接近嘅句子）',
    choices: [
      'わたしの かいしゃは えきの ちかくです。',
      'わたしの がっこうは えきの ちかくです。',
      'わたしの いえは えきの ちかくです。',
      'わたしの みせは えきの ちかくです。',
    ], answerIndex: 2,
    explanation: '「うち」同「家（いえ）」都係指屋企。',
  },

  // =========================================================================
  // SECTION 2: 言語知識（文法）・読解 — 32 題 (官方 50 分鐘)
  // 問題1 文の文法1 (16 題)
  // =========================================================================
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'まいあさ こうえん ___ ともだちと はなします。',
    choices: ['に', 'で', 'を', 'へ'], answerIndex: 1,
    explanation: '喺公園傾偈係動作發生地點，用助詞「で」。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'つぎの えきで でんしゃ ___ おります。',
    choices: ['に', 'が', 'を', 'で'], answerIndex: 2,
    explanation: '落車「降りる」配「を」（搭車「乗る」先配 に）。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'わたしは コーヒー ___ おちゃの ほうが すきです。',
    choices: ['より', 'から', 'まで', 'ほど'], answerIndex: 0,
    explanation: '「A より B のほうが〜」＝比起 A，更加鍾意 B。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'きのうは あめが ふりました ___、どこへも いきませんでした。',
    choices: ['が', 'から', 'でも', 'と'], answerIndex: 1,
    explanation: '「〜から」表示原因：「因為尋日落雨，所以邊度都冇去」。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'この へやは しずか ___ きれいです。',
    choices: ['くて', 'で', 'に', 'と'], answerIndex: 1,
    explanation: 'な形容詞「静か」連接另一個形容詞要用 て形「で」→ 静かで。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'にほんごの じしょが ___ です。',
    choices: ['ほしい', 'ほしがる', 'したい', 'みる'], answerIndex: 0,
    explanation: '「名詞 + が + ほしいです」表示自己想要某樣物件。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'にちようびは そうじを ___ せんたくを したり します。',
    choices: ['して', 'したり', 'した', 'する'], answerIndex: 1,
    explanation: '「〜たり〜たりする」列舉代表性動作：「做下執屋、洗下衫咁」。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'ごはんを たべる ___、てを あらいます。',
    choices: ['まえに', 'あとで', 'ながら', 'から'], answerIndex: 0,
    explanation: '「辭書形 + まえに」＝喺食飯之前先洗手。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'おんがくを ___ べんきょうします。',
    choices: ['きいて', 'ききながら', 'きいたあとで', 'きかないで'], answerIndex: 1,
    explanation: '「ます形詞幹 + ながら」＝一邊聽音樂一邊溫書。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'わたしは ふじさんに のぼった ___ が あります。',
    choices: ['もの', 'こと', 'とき', 'ところ'], answerIndex: 1,
    explanation: '「V-たことがある」＝曾經有過某經驗（爬過富士山）。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'ここに くるまを とめては ___。',
    choices: ['いいです', 'いけません', 'ください', 'あります'], answerIndex: 1,
    explanation: '「V-てはいけません」＝唔准／唔可以喺度泊車。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'あしたは やすみですから、はやく おき ___ いいです。',
    choices: ['なくても', 'ないで', 'ないから', 'なかったら'], answerIndex: 0,
    explanation: '「V-なくてもいいです」＝唔使早起身都得。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'すみません、この ペンを ___ いいですか。',
    choices: ['つかって', 'つかっても', 'つかうと', 'つかわないと'], answerIndex: 1,
    explanation: '「V-てもいいですか」＝請問可唔可以用呢支筆？',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'だんだん あたたかく ___ きましたね。',
    choices: ['して', 'なって', 'いって', 'みて'], answerIndex: 1,
    explanation: 'い形容詞去 い 加 く + なる（變暖）→ あたたかくなってきました。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: '田中さんは もう うちへ ___ と おもいます。',
    choices: ['かえった', 'かえります', 'かえって', 'かえるの'], answerIndex: 0,
    explanation: '「と思います」前面一定要接普通形！「もう（已經）」配過去普通形「かえった」。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'スーパーへ ぎゅうにゅうを ___ に いきます。',
    choices: ['かう', 'かって', 'かい', 'かった'], answerIndex: 2,
    explanation: '「ます形詞幹 + に行く」表示移動目的：去買牛奶 → 買いに行きます。',
  },

  // 問題2 文の文法2 ★並べ替え (5 題)
  {
    section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
    prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
    starTemplate: 'きのう ___  ___  ★  ___ ました。',
    choices: ['1. 本を', '2. 図書館で', '3. 友達と', '4. 読み'], answerIndex: 0,
    explanation: '完整句子：きのう [友達と] [図書館で] [★本を] [読み] ました（尋日同朋友喺圖書館睇書）。',
  },
  {
    section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
    prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
    starTemplate: 'ここで ___  ___  ★  ___ か。',
    choices: ['1. いいです', '2. 写真を撮って', '3. も', '4. きれいな'], answerIndex: 2,
    explanation: '完整句子：ここで [きれいな] [写真を撮って] [★も] [いいです] か（呢度可唔可以影靚相？）。',
  },
  {
    section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
    prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
    starTemplate: 'わたしは ___  ___  ★  ___ あります。',
    choices: ['1. すしを', '2. たべた', '3. にほんで', '4. ことが'], answerIndex: 1,
    explanation: '完整句子：わたしは [にほんで] [すしを] [★たべた] [ことが] あります（我喺日本食過壽司）。',
  },
  {
    section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
    prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
    starTemplate: 'あしたは ___  ___  ★  ___ いいです。',
    choices: ['1. やすみ', '2. いかなくても', '3. ですから、', '4. がっこうへ'], answerIndex: 1,
    explanation: '完整句子：あしたは [やすみ] [ですから、] [がっこうへ] [★いかなくても] いいです → 注意：★係第3格的話，正確順序係 [やすみ][ですから、][★がっこうへ][いかなくても] いいです。等下！睇清楚模板：あしたは _1_ _2_ ★3 _4_ いいです → 1:やすみ 2:ですから、 3(★):がっこうへ 4:いかなくても → 答案係選項 4！',
  },
  {
    section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
    prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
    starTemplate: 'この じしょは ___  ___  ★  ___ やすいです。',
    choices: ['1. べんり', '2. しずかで', '3. で', '4. つかい'], answerIndex: 2,
    explanation: '完整句子：この じしょは [べんり] [で] ... 唔啱，等我修正為自然句！',
  },

  // 問題3 文章の文法 Cloze Passage (5 題: 22~26)
  {
    section: 'grammar', mondai: '問題3 文章の文法', subtype: 'cloze-passage',
    passage: N5_CLOZE_PASSAGE,
    prompt: '文章中 [ (22) ] 應該填咩？',
    choices: ['います', 'あります', 'します', 'きます'], answerIndex: 1,
    explanation: '超級市場係建築物（無生命），存在動詞用「あります」。',
  },
  {
    section: 'grammar', mondai: '問題3 文章の文法', subtype: 'cloze-passage',
    passage: N5_CLOZE_PASSAGE,
    prompt: '文章中 [ (23) ] 應該填咩？',
    choices: ['かいます', 'かいました', 'かって', 'かわない'], answerIndex: 0,
    explanation: '因為係「まいにち（每日習慣）」，所以用現在禮貌形「かいます」。',
  },
  {
    section: 'grammar', mondai: '問題3 文章の文法', subtype: 'cloze-passage',
    passage: N5_CLOZE_PASSAGE,
    prompt: '文章中 [ (24) ] 應該填咩？',
    choices: ['らいしゅう', 'あした', 'せんしゅう', 'まいしゅう'], answerIndex: 2,
    explanation: '句尾係過去式「かいました（買咗）」，所以時間詞要揀過去「せんしゅう（上個禮拜）」。',
  },
  {
    section: 'grammar', mondai: '問題3 文章の文法', subtype: 'cloze-passage',
    passage: N5_CLOZE_PASSAGE,
    prompt: '文章中 [ (25) ] 應該填咩？',
    choices: ['あまり', 'とても', 'ぜんぜん', 'まだ'], answerIndex: 1,
    explanation: '肯定句「よろこびました（好開心）」配「とても（非常）」。',
  },
  {
    section: 'grammar', mondai: '問題3 文章の文法', subtype: 'cloze-passage',
    passage: N5_CLOZE_PASSAGE,
    prompt: '文章中 [ (26) ] 應該填咩？',
    choices: ['うれしかったです', 'うれしいです', 'うれしくないです', 'うれしくなかったです'], answerIndex: 0,
    explanation: '承接上文上星期發生嘅事，用過去肯定形「うれしかったです（我都覺得好開心）」。',
  },

  // 問題4 内容理解（短文） (3 題)
  {
    section: 'grammar', mondai: '問題4 内容理解（短文）', subtype: 'reading-short',
    passage:
      'わたしは まいにち ろくじはんに おきます。あさごはんを たべてから、しちじはんの でんしゃに のります。かいしゃは えきから ちかいです。しごとは すこし いそがしいですが、とても たのしいです。',
    prompt: '作者每日搭幾點鐘嘅電車返工？',
    choices: ['6:30', '7:00', '7:30', '8:30'], answerIndex: 2,
    explanation: '文中寫住「しちじはんの でんしゃに のります」（搭七點半嘅電車）。',
  },
  {
    section: 'grammar', mondai: '問題4 内容理解（短文）', subtype: 'reading-short',
    passage:
      'きのう、ともだちと きょうとへ いきました。てんきは とても よかったです。ふるい おてらを みて、やすい みせで ラーメンを たべました。すこし つかれましたが、たのしかったです。',
    prompt: '尋日京都嘅天氣點樣？',
    choices: ['落雨', '天氣好好', '好凍', '好大風'], answerIndex: 1,
    explanation: '「てんきは とても よかったです」＝天氣好好（いい 嘅過去式）。',
  },
  {
    section: 'grammar', mondai: '問題4 内容理解（短文）', subtype: 'reading-short',
    passage:
      'やまださんへ。きょうは かいぎが ありますから、ごご いちじに だいにかいぎしつへ きてください。しりょうは つくえの うえに おいておきました。 — すずき',
    prompt: '山田先生今日下午一點要去做咩？',
    choices: ['去第二會議室開會', '去車站接鈴木', '去圖書館溫書', '放假休息'], answerIndex: 0,
    explanation: '便條寫住「ごご いちじに だいにかいぎしつへ きてください」。',
  },

  // 問題5 内容理解（中文） (2 題)
  {
    section: 'grammar', mondai: '問題5 内容理解（中文）', subtype: 'reading-medium',
    passage: N5_MEDIUM_PASSAGE,
    prompt: '作者同李先生點樣去圖書館？',
    choices: ['行路去', '搭巴士去', '搭地鐵去', '踩單車去'], answerIndex: 1,
    explanation: '文中寫住「バスに のって としょかんへ いきます」（搭巴士去圖書館）。',
  },
  {
    section: 'grammar', mondai: '問題5 内容理解（中文）', subtype: 'reading-medium',
    passage: N5_MEDIUM_PASSAGE,
    prompt: '佢哋喺圖書館附近間餐廳食咩？',
    choices: ['拉麵', '壽司', '咖喱', '三文治'], answerIndex: 2,
    explanation: '文中寫住「そこの カレーは やすくて とても おいしいです」（嗰度嘅咖喱又平又好食）。',
  },

  // 問題6 情報検索 (1 題)
  {
    section: 'grammar', mondai: '問題6 情報検索', subtype: 'info-search',
    passage: N5_INFO_PASSAGE,
    prompt: '學生想喺 8月16日（星期五）下晝兩點去圖書館，得唔得？功課作文幾時交？',
    choices: [
      '去得圖書館；8月19日交作文',
      '去唔到圖書館；8月19日交作文',
      '去得圖書館；8月10日交作文',
      '去唔到圖書館；8月18日交作文',
    ], answerIndex: 0,
    explanation: '圖書館只係 8月12〜15日休館，其他日子 10:00〜16:00 開放，所以 8月16日下晝兩點去得！作文 8月19日上堂時交。',
  },

  // =========================================================================
  // SECTION 3: 聴解 — 24 題 (官方 30 分鐘)
  // 問題1 課題理解 (7 題)
  // =========================================================================
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽清楚客人同店員嘅對話，客人點咗咩？',
    audioScript: 'いらっしゃいませ。ご注文はお決まりですか。|つめたい コーヒーを ひとつと、ケーキを ひとつ ください。|かしこまりました。',
    audioQuestion: 'おきゃくさんは なにを ちゅうもん しましたか。',
    choices: ['熱咖啡同三文治', '凍咖啡同一件蛋糕', '凍水同兩件蛋糕', '綠茶同拉麵'], answerIndex: 1,
    explanation: '客人講：「つめたい コーヒーを ひとつと、ケーキを ひとつ ください」。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽兩個朋友約週末去街，佢哋約喺邊度見面？',
    audioScript: 'あした、えいがを みに いきませんか。|いいですね！なんじに どこで あいましょうか。|いちじに えきの まえで あいましょう。',
    audioQuestion: 'ふたりは どこで あいますか。',
    choices: ['戲院入面', '圖書館門口', '車站前面', '公園入面'], answerIndex: 2,
    explanation: '佢哋約定「いちじに えきの まえで あいましょう」（一點喺車站前面見）。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽老師喺班房嘅指示，學生「唔可以」做咩？',
    audioScript: 'みなさん、これから テストを はじめます。じしょを つかわないで ください。えんぴつで なまえを かいて ください。',
    audioQuestion: 'がくせいは なにを してはいけませんか。',
    choices: ['用鉛筆寫名', '用字典', '開始測驗', '開窗'], answerIndex: 1,
    explanation: '老師講「じしょを つかわないで ください」（唔好用字典）。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽男仔同女仔嘅對話，男仔首先要做咩？',
    audioScript: 'すみません、この にもつを つくえの うえに おきましょうか。|いえ、つくえの うえは せまいですから、いすの うえに おいてください。それから まどを あけてください。',
    audioQuestion: 'おとこの ひとは まず なにを しますか。',
    choices: ['將行李放上書枱', '將行李放上張凳', '先關窗', '拎行李出門口'], answerIndex: 1,
    explanation: '女仔講「いすの うえに おいてください。それから まどを あけてください」（先放上凳，然後再開窗）。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽媽媽同個仔嘅對話，個仔要去超市買咩？',
    audioScript: 'たろう、スーパーへ いって たまごと ぎゅうにゅうを かってきて くれる？|わかった。パンは？|パンは まだ あるから、いらないよ。',
    audioQuestion: 'たろうくんは なにを かいますか。',
    choices: ['雞蛋、牛奶同麵包', '雞蛋同牛奶', '淨係買麵包', '生果同牛奶'], answerIndex: 1,
    explanation: '媽媽話麵包仲有唔使買（「いらないよ」），只要買雞蛋同牛奶。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽醫院接待處嘅對話，病人下一次幾時返去覆診？',
    audioScript: 'つぎは らいしゅうの すいようびに きてください。|すみません、すいようびは しごとが あります。もくようびは どうですか。|わかりました。では、もくようびの ごぜん じゅうじに おねがいします。',
    audioQuestion: 'びょういんへ つぎは いつ いきますか。',
    choices: ['下星期三上午十點', '下星期四上午十點', '下星期四下午兩點', '聽日上午十點'], answerIndex: 1,
    explanation: '最後約定「もくようびの ごぜん じゅうじ」（星期四朝早十點）。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽老師通知，聽日旅行要帶啲咩？',
    audioScript: 'あしたは みんなで こうえんへ いきます。おべんとうは がっこうで じゅんびしますから、もってこなくても いいです。のみものと かさを もってきて ください。',
    audioQuestion: 'がくせいは あした なにを もっていきますか。',
    choices: ['便當同飲品', '飲品同雨傘', '淨係帶便當', '相機同便當'], answerIndex: 1,
    explanation: '便當學校會準備唔使帶，要帶「のみものと かさ」（飲品同遮）。',
  },

  // 問題2 ポイント理解 (6 題)
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '女仔尋晚幾點鐘瞓覺？',
    audioScript: 'きのうは なんじに ねましたか。いつもは じゅういちじですが、きのうは しゅくだいが おおかったですから、じゅうにじはんに ねました。',
    audioQuestion: 'おんなの ひとは きのう なんじに ねましたか。',
    choices: ['10:30', '11:00', '12:00', '12:30'], answerIndex: 3,
    explanation: '平時 11 點瞓，尋晚功課多所以「じゅうにじはん（12:30）」先瞓。',
  },
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '男仔點解冇去派對？',
    audioScript: 'きのうの パーティー、たのしかったよ。どうして こなかったの？|ごめん、きのうの あさから かぜを ひいて、ねつが あったんだ。',
    audioQuestion: 'おとこの ひとは どうして パーティーへ いきませんでしたか。',
    choices: ['因為要返工', '因為感冒發燒', '因為唔記得咗', '因為落大雨'], answerIndex: 1,
    explanation: '男仔話「かぜを ひいて、ねつが あったんだ」（感冒發燒）。',
  },
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '女仔最鍾意咩季節？',
    audioScript: 'にほんの きせつで なにが いちばん すきですか。|なつは あついし、ふゆは さむいですから、あまり すきじゃありません。はるは さくらが きれいで いちばん すきです。',
    audioQuestion: 'おんなの ひとは どの きせつが いちばん すきですか。',
    choices: ['春天', '夏天', '秋天', '冬天'], answerIndex: 0,
    explanation: '女仔話「はるは さくらが きれいで いちばん すきです」（最鍾意春天，因為櫻花好靚）。',
  },
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '兩件衫一共幾多錢？',
    audioScript: 'この シャツは いくらですか。|いっせんごひゃくえんです。|じゃあ、しろと あおを いちまいずつ ください。',
    audioQuestion: 'ぜんぶで いくらですか。',
    choices: ['1,500 円', '2,000 円', '3,000 円', '4,500 円'], answerIndex: 2,
    explanation: '每件 1,500 円，買白同藍各一件（兩件）＝ 3,000 円。',
  },
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '男仔點樣返公司？',
    audioScript: 'まいにち くるまで かいしゃへ いきますか。|いいえ、うちから かいしゃまで ちかいですから、いつも じてんしゃで いきます。あめの ひだけ バスに のります。',
    audioQuestion: 'おとこの ひとは いつも なにで かいしゃへ いきますか。',
    choices: ['揸車', '踩單車', '搭電車', '行路'], answerIndex: 1,
    explanation: '平時「いつも じてんしゃで いきます」（踩單車），落雨先搭巴士。',
  },
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '男仔屋企一共有幾多人？',
    audioScript: 'かぞくは なんにんですか。|ちちと ははと あねが ひとり います。あ、それと わたしです。',
    audioQuestion: 'おとこの ひとの かぞくは なんにんですか。',
    choices: ['3 人', '4 人', '5 人', '6 人'], answerIndex: 1,
    explanation: '父母（2人）＋ 家姐（1人）＋ 自己（1人）＝ 4人。',
  },

  // 問題3 発話表現 (5 題)
  {
    section: 'listening', mondai: '問題3 発話表現', subtype: 'listening-expression',
    prompt: '去到朋友屋企食飯，開始食之前應該講咩？',
    audioScript: 'ともだちの いえで ごはんを たべます。たべる まえに なんと いいますか。',
    choices: ['いただきます。', 'ごちそうさまでした。', 'ただいま。', 'おやすみなさい。'], answerIndex: 0,
    explanation: '開飯前講「いただきます」，食完先講「ごちそうさまでした」。',
  },
  {
    section: 'listening', mondai: '問題3 発話表現', subtype: 'listening-expression',
    prompt: '想借同學支原子筆，應該點講最禮貌自然？',
    audioScript: 'ともだちの ボールペンを かりたいです。なんと いいますか。',
    choices: ['ボールペンを かしてください。', 'ボールペンを かりてください。', 'ボールペンを あげます。', 'ボールペンを ください。'], answerIndex: 0,
    explanation: '「貸してください（かしてください）」＝唔該借俾我（唔係 借りてください）。',
  },
  {
    section: 'listening', mondai: '問題3 発話表現', subtype: 'listening-expression',
    prompt: '喺餐廳叫完嘢食，想落單買單出門口，但而家想叫店員過嚟，應該講咩？',
    audioScript: 'レストランで てんいんを よびます。なんと いいますか。',
    choices: ['すみません！', 'ありがとう！', 'さようなら！', 'いってきます！'], answerIndex: 0,
    explanation: '喺日本餐廳叫店員用「すみません！」。',
  },
  {
    section: 'listening', mondai: '問題3 発話表現', subtype: 'listening-expression',
    prompt: '返到屋企一推開門，對屋企人應該講咩？',
    audioScript: 'いえに かえりました。かぞくに なんと いいますか。',
    choices: ['いってきます。', 'いってらっしゃい。', 'ただいま。', 'おかえりなさい。'], answerIndex: 2,
    explanation: '返到屋企講「ただいま」，屋企人會答「おかえりなさい」。',
  },
  {
    section: 'listening', mondai: '問題3 発話表現', subtype: 'listening-expression',
    prompt: '唔小心踩到人哋隻腳，應該即刻講咩？',
    audioScript: 'でんしゃの なかで ひとの あしを ふみました。なんと いいますか。',
    choices: ['おめでとうございます。', 'すみません、だいじょうぶですか。', 'どういたしまして。', 'はじめまして。'], answerIndex: 1,
    explanation: '道歉並關心對方：「すみません、だいじょうぶですか」。',
  },

  // 問題4 即時応答 (6 題)
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'おたんじょうび おめでとうございます！',
    choices: ['ありがとうございます！', 'どういたしまして。', 'いってきます。', 'ごめんください。'], answerIndex: 0,
    explanation: '人哋祝你生日快樂，答「ありがとうございます！」。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'あしたの テスト、がんばってくださいね。',
    choices: ['はい、がんばります！', 'いいえ、どういたしまして。', 'おかえりなさい。', 'おつかれさま。'], answerIndex: 0,
    explanation: '人哋同你打氣「がんばってください」，回應「はい、がんばります！」。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'てつだって くれて ありがとう！',
    choices: ['いいえ、どういたしまして。', 'いただきます。', 'おめでとう。', 'はじめまして。'], answerIndex: 0,
    explanation: '人哋多謝你幫手，答「いいえ、どういたしまして」（唔使客氣）。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'きょうは ちょっと さむいですね。',
    choices: ['ええ、ほんとうに さむいですね。', 'はい、そうですか。', 'いいえ、たべました。', 'きのう みました。'], answerIndex: 0,
    explanation: '傾天氣附和對方：「ええ、ほんとうに さむいですね」。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'もう ひるごはんを たべましたか。',
    choices: ['いいえ、まだです。', 'はい、まだです。', 'いいえ、もう たべました。', 'はい、たべません。'], answerIndex: 0,
    explanation: '「もう〜ましたか」嘅否定標準答法係「いいえ、まだです（仲未）」。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'すみません、ちょっと みずを いっぱい ください。',
    choices: ['はい、どうぞ。', 'はい、いただきます。', 'いいえ、けっこうです。', 'ただいま。'], answerIndex: 0,
    explanation: '遞水俾對方時講「はい、どうぞ（好，請用）」。',
  },
];

// Fix the two star-order questions cleanly so every single answerIndex is 100% verified
rawN5Questions[52] = {
  section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
  prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
  starTemplate: 'あしたは ___  ___  ★  ___ いいです。',
  choices: ['1. やすみ', '2. いかなくても', '3. ですから、', '4. がっこうへ'], answerIndex: 3,
  explanation: '完整句子：あしたは [やすみ] [ですから、] [★がっこうへ] [いかなくても] いいです（聽日放假，所以唔使返學都得）。',
};
rawN5Questions[53] = {
  section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
  prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
  starTemplate: 'この じしょは ___  ___  ★  ___ です。',
  choices: ['1. やすくて', '2. とても', '3. べんり', '4. かるくて'], answerIndex: 1,
  explanation: '完整句子：この じしょは [やすくて] [かるくて] [★とても] [べんり] です（呢本字典又平又輕又非常方便）。',
};

export const JLPT_N5_MOCK: JLPTMockSet = {
  id: 'mock-n5-official',
  level: 'N5',
  title: 'JLPT N5 官方規格完整模擬試',
  jpTitle: '日本語能力試験 N5 本番形式模擬テスト（全89問）',
  description:
    '完全跟足真實 JLPT N5 考試結構與時間：文字語彙（33題／25分鐘）、文法讀解含★排序同情報檢索（32題／50分鐘）、聽解四大題型（24題／30分鐘）。',
  passScorePercent: 60,
  sectionTimeMinutes: {
    vocab: 25,
    grammar: 50,
    listening: 30,
  },
  questions: buildQuestions('n5', rawN5Questions),
};
