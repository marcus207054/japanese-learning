import { JLPTMockSet, JLPTQuestion } from '../types';

type QInit = Omit<JLPTQuestion, 'id'>;

function buildQuestions(prefix: string, list: QInit[]): JLPTQuestion[] {
  return list.map((item, idx) => ({ ...item, id: `${prefix}-${idx + 1}` }));
}

const N4_CLOZE_PASSAGE =
  'わたしは きょねん 日本へ きました。きた ばかりの ときは、日本語が あまり [ (21) ] から、まいにち とても こまりました。でも、クラスメートが やさしく いろいろ [ (22) ]。まいにち テレビを みたり、日本の ともだちと はなしたり する ように しました。[ (23) ]、はんとしぐらい たった とき、スーパーで てんいんの はなしが わかる [ (24) ]。これからも いっしょうけんめい べんきょうを つづけて、らいねんは 日本の かいしゃで はたらこうと [ (25) ]。';

const N4_MEDIUM_PASSAGE =
  '最近、日本では 自転車で 会社へ 通う 人が 増えています。電車は 朝 とても 込みますが、自転車なら 自分の ペースで 行けるからです。また、運動に なるので 健康にも いいと 言われています。しかし、雨の 日や 風が 強い 日は 危ないので、電車や バスを 利用する 人が 多いそうです。私の 友達の 佐藤さんも 先月から 自転車を 始めました。「最初は 足が 痛くて 大変だったけれど、今は 慣れて 毎日 気持ちが いい」と 話していました。';

const N4_INFO_PASSAGE =
  '【市民スポーツセンター プール利用案内】\n・開館時間：火〜土曜日 9:00〜21:00 ／ 日曜日 9:00〜18:00\n・休館日：毎週月曜日（月曜が祝日の場合は火曜日が休み）\n・利用料金：大人 500円 ／ 中学生以下 200円（65歳以上は無料）\n・注意：必ず 水泳帽子を かぶってください。帽子がない方は 受付で 100円で 借りられます。';

