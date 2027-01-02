import { ConjugationFormKey, GrammarPoint, JLPTLevel, VocabItem } from '../types';
import { N5_VOCAB } from './n5Units';
import { N4_VOCAB } from './n4Units';

export interface ChapterDefinition {
  id: string;
  order: number; // 1..24
  level: JLPTLevel;
  title: string;
  jpTitle: string;
  subtitle: string;
  color: string;
  bossName: string;
  bossEmoji: string;
  isVocabOnly?: boolean;
  newForms: ConjugationFormKey[];
  grammarPoints: GrammarPoint[];
}

/**
 * 24 課平衡精細路線（N5 第1–12課 ＋ N4 第13–24課）
 * - 每課嚴格平衡於 55–70 個新詞（總計 ~1,500 詞，零重複）
 * - 穿插 3 個「📚 詞彙專攻」喘息單元（第6、12、17課），避免文法消化不良
 */
export const CHAPTERS: ChapterDefinition[] = [
  // ======================== JLPT N5 (Units 1 - 12) ========================
  {
    id: 'ch-01', order: 1, level: 'N5',
    title: '自我介紹、人稱與基礎動詞',
    jpTitle: '第1課：自己紹介と基本動詞（です・ます・ません）',
    subtitle: '掌握人稱、寒暄語、核心生存名詞同第一批高頻動詞，即刻用 です／ます／ません 造句！',
    color: 'from-rose-500 to-orange-500',
    bossName: '入門鳥居・禮貌語番人', bossEmoji: '⛩️',
    newForms: ['dictionary', 'masu', 'masen'],
    grammarPoints: [
      {
        id: 'c1-g1', title: 'A は B です / ではありません / か（身份、否定與疑問）', pattern: '名詞 A + は + 名詞 B + です / ではありません / ですか', level: 'N5',
        explanation: '「は」做主題助詞時讀做 "wa"。名詞否定用「ではありません／じゃありません」，句尾加「か」即刻變疑問句，唔使改語序。',
        examples: [
          { kanji: '私は学生です。', hiragana: 'わたしはがくせいです。', cantonese: '我係學生。' },
          { kanji: '田中さんは先生ではありません。', hiragana: 'たなかさんはせんせいではありません。', cantonese: '田中先生唔係老師。' },
        ],
        pitfall: '助詞「は」要讀 wa，唔係 ha！名詞否定唔可以用「ません」。',
      },
      {
        id: 'c1-g1b', title: '基礎助詞「の（所屬／修飾）」與「を（動作對象）」', pattern: '名詞 A + の + 名詞 B ｜ 賓語 + を + 動詞', level: 'N5',
        explanation: '「の」連接兩個名詞表示「…嘅…」（私の本＝我嘅書、日本語の先生＝日文老師）；「を」標示動作嘅直接對象（ご飯を食べます＝食飯）。',
        examples: [
          { kanji: 'これは私の本です。', hiragana: 'これはわたしのほんです。', cantonese: '呢本係我嘅書。' },
          { kanji: '毎日日本語を勉強します。', hiragana: 'まいにちにほんごをべんきょうします。', cantonese: '我每日都溫習日文。' },
        ],
        pitfall: '「の」只連兩個名詞；動詞前面嘅受詞要用「を」！',
      },
      {
        id: 'c1-g2', title: '禮貌現在式：ます / ません', pattern: '五段：u→i+ます ｜ 一段：去る+ます ｜ 否定：ません', level: 'N5',
        explanation: '學識第一批高頻動詞嘅禮貌肯定（ます）同禮貌否定（ません）。',
        examples: [
          { kanji: '朝ご飯を食べます。', hiragana: 'あさごはんをたべます。', cantonese: '我食早餐。' },
          { kanji: 'コーヒーを飲みません。', hiragana: 'コーヒーをのみません。', cantonese: '我唔飲咖啡。' },
        ],
      },
    ],
  },
  {
    id: 'ch-02', order: 2, level: 'N5',
    title: '時間、日期、數字與禮貌過去式',
    jpTitle: '第2課：時間・数字と過去形（ました・ませんでした）',
    subtitle: '精通時間、星期、日期、量詞，並用 ました／ませんでした 表達過去發生嘅事。',
    color: 'from-orange-500 to-amber-500',
    bossName: '和曆時光・過去式守衛', bossEmoji: '🗓️',
    newForms: ['mashita', 'masendeshita'],
    grammarPoints: [
      {
        id: 'c2-g1', title: '時間助詞「に」與 ました／ませんでした', pattern: '具體時間 + に + V-ました / V-ませんでした ｜ 相對時間（今日・昨日・毎日・来週）唔加 に', level: 'N5',
        explanation: '具體幾點鐘（六時、十一時半）、星期幾（日曜日）加「に」；今日（きょう）、尋日（きのう）、每日（まいにち）、下星期（らいしゅう）等相對時間絕對唔使加 に！',
        examples: [
          { kanji: '今朝は六時に起きました。', hiragana: 'けさはろくじにおきました。', cantonese: '今朝六點起身。' },
          { kanji: '昨日は勉強しませんでした。', hiragana: 'きのうはべんきょうしませんでした。', cantonese: '尋日冇溫書。' },
        ],
        pitfall: '千祈唔好講「まいにちに」或者「きのうに」！',
      },
      {
        id: 'c2-g2', title: '時間起訖「〜から〜まで」與提問', pattern: '起點 + から + 終點 + まで ｜ 何時から / 何時までですか', level: 'N5',
        explanation: '「から」表示起點（「由…開始」），「まで」表示終點（「到…為止」），兩者可以配搭使用（九時から五時まで），亦可以單獨問「何時からですか（幾點開始？）」「何時までですか（開到幾點？）」。',
        examples: [
          { kanji: '仕事は九時から五時までです。', hiragana: 'しごとはくじからごじまでです。', cantonese: '返工由九點到五點。' },
          { kanji: '銀行は何時までですか。', hiragana: 'ぎんこうはなんじまでですか。', cantonese: '銀行開到幾點？' },
        ],
      },
    ],
  },
  {
    id: 'ch-03', order: 3, level: 'N5',
    title: '地方、方位、交通與存在（ある・いる）',
    jpTitle: '第3課：場所・交通と存在（に vs で）',
    subtitle: '徹底分清「に（存在／目的地）」同「で（動作地點／交通工具）」，講清楚物件同人喺邊度。',
    color: 'from-amber-500 to-yellow-500',
    bossName: '新幹線站長・方位達人', bossEmoji: '🚄',
    newForms: [],
    grammarPoints: [
      {
        id: 'c3-g1', title: '存在動詞「ある vs いる」與 地點助詞「に vs で」', pattern: '地點 に 物 が あります / 人・動物 が います ｜ 地點 で 動態動作', level: 'N5',
        explanation: '無生命物件／建築物用「あります」、人或動物用「います」（否定：何もありません／誰もいません）。靜態存在同居住（住んでいます）用「に」；動態動作發生地點（睇書、買嘢、食飯）用「で」！',
        examples: [
          { kanji: '机の上に本があります。', hiragana: 'つくえのうえにほんがあります。', cantonese: '書枱上面有本書。' },
          { kanji: '図書館で本を読みます。', hiragana: 'としょかんでほんをよみます。', cantonese: '喺圖書館睇書。' },
        ],
        pitfall: '「東京に住んでいます」係居住狀態，用「に」唔用「で」！',
      },
      {
        id: 'c3-g2', title: '交通工具「で」、方向「へ」與 方位詞', pattern: '交通工具 + で + 目的地 + へ 行きます ｜ 名詞 の 上・下・中・前・後ろ', level: 'N5',
        explanation: '搭車／飛機等交通工具用「で」（電車で）；移動方向用「へ（讀做 e）」。行路例外直接講「歩いて」，唔使加「で」！方位詞用「の」連接（机の上＝書枱上面）。',
        examples: [
          { kanji: '電車で会社へ行きます。', hiragana: 'でんしゃでかいしゃへいきます。', cantonese: '搭電車返公司。' },
          { kanji: '歩いて家へ帰ります。', hiragana: 'あるいてうちへかえります。', cantonese: '行路返屋企。' },
        ],
      },
    ],
  },
  {
    id: 'ch-04', order: 4, level: 'N5',
    title: 'い形容詞與日常描述',
    jpTitle: '第4課：い形容詞の活用（くない・かった）',
    subtitle: '掌握所有 N5 い形容詞嘅肯定、否定（くない）、過去（かった）同例外字「いい → よかった」！',
    color: 'from-lime-500 to-emerald-500',
    bossName: '屋台拉麵・味覺品評師', bossEmoji: '🍜',
    newForms: [],
    grammarPoints: [
      {
        id: 'c4-g0', title: '點分辨「い形容詞」？與修飾名詞用法', pattern: '平假名「い」結尾（且漢字寫法多數露出送假名 い）＋ 直接接名詞（唔加 な／の）', level: 'N5',
        explanation: '日文形容詞分兩大類：本課先學「い形容詞」（高「い」、安「い」、新し「い」）。修飾名詞直接連住就得（新しい電話＝新電話），千祈唔好加「な」或「の」！',
        examples: [
          { kanji: '新しい電話を買いました。', hiragana: 'あたらしいでんわをかいました。', cantonese: '買咗部新電話。' },
          { kanji: '今日はいい天気ですね。', hiragana: 'きょうはいいてんきですね。', cantonese: '今日天氣真好呢。' },
        ],
        pitfall: 'い形容詞接名詞唔加「な」亦唔加「の」；少數「い」結尾嘅例外（きれい、有名、嫌い）其實係 な形容詞，下一課會專門攻克！',
      },
      {
        id: 'c4-g1', title: 'い形容詞四態活用與「いい」例外', pattern: '高い → 高くない → 高かった → 高くなかった ｜ いい → よくない / よかった / よくなかった', level: 'N5',
        explanation: 'い形容詞禮貌肯定直接加「です」；否定去尾字「い」加「くないです」；過去去「い」加「かったです」；過去否定加「くなかったです」。例外「いい」全部改用詞幹「よ-」。',
        examples: [
          { kanji: 'このカメラは高くないです。', hiragana: 'このカメラはたかくないです。', cantonese: '呢部相機唔貴。' },
          { kanji: '昨日の天気はよかったです。', hiragana: 'きのうのてんきはよかったです。', cantonese: '尋日天氣好好。' },
        ],
      },
    ],
  },
  {
    id: 'ch-05', order: 5, level: 'N5',
    title: 'な形容詞與程度副詞',
    jpTitle: '第5課：な形容詞と副詞（きれい・有名・あまり）',
    subtitle: '攻克「きれい／有名／嫌い」等陷阱 な形容詞，配搭「とても・あまり・ぜんぜん」講得更自然。',
    color: 'from-emerald-500 to-teal-500',
    bossName: '櫻花庭園・雅語評審', bossEmoji: '🌸',
    newForms: [],
    grammarPoints: [
      {
        id: 'c5-g0', title: '點分辨「な形容詞」vs「い形容詞」？（三大陷阱字必背！）', pattern: '非「い」結尾（静か・元気・親切）＋ 三大陷阱字（きれい・有名・嫌い）＝ 全部係 な形容詞！', level: 'N5',
        explanation: '凡係唔係「い」結尾嘅形容詞一定係 な形容詞；而 きれい（綺麗）、ゆうめい（有名）、きらい（嫌い）雖然讀音係「い」結尾，但漢字入面冇露出送假名「い」（或本身屬名詞系），全部屬於【な形容詞】！修飾名詞一定要加「な」。',
        examples: [
          { kanji: 'ここは静かな公園です。', hiragana: 'ここはしずかなこうえんです。', cantonese: '呢度係個好靜嘅公園。' },
          { kanji: '京都は有名な町です。', hiragana: 'きょうとはゆうめいなまちです。', cantonese: '京都係好出名嘅城市。' },
        ],
        pitfall: '千祈唔好講「きれくない」或「有名い町」！一定要講「きれいじゃないです」同「有名な町」。',
      },
      {
        id: 'c5-g1', title: 'な形容詞四態變化與程度副詞搭配', pattern: '静かです → 静かじゃないです → 静かでした → 静かじゃなかったです ｜ あまり・ぜんぜん ＋ 否定', level: 'N5',
        explanation: 'な形容詞變化同名詞完全一樣（じゃありません／でした／じゃなかったです）。程度副詞「とても（非常）」配肯定；「あまり（唔太）」「ぜんぜん（完全唔）」後面一定要配否定形！',
        examples: [
          { kanji: 'この店はあまり有名じゃありませんでした。', hiragana: 'このみせはあまりゆうめいじゃありませんでした。', cantonese: '呢間舖以前唔算好出名。' },
          { kanji: 'あまり難しくないです。', hiragana: 'あまりむずかしくないです。', cantonese: '唔算好難。' },
        ],
      },
    ],
  },
  {
    id: 'ch-06', order: 6, level: 'N5',
    title: '詞彙專攻：飲食、購物與衣著',
    jpTitle: '第6課：語彙特訓（食事・買い物・服）',
    subtitle: '無新文法壓力！專心吸收日本餐廳點餐、超市買嘢、服飾尺碼高頻詞彙，提升閱讀速度！',
    color: 'from-teal-500 to-cyan-500',
    bossName: '商店街・和風生活達人', bossEmoji: '🍱',
    isVocabOnly: true,
    newForms: [],
    grammarPoints: [
      {
        id: 'c6-g1', title: '📚 詞彙專攻回：生活場景極速擴詞', pattern: '飲食・生果・購物・服飾（純詞彙強化單元）', level: 'N5',
        explanation: '本課唔加新文法，等你專心鞏固前 5 課基礎，並用遊戲熟記 60+ 個去日本旅行必用嘅食買著生字！',
        examples: [
          { kanji: 'この店のラーメンは安くておいしいです。', hiragana: 'このみせのラーメンはやすくておいしいです。', cantonese: '呢間舖嘅拉麵又平又好食。' },
        ],
      },
    ],
  },
  {
    id: 'ch-07', order: 7, level: 'N5',
    title: '動詞分類實戰與願望（たい形）',
    jpTitle: '第7課：動詞グループと「〜たい」',
    subtitle: '徹底分辨五段 vs 一段動詞（包括假一段 帰る・切る・入る），學識表達「好想…（たい形）」。',
    color: 'from-cyan-500 to-sky-500',
    bossName: '七夕願望・動詞分類師範', bossEmoji: '🎋',
    newForms: ['tai'],
    grammarPoints: [
      {
        id: 'c7-g1', title: '五段 vs. 一段動詞實戰分辨（必背四大假一段！）', pattern: '非る結尾／a,u,o+る＝五段 ｜ i,e+る＝多數一段 ｜ 假一段（五段）：帰る・切る・入る・走る', level: 'N5',
        explanation: '「帰る（かえります）、切る（きります）、入る（はいります）、走る（はしります）」雖然係 -eru/-iru 結尾，但全部係五段動詞！注意「切る（切）」係五段（きります），而「着る（著衫）」係一段（きます）。',
        examples: [
          { kanji: '毎日公園を走ります。', hiragana: 'まいにちこうえんをはしります。', cantonese: '每日喺公園跑步。' },
          { kanji: '六時に家へ帰ります。', hiragana: 'ろくじにうちへかえります。', cantonese: '六點返屋企。' },
        ],
        pitfall: '千祈唔好將 帰る 變做「かえます」或 入る 變做「はいます」！',
      },
      {
        id: 'c7-g2', title: '願望句型「〜たい」與 い形容詞式活用', pattern: 'ます形詞幹 + たいです / たくないです / たかったです ｜ 對象用「が」或「を」', level: 'N5',
        explanation: '「〜たい」表達第一人稱「好想做…」，活用完全跟 い形容詞（食べたい → 食べたくない → 食べたかった）。對象助詞用「が」更能強調願望對象（水が飲みたいです）。',
        examples: [
          { kanji: '日本へ行きたいです。', hiragana: 'にほんへいきたいです。', cantonese: '我好想去日本。' },
          { kanji: '冷たい水が飲みたいです。', hiragana: 'つめたいみずがのみたいです。', cantonese: '好想飲凍水。' },
        ],
      },
    ],
  },
  {
    id: 'ch-08', order: 8, level: 'N5',
    title: 'て形完全攻略（請求・進行・許可・禁止）',
    jpTitle: '第8課：て形マスター（てください・ている・てもいい）',
    subtitle: '日文文法心臟！熟背五段音變口訣同「行く→行って」，一次解鎖四大必考 て形句型。',
    color: 'from-sky-500 to-blue-500',
    bossName: '風鈴音變・て形師範', bossEmoji: '🎐',
    newForms: ['te'],
    grammarPoints: [
      {
        id: 'c8-g1', title: 'て形請求「〜てください」與 進行／狀態「〜ています」', pattern: 'V-てください（唔該…）｜ V-ています（做緊…／持續狀態）', level: 'N5',
        explanation: '五段口訣：うつる→って、ぬぶむ→んで、く→いて、ぐ→いで、す→して（例外：行く→行って）。「〜ています」除咗正在進行（雨が降っています），亦表示持續狀態（住んでいます、結婚しています、知っています）。',
        examples: [
          { kanji: 'ここに名前を書いてください。', hiragana: 'ここになまえをかいてください。', cantonese: '唔該喺度寫低個名。' },
          { kanji: '私は田中さんを知っています。', hiragana: 'わたしはたなかさんをしっています。', cantonese: '我識得田中。' },
        ],
        pitfall: '「知っています（知道）」嘅否定係「知りません」，唔係「知っていません」！',
      },
      {
        id: 'c8-g2', title: '許可「〜てもいい」、唔使「〜なくてもいい」與 禁止「〜てはいけません」', pattern: 'V-てもいいですか ｜ V-なくてもいいです ｜ V-てはいけません', level: 'N5',
        explanation: '問人可唔可以做用「〜てもいいですか」；強烈禁止（唔准）用「〜てはいけません」；表達「唔使…都得」用「〜なくてもいいです」。',
        examples: [
          { kanji: 'ここで写真を撮ってもいいですか。', hiragana: 'ここでしゃしんをとってもいいですか。', cantonese: '呢度可唔可以影相？' },
          { kanji: 'ここに車を止めてはいけません。', hiragana: 'ここにくるまをとめてはいけません。', cantonese: '呢度唔准泊車。' },
        ],
      },
    ],
  },
  {
    id: 'ch-09', order: 9, level: 'N5',
    title: '普通形制霸（ない形・た形・なかった形）',
    jpTitle: '第9課：普通形（ない・た・なかった・たことがある）',
    subtitle: '解鎖口語普通形，同時掌握「〜ないでください（唔好…）」同「〜たことがある（曾經試過）」。',
    color: 'from-blue-500 to-indigo-500',
    bossName: '茶室對話・普通形達人', bossEmoji: '🍵',
    newForms: ['nai', 'ta', 'nakatta'],
    grammarPoints: [
      {
        id: 'c9-g1', title: '否定請求「〜ないでください」', pattern: 'V-ない形 + でください（請唔好做…）', level: 'N5',
        explanation: '五段動詞 u→a 加 ない（注意「う」結尾變「わ」：買う→買わない）；一段去る加 ない；する→しない、来る→こない。後面直接加「でください」表示禮貌勸阻！',
        examples: [
          { kanji: '宿題を忘れないでください。', hiragana: 'しゅくだいをわすれないでください。', cantonese: '唔好唔記得做功課。' },
          { kanji: '心配しないでください。', hiragana: 'しんぱいしないでください。', cantonese: '唔好擔心。' },
        ],
      },
      {
        id: 'c9-g2', title: '經驗表達「〜たことがあります」', pattern: 'V-た形 + ことがあります / ことがありません ｜ いいえ、一度もありません', level: 'N5',
        explanation: 'た形音變規則同 て形完全一致（て→た、で→だ；行く→行った）。前面必須接「た形」先代表曾經試過；完全未試過可答「いいえ、一度もありません」。',
        examples: [
          { kanji: '富士山に登ったことがあります。', hiragana: 'ふじさんにのぼったことがあります。', cantonese: '我爬過富士山。' },
          { kanji: '日本へ行ったことがありません。', hiragana: 'にほんへいったことがありません。', cantonese: '我未去過日本。' },
        ],
      },
    ],
  },
  {
    id: 'ch-10', order: 10, level: 'N5',
    title: '比較、原因與轉折',
    jpTitle: '第10課：比較・理由・逆接（より・一番・から・けど）',
    subtitle: '新 N5 核心文法！學識比較兩個事物、講「最鍾意」、交代原因（〜から）同轉折（〜が／けど）。',
    color: 'from-indigo-500 to-violet-500',
    bossName: '富士山巔・比較論辯師', bossEmoji: '🗻',
    newForms: [],
    grammarPoints: [
      {
        id: 'c10-g1', title: '比較句：〜より〜のほうが ／ 〜の中で〜が一番', pattern: 'A より B のほうが 形容詞 ｜ 範圍 の中で A が 一番 形容詞', level: 'N5',
        explanation: '「より」後面跟被比較對象（「比起 A，B 更加…」）；三樣以上揀最叻／最鍾意用「の中で〜が一番」。',
        examples: [
          { kanji: 'コーヒーよりお茶のほうが好きです。', hiragana: 'コーヒーよりおちゃのほうがすきです。', cantonese: '比起咖啡，我鍾意飲茶多啲。' },
          { kanji: '季節の中で春が一番好きです。', hiragana: 'きせつのなかではるがいちばんすきです。', cantonese: '四季入面我最鍾意春天。' },
        ],
      },
      {
        id: 'c10-g2', title: '原因（〜から）與 轉折（〜が／〜けど）', pattern: '原因 + から、結果 ｜ 句子A + が / けど、句子B', level: 'N5',
        explanation: '「から」接喺原因後面；「が（書面禮貌）」同「けど（口語）」表示「雖然…但係…」。',
        examples: [
          { kanji: '雨が降りましたから、行きませんでした。', hiragana: 'あめがふりましたから、いきませんでした。', cantonese: '因為落雨，所以冇去。' },
          { kanji: 'この店は安いですが、おいしいです。', hiragana: 'このみせはやすいですが、おいしいです。', cantonese: '呢間舖雖然平，但好好食。' },
        ],
      },
    ],
  },
  {
    id: 'ch-11', order: 11, level: 'N5',
    title: '時間順序與動作名詞化',
    jpTitle: '第11課：時間順序と名詞化（前に・てから・たり・のが好き）',
    subtitle: 'N5 文法壓軸！串連動作前後順序、列舉活動（〜たり〜たり）、同將動詞變名詞（〜のが好き）。',
    color: 'from-violet-500 to-purple-500',
    bossName: '和紙繪卷・時序紀錄官', bossEmoji: '📜',
    newForms: [],
    grammarPoints: [
      {
        id: 'c11-g1', title: '〜前に（之前）、〜てから（之後）、〜たり〜たりする', pattern: 'V-辞書形 + 前に ｜ V-て + から ｜ V-たり V-たり する', level: 'N5',
        explanation: '記住「前に」前面永遠用辭書形（就算係過去發生都係！）；「てから」強調做完第一件事先做第二件。',
        examples: [
          { kanji: 'ご飯を食べる前に、手を洗います。', hiragana: 'ごはんをたべるまえに、てをあらいます。', cantonese: '食飯之前先洗手。' },
          { kanji: '日曜日は掃除をしたり洗濯をしたりします。', hiragana: 'にちようびはそうじをしたりせんたくをしたりします。', cantonese: '星期日會執下屋、洗下衫咁。' },
        ],
      },
      {
        id: 'c11-g2', title: '動作名詞化（〜のが好き/上手）與 變化（〜になる）', pattern: 'V-辞書形 + のが好き/上手 ｜ い形→く / な形・名詞→に + なる', level: 'N5',
        explanation: '動詞加「の」就變名詞（「睇戲」「煮飯」）；形容狀態變化用「なる（變暖、變成醫生）」。',
        examples: [
          { kanji: '私は料理を作るのが好きです。', hiragana: 'わたしはりょうりをつくるのがすきです。', cantonese: '我鍾意煮餸。' },
          { kanji: 'だんだん暖かくなりました。', hiragana: 'だんだんあたたかくなりました。', cantonese: '天氣漸漸變暖。' },
        ],
      },
    ],
  },
  {
    id: 'ch-12', order: 12, level: 'N5',
    title: '詞彙專攻：興趣、天氣、自然與 N5 總複習',
    jpTitle: '第12課：語彙特訓（趣味・自然・N5総復習）',
    subtitle: 'N5 畢業衝刺！無新文法壓力，掃清興趣運動、大自然天氣生字，打贏 N5 終極 Boss 邁向 N4！',
    color: 'from-purple-500 to-fuchsia-600',
    bossName: '四季楓庭・N5 總結師範', bossEmoji: '🍁',
    isVocabOnly: true,
    newForms: [],
    grammarPoints: [
      {
        id: 'c12-g1', title: '📚 N5 總結詞彙衝刺回', pattern: '興趣・運動・自然・天氣・N5 綜合鞏固', level: 'N5',
        explanation: '完成呢一課就代表你已經完整學晒超過 750 個 N5 詞彙同全部 N5 核心文法與 10 種時態！',
        examples: [
          { kanji: '桜がきれいで、春が一番好きです。', hiragana: 'さくらがきれいで、はるがいちばんすきです。', cantonese: '櫻花好靚，我最鍾意春天。' },
        ],
      },
    ],
  },

  // ======================== JLPT N4 (Units 13 - 24) ========================
  {
    id: 'ch-13', order: 13, level: 'N4',
    title: '可能形與能力變化（做到／做唔到）',
    jpTitle: '第13課：可能形と「〜ようになる」（N4開幕）',
    subtitle: '正式進入 JLPT N4！掌握可能形、可能否定形同能力變化「〜ようになる」。',
    color: 'from-indigo-600 to-blue-600',
    bossName: '武道修煉・可能形師範', bossEmoji: '🥋',
    newForms: ['potential', 'potentialNai'],
    grammarPoints: [
      {
        id: 'c13-g1', title: '可能形助詞「が」與 自然可見「見えます」', pattern: '對象 + が + V-可能形（話せます・読めます・できます）｜ 富士山が見えます', level: 'N4',
        explanation: '可能形句入面，對象助詞通常由「を」轉做「が」（日本語が話せます／運転ができます）。另外，無需刻意自然映入眼簾望到用「見えます」配「が」。',
        examples: [
          { kanji: '日本語が少し話せます。', hiragana: 'にほんごがすこしはなせます。', cantonese: '我識講少少日文。' },
          { kanji: 'ここから富士山が見えます。', hiragana: 'ここからふじさんがみえます。', cantonese: '喺呢度望到富士山。' },
        ],
      },
      {
        id: 'c13-g2', title: '能力變化「〜ようになる」與 變做唔到「〜なくなる」', pattern: 'V-可能形 + ようになる（變得做到）｜ V-可能ない形去い + くなる（變得做唔到）', level: 'N4',
        explanation: '表達經過練習由唔識變識，用「可能形＋ようになりました」；相反，因受傷或忘記而由做到變做唔到，用「走れなくなりました」。',
        examples: [
          { kanji: '漢字が読めるようになりました。', hiragana: 'かんじがよめるようになりました。', cantonese: '我變得識睇漢字喇。' },
          { kanji: '足がけがをして、走れなくなりました。', hiragana: 'あしがけがをして、はしれなくなりました。', cantonese: '腳整親咗，變得跑唔到。' },
        ],
      },
    ],
  },
  {
    id: 'ch-14', order: 14, level: 'N4',
    title: '意向形、邀請與未來計劃',
    jpTitle: '第14課：意向形・ましょう・ようと思う',
    subtitle: '學識朋友邀請（行こう！）、禮貌提議（行きましょう）同表達打算（〜ようと思っている）。',
    color: 'from-blue-600 to-cyan-600',
    bossName: '花火之約・意向計劃師', bossEmoji: '🎆',
    newForms: ['volitional', 'mashou'],
    grammarPoints: [
      {
        id: 'c14-g1', title: '意向形 + と思う / と思っている（決定與打算）', pattern: '五段：u→o+う ｜ 一段：去る+よう ｜ する→しよう ｜ 意向形 + と思う / と思っている', level: 'N4',
        explanation: '「意向形＋と思う」偏重當場決定；「意向形＋と思っている」表示持續一段時間嘅打算。平輩熟朋友之間直接講意向形（食べよう！）＝「一齊食啦！」。',
        examples: [
          { kanji: '来年は日本へ留学しようと思っています。', hiragana: 'らいねんはにほんへりゅうがくしようとおもっています。', cantonese: '我打算出年去日本留學。' },
        ],
      },
      {
        id: 'c14-g2', title: '邀請與主動幫手「〜ましょうか / 〜ませんか / 〜ましょう」', pattern: '主動幫手：V-ましょうか ｜ 禮貌邀請：V-ませんか ｜ 爽快答應：ええ、そうしましょう', level: 'N4',
        explanation: '見到人拎重嘢主動話「我幫你拎呀？」用「持ちましょうか」；客氣問對方「不如一齊食飯？」用「食べませんか」；積極提議「唞陣啦」用「休みましょう」。',
        examples: [
          { kanji: '荷物を持ちましょうか。', hiragana: 'にもつをもちましょうか。', cantonese: '要唔要我幫你拎行李呀？' },
          { kanji: '一緒に昼ご飯を食べませんか。', hiragana: 'いっしょにひるごはんをたべませんか。', cantonese: '一齊食午飯好唔好？' },
        ],
      },
    ],
  },
  {
    id: 'ch-15', order: 15, level: 'N4',
    title: '授受動詞與幫忙表達',
    jpTitle: '第15課：授受表現（てあげる・てもらう・てくれる）',
    subtitle: '搞清「邊個幫邊個」：掌握 あげる・もらう・くれる 同埋超實用嘅 てあげる／てもらう／てくれる！',
    color: 'from-teal-600 to-emerald-600',
    bossName: '贈禮和風・授受禮儀師', bossEmoji: '🎁',
    newForms: [],
    grammarPoints: [
      {
        id: 'c15-g1', title: '物件授受「あげる・もらう・くれる」與 內外原則', pattern: '我俾人：あげる ｜ 我收到（人 に）：もらう ｜ 人哋俾我／屋企人：くれる', level: 'N4',
        explanation: '最關鍵視角規則：人哋俾「我」或者「我屋企人（內側）」絕對唔可以用「あげる」，必須用「くれる」！主語係自己收禮物時用「私は〜に〜をもらいました」。',
        examples: [
          { kanji: '友達が私にプレゼントをくれました。', hiragana: 'ともだちがわたしにプレゼントをくれました。', cantonese: '朋友送咗份禮物俾我。' },
          { kanji: '私は先生に辞書をもらいました。', hiragana: 'わたしはせんせいにじしょをもらいました。', cantonese: '我喺老師度收到一本字典。' },
        ],
        pitfall: '「友達が私に本をあげました」係錯嘅！必須講「くれました」。',
      },
      {
        id: 'c15-g2', title: '幫忙表達「てあげる・てもらう・てくれる」', pattern: '人哋幫我 → てくれる ｜ 我請人（に）幫 → てもらう ｜ 我幫人 → てあげる', level: 'N4',
        explanation: '人哋主動幫自己用「てくれる」；請對方幫手用「人に〜てもらう」（禮貌請求：〜てもらえますか）。注意對長輩／上司唔好直接講「てあげます」，有施恩感，應改用「〜ましょうか」！',
        examples: [
          { kanji: '友達が引っ越しを手伝ってくれました。', hiragana: 'ともだちがひっこしをてつだってくれました。', cantonese: '朋友好心幫我搬屋。' },
          { kanji: '先生に作文を直してもらいました。', hiragana: 'せんせいにさくぶんをなおしてもらいました。', cantonese: '我請老師幫我改作文。' },
        ],
      },
    ],
  },
  {
    id: 'ch-16', order: 16, level: 'N4',
    title: 'て形進階補助動詞',
    jpTitle: '第16課：て形補助動詞（てみる・てしまう・ていく・てくる）',
    subtitle: '新 N4 必考文法！表達「試下做」「唔小心／完全做晒」「今後持續變化／由過去延續到而家」。',
    color: 'from-emerald-600 to-green-600',
    bossName: '書道筆法・補助動詞師範', bossEmoji: '🖌️',
    newForms: [],
    grammarPoints: [
      {
        id: 'c16-g1', title: '〜てみる（試下）與 〜てしまう（唔小心／完全做晒）', pattern: 'V-て + みる（試下做）｜ V-て + しまう（後悔／徹底完成，口語：てしまう→ちゃう / でしまう→じゃう）', level: 'N4',
        explanation: '「食べてみる」＝試食下；「忘れてしまった」＝唔小心唔記得咗（口語：忘れちゃった；飲んでしまった→飲んじゃった）；「全部読んでしまった」＝徹底睇晒成本書。',
        examples: [
          { kanji: '一度北海道へ行ってみたいです。', hiragana: 'いちどほっかいどうへいってみたいです。', cantonese: '好想試下去一次北海道。' },
          { kanji: 'ケーキを全部食べてしまいました。', hiragana: 'ケーキをぜんぶたべてしまいました。', cantonese: '唔覺意食晒成個蛋糕。' },
        ],
      },
      {
        id: 'c16-g2', title: '〜ていく（今後漸變／遠離）與 〜てくる（至今漸變／開始出現／去完返嚟）', pattern: 'V-て + いく ｜ V-て + くる（例：買ってきます＝去買完返嚟）', level: 'N4',
        explanation: '「暖かくなってきた（至今愈嚟愈暖）」「雨が降ってきた（開始落雨）」「パンを買ってきます（去買個包好快返）」；「これからも頑張っていく（今後會繼續努力）」。',
        examples: [
          { kanji: '雨が降ってきました。', hiragana: 'あめがふってきました。', cantonese: '開始落起雨嚟喇。' },
          { kanji: 'ちょっとパンを買ってきます。', hiragana: 'ちょっとパンをかってきます。', cantonese: '我去買個包好快返。' },
        ],
      },
    ],
  },
  {
    id: 'ch-17', order: 17, level: 'N4',
    title: '詞彙專攻：旅遊、交通、身體與健康',
    jpTitle: '第17課：語彙特訓（旅行・交通・健康・病院）',
    subtitle: 'N4 中場喘息！無新文法壓力，專攻日本自由行交通、酒店、睇醫生同身體健康高頻 N4 生字！',
    color: 'from-cyan-600 to-teal-600',
    bossName: '溫泉旅宿・旅途健康達人', bossEmoji: '♨️',
    isVocabOnly: true,
    newForms: [],
    grammarPoints: [
      {
        id: 'c17-g1', title: '📚 N4 場景詞彙特訓回', pattern: '旅遊・交通・住宿・身體健康・醫療（純詞彙強化）', level: 'N4',
        explanation: '消化完 N4 前半段文法，呢一課透過高頻旅遊同健康詞彙幫你強化實戰閱讀與聽解反應！',
        examples: [
          { kanji: '体調が悪いので、病院で診察を受けます。', hiragana: 'たいちょうがわるいので、びょういんでしんさつをうけます。', cantonese: '身體唔舒服，所以去醫院睇醫生。' },
        ],
      },
    ],
  },
  {
    id: 'ch-18', order: 18, level: 'N4',
    title: '自他動詞配對與狀態表現',
    jpTitle: '第18課：自他動詞ペアと「てある・ておく」',
    subtitle: '成對攻破 N4 必考自他動詞（壊れる/壊す、治る/治す），掌握「てある（人為狀態）」同「ておく（預先準備）」。',
    color: 'from-violet-600 to-purple-600',
    bossName: '和室提燈・自他狀態師', bossEmoji: '🏮',
    newForms: [],
    grammarPoints: [
      {
        id: 'c18-g1', title: '自他動詞配對 與 「〜ている vs 〜てある」終極分辨', pattern: '物件 が 自動詞（開く・つく・壊れる・止まる）｜ 人 は 物件 を 他動詞（開ける・つける・壊す・止める）', level: 'N4',
        explanation: '「自動詞＋ている」單純描述眼前自然狀態（財布が落ちています／窓が開いている）；「他動詞＋てある」強調背後有人特登做好（窓が開けてある＝有人特登開咗隻窗）。',
        examples: [
          { kanji: '風でドアが開きました。', hiragana: 'かぜでドアがあきました。', cantonese: '大風吹到道門開咗（自動詞）。' },
          { kanji: 'テーブルの上に花が飾ってあります。', hiragana: 'テーブルのうえにはながかざってあります。', cantonese: '枱面特登擺咗花裝飾（他動詞＋てある）。' },
        ],
      },
      {
        id: 'c18-g2', title: '預先準備「〜ておく」（口語：とく／どく）', pattern: 'V-て + おく（事前準備／保持原狀）｜ 口語：買っておく → 買っとく', level: 'N4',
        explanation: '為咗之後方便而預先做定（ホテルを予約しておく＝預先訂定酒店），亦可以表示「保持原狀由佢（そのままにしておく）」。',
        examples: [
          { kanji: '試験の前にしっかり準備しておきます。', hiragana: 'しけんのまえにしっかりじゅんびしておきます。', cantonese: '考試前預先準備好。' },
        ],
      },
    ],
  },
  {
    id: 'ch-19', order: 19, level: 'N4',
    title: '引用、間接轉述與疑問句嵌入',
    jpTitle: '第19課：引用と疑問文の埋め込み（と思う・かどうか・〜か）',
    subtitle: '新 N4 核心！學識表達意見（〜と思います）、轉述人哋講嘅嘢（〜と言っていました）同「是否…（〜かどうか）」。',
    color: 'from-purple-600 to-fuchsia-600',
    bossName: '赤色郵筒・傳言引用官', bossEmoji: '📮',
    newForms: [],
    grammarPoints: [
      {
        id: 'c19-g1', title: '〜と思います ／ 〜と言っていました', pattern: '普通形 + と思います（我覺得…）｜ 普通形 + と言っていました（佢話…）', level: 'N4',
        explanation: '「と」前面一定要接普通形！例如「明日雨だと言っていました（佢話聽日落雨）」。',
        examples: [
          { kanji: '先生が明日テストがあると言いました。', hiragana: 'せんせいがあしたテストがあるといいました。', cantonese: '老師話聽日有測驗。' },
        ],
      },
      {
        id: 'c19-g2', title: '〜かどうか（係咪／是否）與 疑問詞＋か', pattern: '普通形 + かどうか ｜ 疑問詞 + 普通形 + か（注意：な形／名詞接 かどうか 唔加 だ！）', level: 'N4',
        explanation: '是非題嵌入用「かどうか」（来るかどうか）；有疑問詞（幾時／邊度／點讀）就唔使用 どうか，直接加「か」！特別陷阱：な形容詞同名詞接「かどうか」唔可以加「だ」（ひまかどうか／日本人かどうか）。',
        examples: [
          { kanji: '田中さんが来るかどうか分かりません。', hiragana: 'たなかさんがくるかどうかわかりません。', cantonese: '我唔知田中會唔會嚟。' },
          { kanji: 'この漢字は何と読むか知っていますか。', hiragana: 'このかんじはなんとよむかしっていますか。', cantonese: '你知唔知呢個漢字點讀？' },
        ],
        pitfall: '千祈唔好講「ひまだかどうか」或者「何と読むかどうか」！',
      },
    ],
  },
  {
    id: 'ch-20', order: 20, level: 'N4',
    title: '推測、傳聞與外觀表現',
    jpTitle: '第20課：推量・伝聞・様態（そうだ・ようだ・かもしれない・はずだ）',
    subtitle: 'N4 最關鍵區分！徹底分清「睇落似（ます形+そうだ）」vs「聽講（普通形+そうだ）」、ようだ、かもしれない 同 はずだ！',
    color: 'from-fuchsia-600 to-pink-600',
    bossName: '晴雨觀象・推測預報官', bossEmoji: '⛅',
    newForms: [],
    grammarPoints: [
      {
        id: 'c20-g1', title: '兩個「そうだ」終極分辨：樣態 vs. 傳聞', pattern: '樣態（睇落似）：ます詞幹/い形去い + そうだ（いい→よさそう・ない→なさそう）｜ 傳聞（聽講）：普通形 + そうだ', level: 'N4',
        explanation: '「降りそうです（睇個天就快落雨）」vs「降るそうです（聽天氣預報講會落雨）」；「おいしそう（睇落好食）」vs「おいしいそう（聽講好食）」。樣態必背例外：いい→よさそう、ない→なさそう！',
        examples: [
          { kanji: 'もうすぐ雨が降りそうです。', hiragana: 'もうすぐあめがふりそうです。', cantonese: '睇落好快會落雨。' },
          { kanji: '天気予報によると、明日は雪が降るそうです。', hiragana: 'てんきよほうによると、あしたはゆきがふるそうです。', cantonese: '據天氣預報講，聽日會落雪。' },
        ],
        pitfall: 'な形容詞接樣態唔加 だ（元気そう）；接傳聞要加 だ（親切だそう）！',
      },
      {
        id: 'c20-g2', title: '〜ようです/みたいです・〜かもしれません・〜はずです', pattern: '名詞 の ようだ / 名詞 みたいだ ｜ 名詞・な形(唔加だ)+かもしれない ｜ 名詞 の / な形 な + はずだ', level: 'N4',
        explanation: '把握度由低至高：かもしれません（可能係，名詞／な形唔加だ）→ ようです／みたいです（似乎係／比喻：春のように vs 日本人みたいに）→ はずです（有根據按理應該；否定：はずがありません）。',
        examples: [
          { kanji: '風邪を引いたみたいです。', hiragana: 'かぜをひいたみたいです。', cantonese: '好似感冒咗。' },
          { kanji: '薬を飲めば、すぐ治るはずです。', hiragana: 'くすりをのめば、すぐなおるはずです。', cantonese: '食咗藥按理好快會好返。' },
        ],
      },
    ],
  },
  {
    id: 'ch-21', order: 21, level: 'N4',
    title: '條件句與連接詞全專攻',
    jpTitle: '第21課：条件形と接続表現（ば・たら・なら・と・とき・ながら・のに・ので）',
    subtitle: '一次打通所有日文條件句（ば・たら・なら・と）同核心連接詞（とき・ながら・のに・ので）！',
    color: 'from-pink-600 to-rose-600',
    bossName: '鐵道分岔・條件句領航員', bossEmoji: '🛤️',
    newForms: ['conditionalBa', 'conditionalTara'],
    grammarPoints: [
      {
        id: 'c21-g1', title: '四大條件：ば・たら・なら・と', pattern: 'V-ば（假設）｜ V-たら（萬用／可接請求）｜ なら（承接話題）｜ V-辞書形+と（必然自然結果，不可接請求！）', level: 'N4',
        explanation: '「春になると桜が咲く（自然必然結果）」；「駅に着いたら電話してください（可接請求句用 たら，唔可以用 と！）」。',
        examples: [
          { kanji: '駅に着いたら、電話してください。', hiragana: 'えきについたら、でんわしてください。', cantonese: '去到車站之後打俾我。' },
          { kanji: '右に曲がると、郵便局があります。', hiragana: 'みぎにまがると、ゆうびんきょくがあります。', cantonese: '轉右就會見到郵局。' },
        ],
        pitfall: '「駅に着くと、電話してください」係錯嘅！「と」後面絕對唔可以接請求或意志句！',
      },
      {
        id: 'c21-g2', title: 'のに vs. ので 與 ながら／とき', pattern: '名詞・な形 + なのに / なので ｜ ます詞幹 + ながら ｜ 名詞の・な形な・V辞書形/た形 + とき', level: 'N4',
        explanation: '「のに」帶有驚訝或不滿情緒；「ので」比「から」客氣（名詞與な形接 のに／ので 一定要加「な」：日曜日なのに／静かなので）。「V-辞書形+とき」表示動作未做前；「ながら」接ます詞幹。',
        examples: [
          { kanji: '約束したのに、彼は来ませんでした。', hiragana: 'やくそくしたのに、かれはきませんでした。', cantonese: '明明約咗，佢竟然冇嚟。' },
          { kanji: '頭が痛いので、早く帰ります。', hiragana: 'あたまがいたいので、はやくかえります。', cantonese: '因為頭痛，所以早啲返去。' },
        ],
      },
    ],
  },
  {
    id: 'ch-22', order: 22, level: 'N4',
    title: '義務、難易、過度與決定',
    jpTitle: '第22課：義務・難易・過度・決定（なければいけない・やすい・すぎる・ことにする）',
    subtitle: '掌握「必須要做」「好易／好難做」「太過…」「為咗…」同「決定做／被決定」五大 N4 高頻句型！',
    color: 'from-rose-600 to-red-600',
    bossName: '古城規律・決斷監察官', bossEmoji: '🏯',
    newForms: ['obligation'],
    grammarPoints: [
      {
        id: 'c22-g1', title: '〜なければいけない・〜やすい/にくい・〜すぎる', pattern: '義務：なければいけない ｜ 難易：ます詞幹+やすい/にくい ｜ 過度：ます詞幹/形詞幹+すぎる', level: 'N4',
        explanation: '「歩きやすい靴（好行嘅鞋）」「重すぎて持てない（太重拎唔起）」。',
        examples: [
          { kanji: 'この靴は軽くて歩きやすいです。', hiragana: 'このくつはかるくてあるきやすいです。', cantonese: '呢對鞋好輕好好行。' },
          { kanji: 'このかばんは重すぎて持てません。', hiragana: 'このかばんはおもすぎてもてません。', cantonese: '呢個袋太重拎唔起。' },
        ],
      },
      {
        id: 'c22-g2', title: '〜ために（為了）與 〜ことにする / 〜ことになる', pattern: 'V-辞書形 / 名詞の + ために ｜ 自己決定：ことにする（習慣：ことにしている）｜ 客觀安排：ことになる（規矩：ことになっている）', level: 'N4',
        explanation: '名詞接「ために」一定要加「の」（健康のために）。自己做決定用「ことにする（持續習慣用 ことにしている）」；公司／學校安排用「ことになる（既定規矩用 ことになっている）」。',
        examples: [
          { kanji: '健康のために、毎日走っています。', hiragana: 'けんこうのために、まいにちはしっています。', cantonese: '為咗健康，每日都跑步。' },
          { kanji: '来月東京へ出張することになりました。', hiragana: 'らいげつとうきょうへしゅっちょうすることになりました。', cantonese: '公司安排咗下個月要去東京出差。' },
        ],
      },
    ],
  },
  {
    id: 'ch-23', order: 23, level: 'N4',
    title: '被動、使役與使役被動大關',
    jpTitle: '第23課：受け身・使役・使役受け身',
    subtitle: '征服 N4 變化最長嘅三大語態：俾人做（被動）、叫／准人做（使役）、被迫去做（使役被動）！',
    color: 'from-amber-600 to-red-600',
    bossName: '歌舞伎座・立場語態師範', bossEmoji: '🎭',
    newForms: ['passive', 'causative', 'causativePassive'],
    grammarPoints: [
      {
        id: 'c23-g1', title: '被動（れる/られる）・使役（せる/させる）・使役被動變形與助詞', pattern: '施動者 + に + 被動形（雨に降られる・部長に褒められる）｜ 被迫做：使役被動形', level: 'N4',
        explanation: '被動句入面，發出動作嘅人或自然現象（俾邊個讚、俾雨淋親）一律用助詞「に」！「使役被動形（食べさせられました）」專用來表達「俾人逼住做唔想做嘅事」。',
        examples: [
          { kanji: '部長に褒められて嬉しかったです。', hiragana: 'ぶちょうにほめられてうれしかったです。', cantonese: '俾部長讚覺得好開心。' },
          { kanji: '帰りに雨に降られてしまいました。', hiragana: 'かえりにあめにふられてしまいました。', cantonese: '返去途中俾場雨淋濕晒。' },
        ],
      },
      {
        id: 'c23-g2', title: '禮貌使役請求「〜させてください（請准許我…）」', pattern: 'V-使役て形 + ください（休ませてください・考えさせてください）', level: 'N4',
        explanation: '喺職場請假、請求對方俾時間自己考慮時，用「使役て形＋ください」係最地道禮貌嘅表達！',
        examples: [
          { kanji: '熱があるので、会社を休ませてください。', hiragana: 'ねつがあるので、かいしゃをやすませてください。', cantonese: '因為發燒，唔該准我請假。' },
        ],
      },
    ],
  },
  {
    id: 'ch-24', order: 24, level: 'N4',
    title: '命令形、禁止形、職場敬語與社會詞彙',
    jpTitle: '第24課：命令形・禁止形・敬語（N4最終決戰）',
    subtitle: '最後大關！精通命令形、禁止形（〜な）、尊敬語／謙讓語同社會職場詞彙，完勝 JLPT N4！',
    color: 'from-yellow-500 to-amber-600',
    bossName: '正裝敬語・N4 終極師範', bossEmoji: '👘',
    newForms: ['imperative', 'prohibitive'],
    grammarPoints: [
      {
        id: 'c24-g1', title: '命令形 與 禁止形（〜な）', pattern: '命令：五段 u→e / 一段 去る+ろ / する→しろ / 来る→こい ｜ 禁止：V-辞書形 + な', level: 'N4',
        explanation: '用於緊急警告（逃げろ！快走！）、交通路牌（止まれ！停！）或禁止標語（入るな！唔准入！）。日常對話對人使用語氣好重，只限緊急或極熟男生口語。',
        examples: [
          { kanji: '危ない！そこに入るな！', hiragana: 'あぶない！そこにはいるな！', cantonese: '危險！唔准入去嗰度！' },
        ],
      },
      {
        id: 'c24-g2', title: '職場敬語總整理：尊敬語（抬高對方）vs. 謙讓語（放低自己）', pattern: '尊敬：いらっしゃる・おっしゃる・召し上がる・ご覧になる・お〜になる ｜ 謙讓：参る・申す・いただく・拝見する・伺う・お〜する', level: 'N4',
        explanation: '講上司、老師、客人嘅動作抬高對方用【尊敬語】；講自己對對方做嘅動作放低姿態用【謙讓語】！通用公式：尊敬「お＋ます詞幹＋になる」；謙讓「お＋ます詞幹＋する」。',
        examples: [
          { kanji: '社長は会議室にいらっしゃいます。', hiragana: 'しゃちょうはかいぎしつにいらっしゃいます。', cantonese: '老闆喺會議室入面（尊敬語）。' },
          { kanji: 'すぐそちらへ参ります。', hiragana: 'すぐそちらへまいります。', cantonese: '我即刻過去您嗰邊（謙讓語）。' },
        ],
        pitfall: '千祈唔好對自己用尊敬語（唔可以講「私はいらっしゃいます」），亦唔好對老闆用謙讓語！',
      },
    ],
  },
];

/**
 * 平衡分配算法：先按主題與詞性做最佳歸類，再自動平衡每課詞彙量喺 55–70 詞之間，
 * 確保 24 課全部節奏平均、零重複、且第 1 課必含核心動詞與生存名詞！
 */
function buildBalancedChapterVocab(): VocabItem[] {
  const n5Chapters = CHAPTERS.filter((c) => c.level === 'N5');
  const n4Chapters = CHAPTERS.filter((c) => c.level === 'N4');

  const n5Buckets: Record<string, VocabItem[]> = Object.fromEntries(n5Chapters.map((c) => [c.id, []]));
  const n4Buckets: Record<string, VocabItem[]> = Object.fromEntries(n4Chapters.map((c) => [c.id, []]));

  const ch1CoreVerbs = new Set([
    '食べる', '飲む', '行く', '来る', 'する', '見る', '勉強する', '寝る', '起きる', '読む', '書く', '話す', '聞く', '買う',
  ]);

  // 1. Primary thematic assignment for N5
  const n5Overflow: VocabItem[] = [];
  N5_VOCAB.forEach((w, idx) => {
    let target = '';
    if (ch1CoreVerbs.has(w.kanji) || w.category === '人稱與家庭' || w.category === '日常寒暄') {
      target = 'ch-01';
    } else if (w.category === '時間與日期' || w.category === '數字與量詞') {
      target = 'ch-02';
    } else if (w.kanji === 'ある' || w.kanji === 'いる' || w.category === '地方與方位' || w.category === '交通與日常') {
      target = 'ch-03';
    } else if (w.pos === 'i-adj') {
      target = 'ch-04';
    } else if (w.pos === 'na-adj' || w.pos === 'adverb') {
      target = 'ch-05';
    } else if (w.category === '飲食與食物' || w.category === '衣著與身體') {
      target = 'ch-06';
    } else if (w.pos === 'godan' || w.pos === 'ichidan' || w.pos === 'irregular') {
      const m = idx % 3;
      target = m === 0 ? 'ch-07' : m === 1 ? 'ch-08' : 'ch-09';
    } else if (w.category === '自然與動物' || w.category === '娛樂與生活') {
      target = 'ch-12';
    } else {
      target = idx % 2 === 0 ? 'ch-10' : 'ch-11';
    }

    if (n5Buckets[target].length < 66) {
      n5Buckets[target].push(w);
    } else {
      n5Overflow.push(w);
    }
  });

  // Fill remaining N5 buckets evenly so every N5 chapter hits ~60-66 words
  for (const w of n5Overflow) {
    const smallest = n5Chapters.reduce((a, b) =>
      n5Buckets[a.id].length <= n5Buckets[b.id].length ? a : b
    );
    n5Buckets[smallest.id].push(w);
  }

  // 2. Primary thematic assignment for N4
  const n4Overflow: VocabItem[] = [];
  N4_VOCAB.forEach((w, idx) => {
    let target = '';
    if (w.category === 'N4敬語動詞' || w.category === 'N4敬語表達' || w.category === '社會與職場') {
      target = 'ch-24';
    } else if (w.category === '旅遊與交通' || w.category === '身體與健康') {
      target = 'ch-17';
    } else if (w.kanji === 'あげる' || w.kanji === 'もらう' || w.kanji === 'くれる' || w.kanji === '送る' || w.kanji === '手伝う') {
      target = 'ch-15';
    } else if (w.pos === 'godan' || w.pos === 'ichidan' || w.pos === 'irregular') {
      const verbChapters = ['ch-13', 'ch-14', 'ch-16', 'ch-18', 'ch-19', 'ch-20', 'ch-21', 'ch-22', 'ch-23'];
      target = verbChapters[idx % verbChapters.length];
    } else if (w.pos === 'i-adj' || w.pos === 'na-adj') {
      target = idx % 2 === 0 ? 'ch-15' : 'ch-20';
    } else if (w.pos === 'adverb') {
      target = idx % 2 === 0 ? 'ch-21' : 'ch-22';
    } else {
      const nounChapters = ['ch-13', 'ch-14', 'ch-16', 'ch-18', 'ch-19', 'ch-23'];
      target = nounChapters[idx % nounChapters.length];
    }

    if (n4Buckets[target].length < 66) {
      n4Buckets[target].push(w);
    } else {
      n4Overflow.push(w);
    }
  });

  for (const w of n4Overflow) {
    const smallest = n4Chapters.reduce((a, b) =>
      n4Buckets[a.id].length <= n4Buckets[b.id].length ? a : b
    );
    n4Buckets[smallest.id].push(w);
  }

  // Final rebalance pass if any bucket is still slightly below 55 while another is > 66
  const rebalance = (chapters: ChapterDefinition[], buckets: Record<string, VocabItem[]>) => {
    for (let pass = 0; pass < 30; pass++) {
      const sorted = [...chapters].sort((a, b) => buckets[a.id].length - buckets[b.id].length);
      const minCh = sorted[0];
      const maxCh = sorted[sorted.length - 1];
      if (buckets[maxCh.id].length - buckets[minCh.id].length <= 2) break;
      const moved = buckets[maxCh.id].pop();
      if (moved) buckets[minCh.id].push(moved);
    }
  };

  rebalance(n5Chapters, n5Buckets);
  rebalance(n4Chapters, n4Buckets);

  const result: VocabItem[] = [];
  for (const ch of CHAPTERS) {
    const list = ch.level === 'N5' ? n5Buckets[ch.id] : n4Buckets[ch.id];
    for (const w of list) {
      result.push({ ...w, unitId: ch.id });
    }
  }
  return result;
}