const rawN4Questions: QInit[] = [
  // =========================================================================
  // SECTION 1: 言語知識（文字・語彙）— 35 題 (官方 30 分鐘)
  // 問題1 漢字読み (9 題)
  // =========================================================================
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'インターネットで ことばの いみを「調べました」。',
    choices: ['えらびました', 'しらべました', 'はこびました', 'ならべました'], answerIndex: 1,
    explanation: '「調べる」讀做 しらべる（查資料／調查）。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'はしれば、かいぎに「間に合います」。',
    choices: ['まにあいます', 'あいだにあいます', 'かんにあいます', 'ときにあいます'], answerIndex: 0,
    explanation: '「間に合う」讀做 まにあう（趕得切）。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'しんじゅくえきは とても「複雑」です。',
    choices: ['かんたん', 'ふくざつ', 'ていねい', 'とくべつ'], answerIndex: 1,
    explanation: '「複雑」讀做 ふくざつ（複雜）。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'ぶちょうに「褒められて」うれしかったです。',
    choices: ['しかられて', 'ほめられて', 'たのまれて', 'さそわれて'], answerIndex: 1,
    explanation: '「褒める」讀做 ほめる（讚／表揚）。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'しけんの「準備」は もう おわりましたか。',
    choices: ['じゅんび', 'しゅんび', 'じゅんぴ', 'しゅんぴ'], answerIndex: 0,
    explanation: '「準備」讀做 じゅんび。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: 'あしたは「特別」な ひ です。',
    choices: ['とべつ', 'とくべつ', 'どくべつ', 'とくぺつ'], answerIndex: 1,
    explanation: '「特別」讀做 とくべつ。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: '日本の「歴史」に きょうみが あります。',
    choices: ['れきし', 'りきし', 'れいし', 'れっきし'], answerIndex: 0,
    explanation: '「歴史」讀做 れきし（歷史）。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: '「交通」が べんりな ところに すみたいです。',
    choices: ['こうどう', 'こうつう', 'ごうつう', 'こうづう'], answerIndex: 1,
    explanation: '「交通」讀做 こうつう。',
  },
  {
    section: 'vocab', mondai: '問題1 漢字読み', subtype: 'kanji-reading',
    prompt: '「最近」いそがしくて なかなか あえません。',
    choices: ['さいしょ', 'さいご', 'さいきん', 'さいしん'], answerIndex: 2,
    explanation: '「最近」讀做 さいきん。',
  },

  // 問題2 表記 (6 題)
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: 'らいげつ とうきょうへ「ひっこし」ます。',
    choices: ['引っ越します', '引き越します', '引っ来します', '引き来します'], answerIndex: 0,
    explanation: '搬屋（ひっこす）漢字寫做「引っ越す」。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: 'ともだちと「やくそく」が あります。',
    choices: ['約束', '約東', '約速', '約息'], answerIndex: 0,
    explanation: 'やくそく（約定）漢字係「約束」。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: '日本の「ぶんか」を べんきょうして います。',
    choices: ['文花', '文化', '分花', '分化'], answerIndex: 1,
    explanation: 'ぶんか（文化）漢字係「文化」。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: 'へやを「かたづけて」ください。',
    choices: ['片付けて', '方付けて', '形付けて', '肩付けて'], answerIndex: 0,
    explanation: '執拾（かたづける）漢字係「片付ける」。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: '「けしき」が とても きれいでした。',
    choices: ['景色', '影色', '見色', '京色'], answerIndex: 0,
    explanation: 'けしき（風景）漢字係「景色」。',
  },
  {
    section: 'vocab', mondai: '問題2 表記', subtype: 'orthography',
    prompt: '「けいけん」が たいせつです。',
    choices: ['経験', '軽験', '計験', '敬験'], answerIndex: 0,
    explanation: 'けいけん（經驗）漢字係「経験」。',
  },

  // 問題3 文脈規定 (10 題)
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'こわれた じてんしゃを ___ ことができますか。',
    choices: ['なおす', 'おくれる', 'こまる', 'わらう'], answerIndex: 0,
    explanation: '「直す（なおす）」＝修理。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'かいがいで はたらいた ___ が あります。',
    choices: ['しゅみ', 'けいけん', 'やくそく', 'よてい'], answerIndex: 1,
    explanation: '「経験（けいけん）」＝經驗。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'でんしゃが ___ いますから、すわれません。',
    choices: ['すいて', 'こんで', 'あいて', 'やせて'], answerIndex: 1,
    explanation: '「込む（こむ）」＝逼人／擠迫。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'ホテルを ___ おきましたから、あんしんして ください。',
    choices: ['よやくして', 'しっぱいして', 'ちこくして', 'えんりょして'], answerIndex: 0,
    explanation: '「予約しておく」＝預先訂好酒店。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'この じしょは にほんごの べんきょうに とても ___。',
    choices: ['やくにたちます', 'まにあいます', 'きがつきます', 'せわになります'], answerIndex: 0,
    explanation: '「役に立つ（やくにたつ）」＝有用／幫到手。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'おゆが ___ ので、おちゃを いれましょう。',
    choices: ['わいた', 'やけた', 'われた', 'ぬれた'], answerIndex: 0,
    explanation: '水滾咗用自動詞「沸く（わく）」→ お湯が沸いた。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'せんぱいに しごとの ことを ___ しました。',
    choices: ['そうだん', 'さんぽ', 'せんたく', 'そうじ'], answerIndex: 0,
    explanation: '搵前輩商量工作用「相談する（そうだんする）」。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'あめが ふりそうですから、せんたくものを とりこんで ___。',
    choices: ['しまいました', 'おきましょう', 'みました', 'くれました'], answerIndex: 1,
    explanation: '「V-ておく」表示預先做好準備（落雨前收定啲衫）。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'つぎの えきで 地下鉄に ___。',
    choices: ['のりかえます', 'とりかえます', 'ひっこします', 'とどけます'], answerIndex: 0,
    explanation: '轉車用「乗り換える（のりかえる）」。',
  },
  {
    section: 'vocab', mondai: '問題3 文脈規定', subtype: 'context-vocab',
    prompt: 'かぜが ___、げんきに なりました。',
    choices: ['なおって', 'こわれて', 'やめて', 'おわって'], answerIndex: 0,
    explanation: '病好返用自動詞「治る（なおる）」。',
  },

  // 問題4 言い換え類義 (5 題)
  {
    section: 'vocab', mondai: '問題4 言い換え類義', subtype: 'paraphrase',
    prompt: '「たいてい」しちじごろ おきます。（揀最接近意思）',
    choices: ['いつも', 'ほとんど まいにち', 'たまに', 'ぜんぜん'], answerIndex: 1,
    explanation: '「たいてい」＝大多數時候／幾乎每日。',
  },
  {
    section: 'vocab', mondai: '問題4 言い換え類義', subtype: 'paraphrase',
    prompt: 'きょうは「つごう」が わるいです。（揀最接近意思）',
    choices: ['からだの ぐあいが わるいです。', 'じかんが ありません・いけません。', 'てんきが わるいです。', 'きぶんが わるいです。'], answerIndex: 1,
    explanation: '「都合が悪い」指時間／安排上唔方便。',
  },
  {
    section: 'vocab', mondai: '問題4 言い換え類義', subtype: 'paraphrase',
    prompt: '「やっと」えきに つきました。（揀最接近意思）',
    choices: ['すぐに つきました。', 'ながい じかんが かかって、とうとう つきました。', 'まだ つきません。', 'もうすぐ つきます。'], answerIndex: 1,
    explanation: '「やっと」＝好不容易終於到達。',
  },
  {
    section: 'vocab', mondai: '問題4 言い換え類義', subtype: 'paraphrase',
    prompt: '「いっしょうけんめい」べんきょうしました。（揀最接近意思）',
    choices: ['すこしだけ べんきょうしました。', 'とても まじめに がんばって べんきょうしました。', 'たのしく べんきょうしました。', 'ひとりで べんきょうしました。'], answerIndex: 1,
    explanation: '「一生懸命」＝非常拼命努力。',
  },
  {
    section: 'vocab', mondai: '問題4 言い換え類義', subtype: 'paraphrase',
    prompt: '「ぜひ」あそびに きてください。（揀最接近意思）',
    choices: ['きっと かならず きてください。', 'たぶん きてください。', 'たまに きてください。', 'もうすぐ きてください。'], answerIndex: 0,
    explanation: '「ぜひ」＝一定要／千祈要嚟玩。',
  },

  // 問題5 用法 (5 題 — N4 獨有必考題型！)
  {
    section: 'vocab', mondai: '問題5 用法', subtype: 'usage',
    prompt: '揀出「ていねい」用法最正確嘅句子：',
    choices: [
      'きょうは ていねいな てんきですね。',
      'せんせいは いつも ていねいに おしえて くれます。',
      'この みちは ていねいですから、あるきやすいです。',
      'ていねいな ラーメンを たべました。',
    ], answerIndex: 1,
    explanation: '「丁寧（ていねい）」解作有禮貌／細心仔細，配「教える」最自然。',
  },
  {
    section: 'vocab', mondai: '問題5 用法', subtype: 'usage',
    prompt: '揀出「すっかり」用法最正確嘅句子：',
    choices: [
      'かぜが すっかり なおりました。',
      'きのう すっかり がっこうへ いきました。',
      'これから すっかり べんきょうします。',
      'あした すっかり あめが ふるでしょう。',
    ], answerIndex: 0,
    explanation: '「すっかり」配變化後嘅結果，解「完全／徹底（好返晒）」。',
  },
  {
    section: 'vocab', mondai: '問題5 用法', subtype: 'usage',
    prompt: '揀出「えんりょ」用法最正確嘅句子：',
    choices: [
      'どうぞ えんりょしないで たくさん たべてください。',
      'あしたは えんりょが ありますから、やすみます。',
      'この テストは えんりょで むずかしいです。',
      'えきの まえに えんりょが あります。',
    ], answerIndex: 0,
    explanation: '「遠慮しないで（唔使客氣）」係最地道嘅用法！',
  },
  {
    section: 'vocab', mondai: '問題5 用法', subtype: 'usage',
    prompt: '揀出「しっかり」用法最正確嘅句子：',
    choices: [
      'あしたの テストの ために しっかり じゅんびします。',
      'この コーヒーは しっかり あついです。',
      'きのうは しっかり あめでした。',
      'しっかり ともだちが きました。',
    ], answerIndex: 0,
    explanation: '「しっかり準備する」＝穩陣／好好地做好準備。',
  },
  {
    section: 'vocab', mondai: '問題5 用法', subtype: 'usage',
    prompt: '揀出「おかげ」用法最正確嘅句子：',
    choices: [
      'あめの おかげで、しあいが ちゅうしに なりました。',
      'せんせいの おかげで、ごうかく できました。',
      'かぜの おかげで、テストを うけられませんでした。',
      'じこの おかげで、でんしゃが おくれました。',
    ], answerIndex: 1,
    explanation: '「おかげで」只用於正面好結果（「多得老師所以合格」）；壞結果要用「せいで」。',
  },

  // =========================================================================
  // SECTION 2: 言語知識（文法）・読解 — 35 題 (官方 60 分鐘)
  // 問題1 文の文法1 (15 題)
  // =========================================================================
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'まいにち れんしゅうして、かんじが ___ ようになりました。',
    choices: ['かいて', 'かける', 'かこう', 'かかせる'], answerIndex: 1,
    explanation: '可能形 + ようになる＝變得識得寫漢字。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'しゃちょうは いま かいぎしつに ___。',
    choices: ['まいります', 'いらっしゃいます', 'いただきます', 'あげます'], answerIndex: 1,
    explanation: '老闆係上司，要用尊敬語「いらっしゃいます」。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'でんしゃの なかで となりの ひとに あしを ___。',
    choices: ['ふみました', 'ふまれました', 'ふませました', 'ふめました'], answerIndex: 1,
    explanation: '俾隔離個人踩親隻腳（受害被動）→「踏まれました」。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'ねつが あるので、きょうは はやく かえらせて ___ か。',
    choices: ['あげません', 'いただけません', 'くれません', 'やりません'], answerIndex: 1,
    explanation: '「使役て形 + いただけませんか」係職場最禮貌請假句式：「請問可唔可以准我早走？」。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'この くすりを のめば、すぐ 元気に ___ はずです。',
    choices: ['なる', 'なった', 'なって', 'なろう'], answerIndex: 0,
    explanation: '「辭書形 + はずです」＝應該會好返（有根據嘅推測）。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'いっしょうけんめい べんきょうした ___、しけんに ごうかく できませんでした。',
    choices: ['ので', 'のに', 'から', 'なら'], answerIndex: 1,
    explanation: '「〜のに」表示「明明…竟然…」，帶有意外或不甘心嘅語氣！',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'となりの へやで だれか はなしている ___ です。',
    choices: ['よう', 'はず', 'ため', 'こと'], answerIndex: 0,
    explanation: '「〜ようです（似乎…）」根據聽到／睇到嘅線索做推斷。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'そらが くらく なって きました。もうすぐ あめが ___ そうです。',
    choices: ['ふる', 'ふり', 'ふった', 'ふって'], answerIndex: 1,
    explanation: '「ます形詞幹 + そうだ」表示睇落好似就快落雨（樣態）→ 降りそうです。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'てんきよほうに よると、あしたは ゆきが ___ そうです。',
    choices: ['ふる', 'ふり', 'ふって', 'ふれ'], answerIndex: 0,
    explanation: '「普通形 + そうだ」表示聽講／傳聞（天氣預報話聽日會落雪）→ 降るそうです。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'やすみなら、いっしょに りょこうに いきませんか。もし あめが ___、やめましょう。',
    choices: ['ふれば', 'ふったら', 'ふると', 'ふるなら'], answerIndex: 1,
    explanation: '後句有邀請／意志（「やめましょう」），條件句一定要用「たら」→ 降ったら。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'ケーキを ぜんぶ たべて ___ ました。',
    choices: ['おき', 'み', 'しまい', 'あり'], answerIndex: 2,
    explanation: '「V-てしまう」＝唔小心食晒／完全食晒。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'テーブルの うえに 花が かざって ___。',
    choices: ['います', 'あります', 'おきます', 'しまいます'], answerIndex: 1,
    explanation: '「他動詞て形 + てある」表示人為做好後保持嘅狀態（枱面擺咗花裝飾）。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: '日本語が じょうずに なる ___、まいにち ニュースを きいています。',
    choices: ['ために', 'ように', 'から', 'ので'], answerIndex: 1,
    explanation: '「なる（無意志變化）」前面表達目的要用「ように」（意志動詞先用 ために）。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'あしたは テストですから、きょうは はやく ねた ___ いいですよ。',
    choices: ['ほうが', 'ことが', 'ものが', 'ところが'], answerIndex: 0,
    explanation: '「V-たほうがいい」＝俾建議「最好早啲瞓」。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'こどもに やさいを ___ のは たいへんです。',
    choices: ['たべられる', 'たべさせる', 'たべれる', 'たべよう'], answerIndex: 1,
    explanation: '「使役形」：要細路仔食菜（「食べさせる」）。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'この かばんは おも ___、もてません。',
    choices: ['すぎて', 'やすくて', 'にくくて', 'たくて'], answerIndex: 0,
    explanation: '「い形容詞詞幹 + すぎる」＝太重拎唔起 → 重すぎて。',
  },
  {
    section: 'grammar', mondai: '問題1 文の文法1', subtype: 'grammar-choice',
    prompt: 'わたしは まだ 一度も 北海道へ いったことが ないので、ぜひ いって ___ です。',
    choices: ['みたい', 'おきたい', 'しまいたい', 'あげたい'], answerIndex: 0,
    explanation: '「V-てみる」＝試下去一次 → 行ってみたいです。',
  },

  // 問題2 文の文法2 ★並べ替え (5 題)
  {
    section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
    prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
    starTemplate: 'あめが ___  ___  ★  ___ とおもいます。',
    choices: ['1. ふったら、', '2. いえで', '3. えいがを', '4. みよう'], answerIndex: 2,
    explanation: '完整句子：あめが [ふったら、] [いえで] [★えいがを] [みよう] とおもいます（如果落雨，我諗住喺屋企睇戲）。',
  },
  {
    section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
    prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
    starTemplate: 'ねつが ___  ___  ★  ___ ください。',
    choices: ['1. 休ませて', '2. あるので、', '3. きょうは', '4. 会社を'], answerIndex: 3,
    explanation: '完整句子：ねつが [あるので、] [きょうは] [★会社を] [休ませて] ください（因為發燒，今日請准我請假）。',
  },
  {
    section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
    prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
    starTemplate: 'せんせいに ___  ___  ★  ___ ました。',
    choices: ['1. さくぶんを', '2. なおして', '3. わたしの', '4. もらい'], answerIndex: 1,
    explanation: '完整句子：せんせいに [わたしの] [さくぶんを] [★なおして] [もらい] ました（請老師幫我改作文）。',
  },
  {
    section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
    prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
    starTemplate: 'この くつは ___  ___  ★  ___ です。',
    choices: ['1. かるくて', '2. とても', '3. あるき', '4. やすい'], answerIndex: 2,
    explanation: '完整句子：この くつは [かるくて] [とても] [★あるき] [やすい] です（呢對鞋好輕好好行）。',
  },
  {
    section: 'grammar', mondai: '問題2 文の文法2（★並べ替え）', subtype: 'star-order',
    prompt: '將 4 個詞組排成正確句子，邊一個應該放喺 ★ 嘅位置？',
    starTemplate: 'らいねんは ___  ___  ★  ___ います。',
    choices: ['1. 留学', '2. しよう', '3. 日本へ', '4. とおもって'], answerIndex: 1,
    explanation: '完整句子：らいねんは [日本へ] [留学] [★しよう] [とおもって] います（我打算出年去日本留學）。',
  },

  // 問題3 文章の文法 Cloze Passage (5 題: 21~25)
  {
    section: 'grammar', mondai: '問題3 文章の文法', subtype: 'cloze-passage',
    passage: N4_CLOZE_PASSAGE,
    prompt: '文章中 [ (21) ] 應該填咩？',
    choices: ['はなせなかった', 'はなせた', 'はなした', 'はなそう'], answerIndex: 0,
    explanation: '「あまり」配過去可能否定「話せなかった」（當時唔係好識講日文）。',
  },
  {
    section: 'grammar', mondai: '問題3 文章の文法', subtype: 'cloze-passage',
    passage: N4_CLOZE_PASSAGE,
    prompt: '文章中 [ (22) ] 應該填咩？',
    choices: ['おしえてあげました', 'おしえてくれました', 'おしえられました', 'おしえさせました'], answerIndex: 1,
    explanation: '同學（主語 が）主動教「我」，一定要用「教えてくれました」。',
  },
  {
    section: 'grammar', mondai: '問題3 文章の文法', subtype: 'cloze-passage',
    passage: N4_CLOZE_PASSAGE,
    prompt: '文章中 [ (23) ] 應該填咩？',
    choices: ['しかし', 'すると', 'たとえば', 'それでも'], answerIndex: 1,
    explanation: '「すると」表示跟住就出現好結果（半年後就聽得明店員講嘢）。',
  },
  {
    section: 'grammar', mondai: '問題3 文章の文法', subtype: 'cloze-passage',
    passage: N4_CLOZE_PASSAGE,
    prompt: '文章中 [ (24) ] 應該填咩？',
    choices: ['ことにしました', 'ようにしました', 'ようになりました', 'ところでした'], answerIndex: 2,
    explanation: '能力上由唔識變識，用「わかるようになりました」。',
  },
  {
    section: 'grammar', mondai: '問題3 文章の文法', subtype: 'cloze-passage',
    passage: N4_CLOZE_PASSAGE,
    prompt: '文章中 [ (25) ] 應該填咩？',
    choices: ['おもっています', 'おもいました', 'いいました', 'ききました'], answerIndex: 0,
    explanation: '「意向形 + と思っています」表示一直以嚟嘅打算。',
  },

  // 問題4 内容理解（短文） (4 題)
  {
    section: 'grammar', mondai: '問題4 内容理解（短文）', subtype: 'reading-short',
    passage:
      '田中さんへ。来週の土曜日に私の家でパーティーを開くことにしました。もし時間があれば、ぜひ来てください。料理は私が準備しますので、何も持って来なくてもいいです。駅に着いたら、電話してください。迎えに行きます。 — 佐藤',
    prompt: '關於帶食物去派對，佐藤講咗咩？',
    choices: ['田中一定要買飲品嚟', '田中咩都唔使帶嚟', '田中要同佐藤一齊煮飯', '田中要喺車站買蛋糕'], answerIndex: 1,
    explanation: '「何も持って来なくてもいいです」＝咩都唔使帶都得。',
  },
  {
    section: 'grammar', mondai: '問題4 内容理解（短文）', subtype: 'reading-short',
    passage:
      '私は去年から日本語を勉強しています。最初は漢字がとても難しかったですが、毎日少しずつ練習を続けました。今は簡単なニュースなら読めるようになりました。来年は日本へ旅行しようと思っています。',
    prompt: '作者而家做到啲咩？',
    choices: ['流利講商業敬語', '睇得明簡單嘅日文新聞', '喺東京返工生活', '寫日文小說'], answerIndex: 1,
    explanation: '「今は簡単なニュースなら読めるようになりました」。',
  },
  {
    section: 'grammar', mondai: '問題4 内容理解（短文）', subtype: 'reading-short',
    passage:
      '【お知らせ】エレベーターの修理のため、あさって（5月10日）の午前9時から正午までエレベーターが使えません。ご不便をおかけしますが、階段をご利用ください。',
    prompt: '點解 5月10日朝早 9點至 12點唔用得部𨋢？',
    choices: ['因為停電', '因為要維修電梯', '因為大廈清潔', '因為大廈休館'], answerIndex: 1,
    explanation: '「エレベーターの修理のため」（因為電梯維修）。',
  },
  {
    section: 'grammar', mondai: '問題4 内容理解（短文）', subtype: 'reading-short',
    passage:
      'きのう、インターネットで注文した本がやっと届きました。本当は三日前に届くはずだったのですが、台風の影響で遅れたそうです。週末にゆっくり読もうと思います。',
    prompt: '點解本書遲咗送到？',
    choices: ['因為地址寫錯', '因為打風影響', '因為書店冇貨', '因為未俾錢'], answerIndex: 1,
    explanation: '「台風の影響で遅れたそうです」（因為打風影響延遲咗）。',
  },

  // 問題5 内容理解（中文） (4 題)
  {
    section: 'grammar', mondai: '問題5 内容理解（中文）', subtype: 'reading-medium',
    passage: N4_MEDIUM_PASSAGE,
    prompt: '點解最近日本愈來愈多人踩單車返工？',
    choices: [
      '因為電車票價太貴',
      '因為朝早電車好逼，而且踩單車可以按自己節奏又健康',
      '因為公司強制要求',
      '因為單車停車場免費',
    ], answerIndex: 1,
    explanation: '文中提到電車好逼、可以按自己節奏行，又當做運動對健康好。',
  },
  {
    section: 'grammar', mondai: '問題5 内容理解（中文）', subtype: 'reading-medium',
    passage: N4_MEDIUM_PASSAGE,
    prompt: '落雨或者大風嗰日，啲人多數點做？',
    choices: ['照踩單車', '請假唔返工', '改搭電車或者巴士', '行路返工'], answerIndex: 2,
    explanation: '文中寫住「雨の日や風が強い日は危ないので、電車やバスを利用する人が多いそうです」。',
  },
  {
    section: 'grammar', mondai: '問題5 内容理解（中文）', subtype: 'reading-medium',
    passage: N4_MEDIUM_PASSAGE,
    prompt: '佐藤先生幾時開始踩單車返工？',
    choices: ['舊年', '上個月', '今個禮拜', '尋日'], answerIndex: 1,
    explanation: '「佐藤さんも先月から自転車を始めました」（上個月開始）。',
  },
  {
    section: 'grammar', mondai: '問題5 内容理解（中文）', subtype: 'reading-medium',
    passage: N4_MEDIUM_PASSAGE,
    prompt: '佐藤先生而家覺得踩單車返工點樣？',
    choices: ['腳仍然好痛想放棄', '已經習慣咗，每日都覺得好舒服', '覺得好危險', '覺得太浪費時間'], answerIndex: 1,
    explanation: '「今は慣れて毎日気持ちがいい」（已經習慣咗，每日心情都好好）。',
  },

  // 問題6 情報検索 (2 題)
  {
    section: 'grammar', mondai: '問題6 情報検索', subtype: 'info-search',
    passage: N4_INFO_PASSAGE,
    prompt: '30歲嘅大人（冇帶泳帽）同佢 68歲嘅阿媽（有帶泳帽）星期日去游水，一共要俾幾多錢？',
    choices: ['500 円', '600 円', '700 円', '1,100 円'], answerIndex: 1,
    explanation: '30歲大人 500円 + 租泳帽 100円 + 68歲阿媽免費 ＝ 600円！',
  },
  {
    section: 'grammar', mondai: '問題6 情報検索', subtype: 'info-search',
    passage: N4_INFO_PASSAGE,
    prompt: '如果星期一係公眾假期，游泳池星期幾會休館？',
    choices: ['星期日', '星期一', '星期二', '星期三'], answerIndex: 2,
    explanation: '「月曜が祝日の場合は火曜日が休み」（如果星期一係紅日，就改為星期二休館）。',
  },

  // =========================================================================
  // SECTION 3: 聴解 — 28 題 (官方 35 分鐘)
  // 問題1 課題理解 (8 題)
  // =========================================================================
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽辦公室對話，山田點解想早走？',
    audioScript: 'ぶちょう、すみません。あたまが いたいので、きょうは すこし はやく かえらせて いただけませんか。|それは いけませんね。わかりました。きょうは ゆっくり やすんで ください。',
    audioQuestion: 'やまださんは なぜ はやく かえりたいですか。',
    choices: ['因為約咗人食飯', '因為頭痛', '因為電車延誤', '因為做晒所有工作'], answerIndex: 1,
    explanation: '山田講「あたまが いたいので、はやく かえらせて いただけませんか」。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽兩位同事傾旅行，女仔今晚會做咩？',
    audioScript: 'らいげつの りょこう、ホテルは もう よやく しましたか。|まだです。きょうの よる、インターネットで しらべて よやくしようと おもっています。',
    audioQuestion: 'おんなの ひとは きょうの よる なにを しますか。',
    choices: ['取消旅行', '上網查資料同訂酒店', '去車站買車飛', '打電話俾京都朋友'], answerIndex: 1,
    explanation: '女仔講「インターネットで しらべて よやくしようと おもっています」。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽電話留言，男仔首先要做咩？',
    audioScript: 'もしもし、すずきです。あしたの かいぎの ばしょが かわりました。さんかいから ごかいの かいぎしつに なりました。しりょうを にじゅうぶ コピーして おいて ください。',
    audioQuestion: 'おとこの ひとは なにを じゅんび しますか。',
    choices: ['影印 20 份資料', '取消聽日會議', '預約三樓會議室', '買 20 杯咖啡'], answerIndex: 0,
    explanation: '指示係「しりょうを にじゅうぶ コピーして おいて ください」（預先影印 20 份資料）。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽圖書館職員解釋，如果本書遲還點算？',
    audioScript: 'この ほんは にしゅうかん かりられます。もし じかんが たりなかったら、ホームページから いっかいだけ のばす ことが できますよ。',
    audioQuestion: 'ほんを もっと ながく かりたい とき、どうしますか。',
    choices: ['一定要親身去櫃檯', '上網續借一次', '重新買過一本', '打電話俾館長'], answerIndex: 1,
    explanation: '「ホームページから いっかいだけ のばす ことが できます」（可以喺網站續借一次）。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽搬屋對話，邊件傢俬要先搬入廳？',
    audioScript: 'すみません、おおきい ほんだなと テーブルが ありますが、どちらから はこびましょうか。|ほんだなは おくの へやに おきますから、まず ほんだなから おねがいします。',
    audioQuestion: 'さいしょに なにを はこびますか。',
    choices: ['大書架', '餐枱', '雪櫃', '梳化'], answerIndex: 0,
    explanation: '「まず ほんだなから おねがいします」（首先搬書架）。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽餐廳訂枱對話，佢哋最後訂咗幾點？',
    audioScript: 'こんや しちじに よにんで よやく したいんですが。|もうしわけありません。しちじは いっぱいでして、しちじはんなら あいて おります。|じゃ、しちじはんで おねがいします。',
    audioQuestion: 'なんじに よやく しましたか。',
    choices: ['6:30', '7:00', '7:30', '8:00'], answerIndex: 2,
    explanation: '七點滿座，最後訂咗「しちじはん（7:30）」。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽上司指示，份報告幾時之前要交？',
    audioScript: 'この レポート、きんようびの ごご ごじまでに だして ください。あ、でも ぶちょうが もくようびに みたいと おっしゃったので、もくようびの ゆうがたまでに おねがいします。',
    audioQuestion: 'レポートは いつまでに ださなければ いけませんか。',
    choices: ['星期三朝早', '星期四黃昏之前', '星期五下午五點', '下星期一'], answerIndex: 1,
    explanation: '部長星期四想睇，所以改為「もくようびの ゆうがたまで」。',
  },
  {
    section: 'listening', mondai: '問題1 課題理解', subtype: 'listening-task',
    prompt: '聽朋友傾送禮物，佢哋最後決定買咩送俾田中？',
    audioScript: 'たなかさんの たんじょうび、ネクタイと かばん、どっちが いいかな。|たなかさん、せんしゅう あたらしい かばんを かったばかりだよ。ネクタイに しよう。',
    audioQuestion: 'ふたりは なにを かう ことに しましたか。',
    choices: ['袋', '領帶（呔）', '手錶', '銀包'], answerIndex: 1,
    explanation: '田中上星期先買咗新袋，所以決定買領帶（「ネクタイに しよう」）。',
  },

  // 問題2 ポイント理解 (7 題)
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '說話者點解咁開心？',
    audioScript: 'きのう、ともだちに にほんごの テストを てつだって もらいました。それで、きょう せんせいに ほめられて、とても うれしかったです。',
    audioQuestion: 'はなしている ひとは なぜ うれしかったですか。',
    choices: ['因為俾老師讚', '因為測驗取消', '因為收到生日禮物', '因為去咗派對'], answerIndex: 0,
    explanation: '「せんせいに ほめられて、とても うれしかったです」。',
  },
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '男仔點解轉工（搬屋）想搬去新單位？',
    audioScript: 'あたらしい アパートは どうですか。|えきから すこし とおいですけど、まわりが とても しずかで、へやも ひろいので きにいりました。',
    audioQuestion: 'おとこの ひとは あたらしい アパートの どこが すきですか。',
    choices: ['好近車站', '租金好平', '周圍好靜而且間房好闊落', '樓下有便利店'], answerIndex: 2,
    explanation: '「まわりが とても しずかで、へやも ひろいので きにいりました」。',
  },
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '女仔點解冇買到嗰件外套？',
    audioScript: 'さっきの コート、とても にあって いたのに、かわなかったの？|うん、デザインも いろも すきだったんだけど、ねだんを みて びっくりしちゃって…。',
    audioQuestion: 'おんなの ひとは どうして コートを かいませんでしたか。',
    choices: ['因為唔啱身', '因為唔鍾意隻色', '因為太貴', '因為賣晒'], answerIndex: 2,
    explanation: '「ねだんを みて びっくりしちゃって」（睇到價錢嚇一跳＝太貴）。',
  },
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '男仔細個嗰陣唔鍾意食咩，而家點樣？',
    audioScript: 'こどもの ころは やさいが だいきらい でしたが、おとなに なってから すこしずつ たべられる ように なりました。いまは まいにち サラダを たべています。',
    audioQuestion: 'おとこの ひとは いま やさいに ついて どうですか。',
    choices: ['仍然完全唔食', '而家每日都會食沙律', '淨係食生果', '已經戒咗食菜'], answerIndex: 1,
    explanation: '「いまは まいにち サラダを たべています」。',
  },
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '女仔週末點解唔去行山？',
    audioScript: 'どようび、みんなで やまへ のぼりに いくんだけど、いっしょに どう？|いきたいんだけど、どようびは くにから りょうしんが あそびに くることに なっているの。',
    audioQuestion: 'おんなの ひとは どうして やまへ いけませんか。',
    choices: ['因為要 OT', '因為父母由鄉下過嚟探佢', '因為腳痛', '因為要考 JLPT'], answerIndex: 1,
    explanation: '「くにから りょうしんが あそびに くることに なっているの」。',
  },
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '聽天氣預報，聽日下晝天氣會點變化？',
    audioScript: 'あしたの てんきです。ごぜんちゅうは よく はれますが、ごごから くもが おおく なって、よるには あめが ふりだす でしょう。',
    audioQuestion: 'あしたの よるの てんきは どうなりますか。',
    choices: ['天晴', '開始落雨', '落大雪', '打風'], answerIndex: 1,
    explanation: '「よるには あめが ふりだす でしょう」（夜晚會開始落雨）。',
  },
  {
    section: 'listening', mondai: '問題2 ポイント理解', subtype: 'listening-point',
    prompt: '男仔點解遲到？',
    audioScript: 'おそく なって すみません！ねぼう したんじゃなくて、とちゅうで じてんしゃが こわれて しまって、あるいて きたんです。',
    audioQuestion: 'おとこの ひとは どうして おくれましたか。',
    choices: ['因為瞓過龍', '因為中途架單車壞咗要行過嚟', '因為搭錯車', '因為塞車'], answerIndex: 1,
    explanation: '「とちゅうで じてんしゃが こわれて しまって、あるいて きたんです」。',
  },

  // 問題3 発話表現 (5 題)
  {
    section: 'listening', mondai: '問題3 発話表現', subtype: 'listening-expression',
    prompt: '放工比同事早走，應該講邊句職場敬語？',
    audioScript: 'しごとが おわって、どうりょうより はやく かえります。なんと いいますか。',
    choices: ['おさきに しつれいします。', 'おかえりなさい。', 'いらっしゃいませ。', 'ごちそうさまでした。'], answerIndex: 0,
    explanation: '先走一步講「お先に失礼します」，留低嘅同事會答「お疲れ様でした」。',
  },
  {
    section: 'listening', mondai: '問題3 発話表現', subtype: 'listening-expression',
    prompt: '聽唔清楚老師啱啱講咩，想請老師再講一次，邊句最禮貌？',
    audioScript: 'せんせいの はなしが よく きこえませんでした。なんと いいますか。',
    choices: ['もういちど おっしゃって いただけますか。', 'もういちど もうして ください。', 'もういちど いえ！', 'もういちど ききます。'], answerIndex: 0,
    explanation: '對老師用尊敬語「おっしゃる」＋「ていただけますか」最得體。',
  },
  {
    section: 'listening', mondai: '問題3 発話表現', subtype: 'listening-expression',
    prompt: '見到同事拎住好重嘅箱，想主動提出幫手，應該講咩？',
    audioScript: 'どうりょうが おもい にもつを もっています。てつだいたい とき なんと いいますか。',
    choices: ['おもち しましょうか。', 'もって ください。', 'もたせて ください。', 'もっても いいですか。'], answerIndex: 0,
    explanation: '「お〜しましょうか（お持ちしましょうか）」係主動幫人嘅禮貌表達。',
  },
  {
    section: 'listening', mondai: '問題3 発話表現', subtype: 'listening-expression',
    prompt: '離職或者畢業時，感謝老師／上司一直以來嘅照顧，應該講咩？',
    audioScript: 'これまで ずっと せわに なった せんせいに おれいを いいます。なんと いいますか。',
    choices: ['いろいろ おせわに なりました。', 'はじめまして。', 'おだいじに。', 'かしこまりました。'], answerIndex: 0,
    explanation: '「いろいろお世話になりました」＝多謝你一直以嚟嘅照顧。',
  },
  {
    section: 'listening', mondai: '問題3 発話表現', subtype: 'listening-expression',
    prompt: '聽到朋友病咗要請假，應該點安慰對方？',
    audioScript: 'ともだちが かぜを ひいて やすむと いいました。なんと いいますか。',
    choices: ['おだいじに。', 'おめでとうございます。', 'おじゃまします。', 'どういたしまして。'], answerIndex: 0,
    explanation: '探病或對方唔舒服時講「お大事に（祝早日康復）」。',
  },

  // 問題4 即時応答 (8 題)
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'もしよかったら、こんしゅうまつ ごはんでも いかがですか。',
    choices: ['ええ、ぜひ おねがいします！', 'いいえ、どういたしまして。', 'おさきに しつれいします。', 'ただいま かえりました。'], answerIndex: 0,
    explanation: '對方禮貌邀請食飯，開心答應：「ええ、ぜひ おねがいします！」。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'きょうは おつかれさまでした。おさきに しつれいします。',
    choices: ['おつかれさまでした！きをつけて かえってくださいね。', 'いってらっしゃい。', 'いただきます。', 'おめでとうございます。'], answerIndex: 0,
    explanation: '回應先走嘅同事：「お疲れ様でした」。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'この ケーキ、つくったんです。よかったら めしあがってください。',
    choices: ['わあ、おいしそう！いただきます。', 'ごちそうさまでした。', 'おじゃましました。', 'かしこまりました。'], answerIndex: 0,
    explanation: '對方請你食自製蛋糕，答「おいしそう！いただきます」。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'すみません、あしたの かいぎ、ごご にじからで よろしいでしょうか。',
    choices: ['はい、だいじょうぶです。', 'はい、しりません。', 'いいえ、いきました。', 'どういたしまして。'], answerIndex: 0,
    explanation: '確認時間冇問題：「はい、だいじょうぶです」。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'しゃちょうは いま いらっしゃいますか。',
    choices: ['はい、かいぎしつに おります。', 'はい、かいぎしつに まいります。', 'はい、かいぎしつに いただきます。', 'はい、かいぎしつに もうします。'], answerIndex: 0,
    explanation: '對外人講自己公司老闆時用謙讓語「おります」（唔好對外人用 いらっしゃいます）。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'あ、雨が 降ってきたよ。傘、持ってる？',
    choices: ['ううん、忘れちゃったんだ。', 'うん、降らなかったよ。', 'いいえ、昨日買ったよ。', 'はい、晴れてるよ。'], answerIndex: 0,
    explanation: '口語回應冇帶遮：「ううん、忘れちゃったんだ（冇呀，唔記得帶）」。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: '日本語、ずいぶん 上手に なりましたね！',
    choices: ['いいえ、まだまだです。', 'はい、すごく 上手です。', 'どういたしまして。', 'お大事に。'], answerIndex: 0,
    explanation: '日文俾人讚要謙虛回應：「いいえ、まだまだです（邊係呀，仲差得遠）」。',
  },
  {
    section: 'listening', mondai: '問題4 即時応答', subtype: 'listening-quick',
    prompt: '聽完對方講嘅一句說話，揀最自然嘅回應！',
    audioScript: 'すみません、この 漢字、なんと 読むか 知っていますか。',
    choices: ['ええと、「ふくざつ」と 読みますよ。', 'はい、書きましたよ。', 'いいえ、見えませんよ。', 'お先に失礼します。'], answerIndex: 0,
    explanation: '回答漢字讀音：「〜と読みますよ」。',
  },
];

export const JLPT_N4_MOCK: JLPTMockSet = {
  id: 'mock-n4-official',
  level: 'N4',
  title: 'JLPT N4 官方規格完整模擬試',
  jpTitle: '日本語能力試験 N4 本番形式模擬テスト（全98問）',
  description:
    '完全跟足真實 JLPT N4 考試結構與時間：文字語彙含用法題（35題／30分鐘）、文法讀解含★排序同情報檢索（35題／60分鐘）、聽解四大題型（28題／35分鐘）。',
  passScorePercent: 60,
  sectionTimeMinutes: {
    vocab: 30,
    grammar: 60,
    listening: 35,
  },
  questions: buildQuestions('n4', rawN4Questions),
};