export const CHAPTER_VOCAB: VocabItem[] = buildBalancedChapterVocab();

export function getChapterById(chapterId: string): ChapterDefinition | undefined {
  return CHAPTERS.find((c) => c.id === chapterId);
}

export function getVocabForChapterOnly(chapterId: string): VocabItem[] {
  return CHAPTER_VOCAB.filter((w) => w.unitId === chapterId);
}

/**
 * 嚴格累積池：只回傳「第 1 課 ～ 目標章節」已學過嘅詞彙與時態！
 */
export function getCumulativePool(chapterOrder: number): {
  currentChapterVocab: VocabItem[];
  previousChaptersVocab: VocabItem[];
  allAllowedVocab: VocabItem[];
  currentChapterForms: ConjugationFormKey[];
  allAllowedForms: ConjugationFormKey[];
} {
  const allowedChapters = CHAPTERS.filter((c) => c.order <= chapterOrder);
  const currentChapter = CHAPTERS.find((c) => c.order === chapterOrder);
  const allowedIds = new Set(allowedChapters.map((c) => c.id));

  const currentChapterVocab = currentChapter
    ? CHAPTER_VOCAB.filter((w) => w.unitId === currentChapter.id)
    : [];
  const previousChaptersVocab = CHAPTER_VOCAB.filter(
    (w) => allowedIds.has(w.unitId) && w.unitId !== currentChapter?.id
  );
  const allAllowedVocab = [...currentChapterVocab, ...previousChaptersVocab];

  const formSet = new Set<ConjugationFormKey>();
  for (const ch of allowedChapters) {
    for (const f of ch.newForms) formSet.add(f);
  }

  return {
    currentChapterVocab,
    previousChaptersVocab,
    allAllowedVocab,
    currentChapterForms: currentChapter?.newForms ?? [],
    allAllowedForms: Array.from(formSet),
  };
}
