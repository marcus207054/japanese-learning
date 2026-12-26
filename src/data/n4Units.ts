import { LearningUnit, VocabItem } from '../types';
import { hydrateLexicon } from './lexiconHelper';
import { N4_LEXICON_TUPLES } from './n4FullLexicon';
import { N4_EXPANSION_TUPLES } from './n4ExpansionLexicon';

const N4_CORE_VOCAB: VocabItem[] = [
  // UNIT 5: 可能形與 N4 高頻動詞
  {
    id: 'v-kangaeru', unitId: 'n4-u5', level: 'N4', kanji: '考える', hiragana: 'かんがえる', meaning: '諗；思考；考慮', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: '将来のことを考えています。', hiragana: 'しょうらいのことをかんがえています。', cantonese: '我諗緊將來嘅事。' },
  },
  {
    id: 'v-shiraberu', unitId: 'n4-u5', level: 'N4', kanji: '調べる', hiragana: 'しらべる', meaning: '查；調查；查資料', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: 'インターネットで言葉を調べました。', hiragana: 'インターネットでことばをしらべました。', cantonese: '我上網查咗呢個詞語。' },
  },
  {
    id: 'v-tetsudau', unitId: 'n4-u5', level: 'N4', kanji: '手伝う', hiragana: 'てつだう', meaning: '幫手；協助', pos: 'godan', category: 'N4動詞',
    example: { kanji: '引っ越しを手伝ってくれますか。', hiragana: 'ひっこしをてつだってくれますか。', cantonese: '可唔可以幫手搬屋？' },
  },
  {
    id: 'v-hakobu', unitId: 'n4-u5', level: 'N4', kanji: '運ぶ', hiragana: 'はこぶ', meaning: '搬運；運送', pos: 'godan', category: 'N4動詞',
    example: { kanji: 'この重い箱を運べますか。', hiragana: 'このおもいはこをはこべますか。', cantonese: '你搬唔搬得郁呢個咁重嘅箱？' },
  },
  {
    id: 'v-kimeru', unitId: 'n4-u5', level: 'N4', kanji: '決める', hiragana: 'きめる', meaning: '決定（他動詞）', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: '旅行の日程を決めました。', hiragana: 'りょこうのにっていをきめました。', cantonese: '我決定咗旅行行程。' },
  },
  {
    id: 'v-tsuzukeru', unitId: 'n4-u5', level: 'N4', kanji: '続ける', hiragana: 'つづける', meaning: '繼續（他動詞）', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: '毎日日本語の練習を続けます。', hiragana: 'まいにちにほんごのれんしゅうをつづけます。', cantonese: '我會繼續每日練習日文。' },
  },
  {
    id: 'v-yameru', unitId: 'n4-u5', level: 'N4', kanji: 'やめる', hiragana: 'やめる', meaning: '辭職；戒掉；停止', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: '来月会社をやめる予定です。', hiragana: 'らいげつかいしゃをやめるよていです。', cantonese: '我打算下個月辭職。' },
  },
  {
    id: 'v-naosu', unitId: 'n4-u5', level: 'N4', kanji: '直す', hiragana: 'なおす', meaning: '修理；改正', pos: 'godan', category: 'N4動詞',
    example: { kanji: '壊れた自転車を直しました。', hiragana: 'こわれたじてんしゃをなおしました。', cantonese: '我整返好架爛咗嘅單車。' },
  },
  {
    id: 'v-mitsukeru', unitId: 'n4-u5', level: 'N4', kanji: '見つける', hiragana: 'みつける', meaning: '搵到；發現（他動詞）', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: 'いいアパートを見つけることができました。', hiragana: 'いいアパートをみつけることができました。', cantonese: '我搵到一間幾好嘅單位。' },
  },
  {
    id: 'v-keiken', unitId: 'n4-u5', level: 'N4', kanji: '経験', hiragana: 'けいけん', meaning: '經驗', pos: 'noun', category: 'N4名詞',
    example: { kanji: '海外で働いた経験があります。', hiragana: 'かいがいではたらいたけいけんがあります。', cantonese: '我有喺外國做過嘢嘅經驗。' },
  },
  {
    id: 'v-shumi', unitId: 'n4-u5', level: 'N4', kanji: '趣味', hiragana: 'しゅみ', meaning: '興趣；嗜好', pos: 'noun', category: 'N4名詞',
    example: { kanji: '私の趣味は写真を撮ることです。', hiragana: 'わたしのしゅみはしゃしんをとることです。', cantonese: '我嘅興趣係影相。' },
  },
  {
    id: 'v-kantan', unitId: 'n4-u5', level: 'N4', kanji: '簡単', hiragana: 'かんたん', meaning: '簡單；容易', pos: 'na-adj', category: 'N4形容詞',
    example: { kanji: 'この料理は簡単に作れます。', hiragana: 'このりょうりはかんたんにつくれます。', cantonese: '呢味餸好簡單就煮到。' },
  },
  {
    id: 'v-fukuzatsu', unitId: 'n4-u5', level: 'N4', kanji: '複雑', hiragana: 'ふくざつ', meaning: '複雜', pos: 'na-adj', category: 'N4形容詞',
    example: { kanji: '新宿駅はとても複雑です。', hiragana: 'しんじゅくえきはとてもふくざつです。', cantonese: '新宿站勁複雜。' },
  },

  // UNIT 6: 意向形、授受動詞與計劃
  {
    id: 'v-ageru', unitId: 'n4-u6', level: 'N4', kanji: 'あげる', hiragana: 'あげる', meaning: '送俾（人哋）', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: '友達に誕生日プレゼントをあげた。', hiragana: 'ともだちにたんじょうびプレゼントをあげた。', cantonese: '我送咗份生日禮物俾朋友。' },
  },
  {
    id: 'v-morau', unitId: 'n4-u6', level: 'N4', kanji: 'もらう', hiragana: 'もらう', meaning: '收到；請人幫手', pos: 'godan', category: 'N4動詞',
    example: { kanji: '先生に日本語を教えてもらいました。', hiragana: 'せんせいににほんごをおしえてもらいました。', cantonese: '我請老師教我日文。' },
  },
  {
    id: 'v-kureru', unitId: 'n4-u6', level: 'N4', kanji: 'くれる', hiragana: 'くれる', meaning: '（人哋）送俾我', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: '母がセーターを送ってくれました。', hiragana: 'ははがセーターをおくってくれました。', cantonese: '阿媽寄咗件冷衫俾我。' },
  },
  {
    id: 'v-okuru', unitId: 'n4-u6', level: 'N4', kanji: '送る', hiragana: 'おくる', meaning: '寄；送（人）', pos: 'godan', category: 'N4動詞',
    example: { kanji: 'あとでメールを送ろうと思います。', hiragana: 'あとでメールをおくろうとおもいます。', cantonese: '我諗住陣間 send email。' },
  },
  {
    id: 'v-shoukai', unitId: 'n4-u6', level: 'N4', kanji: '紹介する', hiragana: 'しょうかいする', meaning: '介紹', pos: 'irregular', category: 'N4動詞',
    example: { kanji: '新しい同僚を紹介しましょう。', hiragana: 'あたらしいどうりょうをしょうかいしましょう。', cantonese: '等我介紹下新同事啦。' },
  },
  {
    id: 'v-yoyaku', unitId: 'n4-u6', level: 'N4', kanji: '予約する', hiragana: 'よやくする', meaning: '預約；訂枱／訂房', pos: 'irregular', category: 'N4動詞',
    example: { kanji: '早めにホテルを予約しよう。', hiragana: 'はやめにホテルをよやくしよう。', cantonese: '早啲訂定酒店啦！' },
  },
  {
    id: 'v-junbi', unitId: 'n4-u6', level: 'N4', kanji: '準備する', hiragana: 'じゅんびする', meaning: '準備', pos: 'irregular', category: 'N4動詞',
    example: { kanji: '試験のために準備しています。', hiragana: 'しけんのためにじゅんびしています。', cantonese: '我為考試準備緊。' },
  },
  {
    id: 'v-yakusoku', unitId: 'n4-u6', level: 'N4', kanji: '約束', hiragana: 'やくそく', meaning: '約定；約會', pos: 'noun', category: 'N4名詞',
    example: { kanji: '友達と映画を見る約束がある。', hiragana: 'ともだちとえいがをみるやくそくがある。', cantonese: '我約咗朋友睇戲。' },
  },
  {
    id: 'v-yotei', unitId: 'n4-u6', level: 'N4', kanji: '予定', hiragana: 'よてい', meaning: '預定；行程；計劃', pos: 'noun', category: 'N4名詞',
    example: { kanji: '週末の予定を決めよう。', hiragana: 'しゅうまつのよていをきめよう。', cantonese: '一齊決定週末行程啦。' },
  },
  {
    id: 'v-omou', unitId: 'n4-u6', level: 'N4', kanji: '思う', hiragana: 'おもう', meaning: '覺得；認為', pos: 'godan', category: 'N4動詞',
    example: { kanji: '来年は日本へ留学しようと思っています。', hiragana: 'らいねんはにほんへりゅうがくしようとおもっています。', cantonese: '我打算出年去日本留學。' },
  },
  {
    id: 'v-iu', unitId: 'n4-u6', level: 'N4', kanji: '言う', hiragana: 'いう', meaning: '講；說', pos: 'godan', category: 'N4動詞',
    example: { kanji: '先生が明日テストがあると言いました。', hiragana: 'せんせいがあしたテストがあるといいました。', cantonese: '老師話聽日有測驗。' },
  },
  {
    id: 'v-tameru', unitId: 'n4-u6', level: 'N4', kanji: '貯める', hiragana: 'ためる', meaning: '儲（錢／積分）', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: '旅行のためにお金を貯めよう。', hiragana: 'りょこうのためにおかねをためよう。', cantonese: '為咗去旅行儲錢啦！' },
  },
  {
    id: 'v-naru', unitId: 'n4-u6', level: 'N4', kanji: 'なる', hiragana: 'なる', meaning: '變成；成為', pos: 'godan', category: 'N4動詞',
    example: { kanji: '日本語が上手になりたいです。', hiragana: 'にほんごがじょうずになりたいです。', cantonese: '我想日文變到好叻。' },
  },
  {
    id: 'v-tokubetsu', unitId: 'n4-u6', level: 'N4', kanji: '特別', hiragana: 'とくべつ', meaning: '特別', pos: 'na-adj', category: 'N4形容詞',
    example: { kanji: '今日は特別な日です。', hiragana: 'きょうはとくべつなひです。', cantonese: '今日係一個特別嘅日子。' },
  },
  {
    id: 'v-taisetsu', unitId: 'n4-u6', level: 'N4', kanji: '大切', hiragana: 'たいせつ', meaning: '重要；寶貴', pos: 'na-adj', category: 'N4形容詞',
    example: { kanji: '健康が一番大切です。', hiragana: 'けんこうがいちばんたいせつです。', cantonese: '健康係最重要嘅。' },
  },
  {
    id: 'v-subarashii', unitId: 'n4-u6', level: 'N4', kanji: '素晴らしい', hiragana: 'すばらしい', meaning: '出色；好正', pos: 'i-adj', category: 'N4形容詞',
    example: { kanji: '素晴らしい景色を見ました。', hiragana: 'すばらしいけしきをみました。', cantonese: '我睇到好正嘅風景。' },
  },

  // UNIT 7: 條件形（ば・たら・なら）與建議
  {
    id: 'v-furu', unitId: 'n4-u7', level: 'N4', kanji: '降る', hiragana: 'ふる', meaning: '落（雨／雪）', pos: 'godan', category: 'N4動詞',
    example: { kanji: '雨が降ったら、家にいましょう。', hiragana: 'あめがふったら、いえにいましょう。', cantonese: '如果落雨，不如留喺屋企啦。' },
  },
  {
    id: 'v-hareru', unitId: 'n4-u7', level: 'N4', kanji: '晴れる', hiragana: 'はれる', meaning: '放晴；天晴', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: '明日晴れれば、ピクニックに行きます。', hiragana: 'あしたはれれば、ピクニックにいきます。', cantonese: '如果聽日好天，我哋就去野餐。' },
  },
  {
    id: 'v-okureru', unitId: 'n4-u7', level: 'N4', kanji: '遅れる', hiragana: 'おくれる', meaning: '遲到；延誤', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: '急がないと、電車に遅れますよ。', hiragana: 'いそがないと、でんしゃにおくれますよ。', cantonese: '唔快啲嘅話，會miss咗班電車㗎。' },
  },
  {
    id: 'v-hashiru', unitId: 'n4-u7', level: 'N4', kanji: '走る', hiragana: 'はしる', meaning: '跑步（五段動詞！）', pos: 'godan', category: 'N4動詞',
    example: { kanji: '毎朝公園を走ります。', hiragana: 'まいあさこうえんをはしります。', cantonese: '我每朝都會喺公園跑步。' },
  },
  {
    id: 'v-kawaru', unitId: 'n4-u7', level: 'N4', kanji: '変わる', hiragana: 'かわる', meaning: '改變（自動詞）', pos: 'godan', category: 'N4動詞',
    example: { kanji: '季節が変わったら、服も変わります。', hiragana: 'きせつがかわったら、ふくもかわります。', cantonese: '一轉季，著嘅衫都會跟住換。' },
  },
  {
    id: 'v-kaeru-change', unitId: 'n4-u7', level: 'N4', kanji: '変える', hiragana: 'かえる', meaning: '更改（他動詞，一段）', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: '計画を変えたほうがいいです。', hiragana: 'けいかくをかえたほうがいいです。', cantonese: '最好改下個計劃。' },
  },
  {
    id: 'v-tsuku', unitId: 'n4-u7', level: 'N4', kanji: '着く', hiragana: 'つく', meaning: '到達', pos: 'godan', category: 'N4動詞',
    example: { kanji: '駅に着いたら、電話してください。', hiragana: 'えきについたら、でんわしてください。', cantonese: '去到車站之後打電話俾我。' },
  },
  {
    id: 'v-owaru', unitId: 'n4-u7', level: 'N4', kanji: '終わる', hiragana: 'おわる', meaning: '結束；完', pos: 'godan', category: 'N4動詞',
    example: { kanji: '仕事が終わったら、飲みに行きませんか。', hiragana: 'しごとがおわったら、のみにいきませんか。', cantonese: '放咗工之後去唔去飲返杯？' },
  },
  {
    id: 'v-hajimaru', unitId: 'n4-u7', level: 'N4', kanji: '始まる', hiragana: 'はじまる', meaning: '開始（自動詞）', pos: 'godan', category: 'N4動詞',
    example: { kanji: '映画は七時に始まります。', hiragana: 'えいがはしちじにはじまります。', cantonese: '套戲七點鐘開場。' },
  },
  {
    id: 'v-komaru', unitId: 'n4-u7', level: 'N4', kanji: '困る', hiragana: 'こまる', meaning: '煩惱；唔知點算好', pos: 'godan', category: 'N4動詞',
    example: { kanji: '道に迷って困りました。', hiragana: 'みちにまよってこまりました。', cantonese: '盪失路搞到唔知點算好。' },
  },
  {
    id: 'v-kowareru', unitId: 'n4-u7', level: 'N4', kanji: '壊れる', hiragana: 'こわれる', meaning: '爛咗；壞咗（自動詞）', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: 'パソコンが壊れたら、大変です。', hiragana: 'パソコンがこわれたら、たいへんです。', cantonese: '如果部電腦壞咗就大鑊喇。' },
  },
  {
    id: 'v-hitsuyou', unitId: 'n4-u7', level: 'N4', kanji: '必要', hiragana: 'ひつよう', meaning: '必要；需要', pos: 'na-adj', category: 'N4形容詞',
    example: { kanji: 'パスポートが必要なら、持って来てください。', hiragana: 'パスポートがひつようなら、もってきてください。', cantonese: '如果需要護照，唔該帶埋嚟。' },
  },
  {
    id: 'v-daijoubu', unitId: 'n4-u7', level: 'N4', kanji: '大丈夫', hiragana: 'だいじょうぶ', meaning: '冇問題；唔緊要', pos: 'na-adj', category: 'N4形容詞',
    example: { kanji: '少し休めば、大丈夫ですよ。', hiragana: 'すこしやすめば、だいじょうぶですよ。', cantonese: '唞多陣就冇事㗎喇。' },
  },
  {
    id: 'v-abunai', unitId: 'n4-u7', level: 'N4', kanji: '危ない', hiragana: 'あぶない', meaning: '危險', pos: 'i-adj', category: 'N4形容詞',
    example: { kanji: '夜の一人歩きは危ないです。', hiragana: 'よるのひとりあるきはあぶないです。', cantonese: '夜晚一個人行街好危險。' },
  },
  {
    id: 'v-yasashii', unitId: 'n4-u7', level: 'N4', kanji: '優しい', hiragana: 'やさしい', meaning: '溫柔；善良', pos: 'i-adj', category: 'N4形容詞',
    example: { kanji: 'あの人はいつも優しいです。', hiragana: 'あのひとはいつもやさしいです。', cantonese: '嗰個人成日都好溫柔。' },
  },

  // UNIT 8: 被動、使役、命令與敬語基礎
  {
    id: 'v-homeru', unitId: 'n4-u8', level: 'N4', kanji: '褒める', hiragana: 'ほめる', meaning: '讚；表揚', pos: 'ichidan', category: 'N4動詞',
    example: { kanji: '部長に褒められて嬉しかったです。', hiragana: 'ぶちょうにほめられてうれしかったです。', cantonese: '俾部長讚覺得好開心。' },
  },
  {
    id: 'v-shikaru', unitId: 'n4-u8', level: 'N4', kanji: '叱る', hiragana: 'しかる', meaning: '鬧；責備', pos: 'godan', category: 'N4動詞',
    example: { kanji: '遅刻して先生に叱られました。', hiragana: 'ちこくしてせんせいにしかられました。', cantonese: '因為遲到俾老師鬧。' },
  },
  {
    id: 'v-sasou', unitId: 'n4-u8', level: 'N4', kanji: '誘う', hiragana: 'さそう', meaning: '約；邀請', pos: 'godan', category: 'N4動詞',
    example: { kanji: '友達にパーティーに誘われました。', hiragana: 'ともだちにパーティーにさそわれました。', cantonese: '我俾朋友約去派對。' },
  },
  {
    id: 'v-warau', unitId: 'n4-u8', level: 'N4', kanji: '笑う', hiragana: 'わらう', meaning: '笑', pos: 'godan', category: 'N4動詞',
    example: { kanji: '冗談を言って皆を笑わせました。', hiragana: 'じょうだんをいってみんなをわらわせました。', cantonese: '我講笑話氹到大家笑晒。' },
  },
  {
    id: 'v-naku', unitId: 'n4-u8', level: 'N4', kanji: '泣く', hiragana: 'なく', meaning: '喊；流眼淚', pos: 'godan', category: 'N4動詞',
    example: { kanji: '弟を泣かせてしまった。', hiragana: 'おとうとをなかせてしまった。', cantonese: '唔小心整喊咗細佬。' },
  },
  {
    id: 'v-hataraku', unitId: 'n4-u8', level: 'N4', kanji: '働く', hiragana: 'はたらく', meaning: '返工；工作', pos: 'godan', category: 'N4動詞',
    example: { kanji: '日本の会社で働いています。', hiragana: 'にほんのかいしゃではたらいています。', cantonese: '我喺日本公司返工。' },
  },
  {
    id: 'v-yasumu', unitId: 'n4-u8', level: 'N4', kanji: '休む', hiragana: 'やすむ', meaning: '休息；請假', pos: 'godan', category: 'N4動詞',
    example: { kanji: '熱があるので、会社を休ませてください。', hiragana: 'ねつがあるので、かいしゃをやすませてください。', cantonese: '因為發燒，唔該准我請假一日。' },
  },
  {
    id: 'v-setsumei', unitId: 'n4-u8', level: 'N4', kanji: '説明する', hiragana: 'せつめいする', meaning: '解釋；說明', pos: 'irregular', category: 'N4動詞',
    example: { kanji: 'もう一度説明していただけますか。', hiragana: 'もういちどせつめいしていただけますか。', cantonese: '請問可唔可以再解釋多一次？' },
  },
  {
    id: 'v-annai', unitId: 'n4-u8', level: 'N4', kanji: '案内する', hiragana: 'あんないする', meaning: '帶路；導覽', pos: 'irregular', category: 'N4動詞',
    example: { kanji: '京都を案内してあげます。', hiragana: 'きょうとをあんないしてあげます。', cantonese: '我帶你遊京都啦。' },
  },
  {
    id: 'v-irassharu', unitId: 'n4-u8', level: 'N4', kanji: 'いらっしゃる', hiragana: 'いらっしゃる', meaning: '喺度／去／嚟（尊敬語）', pos: 'godan', category: 'N4敬語動詞',
    example: { kanji: '社長は会議室にいらっしゃいます。', hiragana: 'しゃちょうはかいぎしつにいらっしゃいます。', cantonese: '老闆喺會議室入面。' },
  },
  {
    id: 'v-itadaku', unitId: 'n4-u8', level: 'N4', kanji: 'いただく', hiragana: 'いただく', meaning: '收到／食／飲（謙讓語）', pos: 'godan', category: 'N4敬語動詞',
    example: { kanji: '先生から本をいただきました。', hiragana: 'せんせいからほんをいただきました。', cantonese: '我承蒙老師送咗本書俾我。' },
  },
  {
    id: 'v-mairu', unitId: 'n4-u8', level: 'N4', kanji: '参る', hiragana: 'まいる', meaning: '去／嚟（謙讓語）', pos: 'godan', category: 'N4敬語動詞',
    example: { kanji: 'すぐそちらへ参ります。', hiragana: 'すぐそちらへまいります。', cantonese: '我即刻過去你嗰邊。' },
  },
  {
    id: 'v-ureshii', unitId: 'n4-u8', level: 'N4', kanji: '嬉しい', hiragana: 'うれしい', meaning: '開心；高興', pos: 'i-adj', category: 'N4形容詞',
    example: { kanji: '合格できて本当に嬉しいです。', hiragana: 'ごうかくできてほんとうにうれしいです。', cantonese: '考到合格真係好開心。' },
  },
];

export const N4_VOCAB: VocabItem[] = hydrateLexicon(
  'N4',
  [...N4_LEXICON_TUPLES, ...N4_EXPANSION_TUPLES],
  N4_CORE_VOCAB
);

export const N4_UNITS: LearningUnit[] = [
  {
    id: 'n4-u5',
    order: 5,
    level: 'N4',
    title: '可能形與表達能力',
    jpTitle: '可能形（「〜できる／〜られる」）',
    subtitle: '正式踏入 JLPT N4！學識講「識得做／做到／做唔到」同埋能力變化「〜ようになる」。',
    icon: 'Rocket',
    color: 'from-violet-500 to-purple-600',
    targetForms: ['potential', 'potentialNai', 'te', 'nai'],
    grammarPoints: [
      {
        id: 'g-potential',
        title: '可能形（可能形／可能否定）',
        pattern: '五段：u → e + る ｜ 一段：去 る + られる ｜ する → できる ｜ 来る → こられる',
        level: 'N4',
        explanation: '表達「識得／做到」某樣嘢。記住用可能形嗰陣，原本嘅助詞「を」多數會轉做「が」（日本語が話せます）。',
        examples: [
          { kanji: '日本語が少し話せます。', hiragana: 'にほんごがすこしはなせます。', cantonese: '我識講少少日文。' },
          { kanji: '辛い料理が食べられません。', hiragana: 'からいりょうりがたべられません。', cantonese: '我食唔到辣嘢。' },
        ],
        pitfall: '動詞變成可能形之後，全部都會當做「一段動詞」咁活用（話せる → 話せます / 話せない）。',
      },
      {
        id: 'g-youni',
        title: '〜ようになる（變得做到…）',
        pattern: '可能形動詞 + ようになる',
        level: 'N4',
        explanation: '形容能力上嘅變化——以前做唔到，而家做到！',
        examples: [
          { kanji: '漢字が読めるようになりました。', hiragana: 'かんじがよめるようになりました。', cantonese: '我而家識睇漢字喇。' },
        ],
      },
    ],
    bossQuestions: [
      {
        id: 'b-u5-1', type: 'conjugation',
        prompt: '「運ぶ（はこぶ＝搬運）」嘅可能形（「搬得郁」）係咩？',
        choices: ['はこばれる', 'はこべる', 'はこびる', 'はこぼう'], answerIndex: 1,
        explanation: '五段 運ぶ 將 ぶ 轉去 え段 べ + る = はこべる。',
      },
      {
        id: 'b-u5-2', type: 'conjugation',
        prompt: '「練習する（れんしゅうする）」嘅可能形係咩？',
        choices: ['れんしゅうすれる', 'れんしゅうできる', 'れんしゅうされる', 'れんしゅうしられる'], answerIndex: 1,
        explanation: 'する 嘅不規則可能形永遠係 できる → れんしゅうできる。',
      },
      {
        id: 'b-u5-3', type: 'particle',
        prompt: '揀最自然嘅助詞：かんじ ___ よめます。',
        choices: ['が', 'で', 'へ', 'と'], answerIndex: 0,
        explanation: '可能形動詞嘅對象通常配助詞 が（かんじがよめます）。',
      },
      {
        id: 'b-u5-4', type: 'conjugation',
        prompt: '「決める（きめる）」嘅標準 JLPT 可能形係咩？',
        choices: ['きめれる', 'きめられる', 'きめるる', 'きめよう'], answerIndex: 1,
        explanation: '一段動詞去 る 加 られる → きめられる。',
      },
    ],
  },
  {
    id: 'n4-u6',
    order: 6,
    level: 'N4',
    title: '意向形、計劃與授受表現',
    jpTitle: '意向形と授受表現（あげる・もらう・くれる）',
    subtitle: '約人（「一齊…啦！」）、表達打算（〜ようと思う），同埋搞清楚「邊個幫邊個」嘅授受動詞！',
    icon: 'Gift',
    color: 'from-pink-500 to-rose-500',
    targetForms: ['volitional', 'mashou', 'te', 'ta'],
    grammarPoints: [
      {
        id: 'g-volitional',
        title: '意向形（意向形）+ と思う',
        pattern: '五段：u → o + う ｜ 一段：去 る + よう ｜ する → しよう ｜ 来る → こよう',
        level: 'N4',
        explanation: '單獨用係朋友間邀請「不如…啦！」；配埋「と思っている」就係「我打算／諗住…」。',
        examples: [
          { kanji: '週末の予定を決めよう！', hiragana: 'しゅうまつのよていをきめよう！', cantonese: '一齊決定週末行程啦！' },
          { kanji: 'あとでメールを送ろうと思います。', hiragana: 'あとでメールをおくろうとおもいます。', cantonese: '我諗住陣間 send email。' },
        ],
      },
      {
        id: 'g-giving-receiving',
        title: '幫手與恩惠：てあげる・てもらう・てくれる',
        pattern: 'V-て + あげる（我幫你）｜ もらう（我請人幫）｜ くれる（人哋好心幫我）',
        level: 'N4',
        explanation: '日文非常重視人情方向！人哋主動幫自己或者屋企人做嘢一定要用「てくれる」（母が送ってくれた）；自己請人幫手就用「てもらう」。',
        examples: [
          { kanji: '友達が手伝ってくれました。', hiragana: 'ともだちがてつだってくれました。', cantonese: '朋友好心幫咗我手。' },
          { kanji: '先生に直してもらいました。', hiragana: 'せんせいになおしてもらいました。', cantonese: '我請老師幫我改好咗。' },
        ],
      },
    ],
    bossQuestions: [
      {
        id: 'b-u6-1', type: 'conjugation',
        prompt: '「送る（おくる）」嘅意向形（「不如寄啦」）係咩？',
        choices: ['おくよう', 'おくろう', 'おくれる', 'おくらう'], answerIndex: 1,
        explanation: '五段 送る 將 る 轉去 お段 ろ + う = おくろう。',
      },
      {
        id: 'b-u6-2', type: 'grammar',
        prompt: '「朋友送咗份禮物俾我」：ともだち が プレゼント を ___。',
        choices: ['あげました', 'くれました', 'もらいました', 'いいました'], answerIndex: 1,
        explanation: '當主語（が）係對方送俾「我」時，一定要用 くれる（くれました）。',
      },
      {
        id: 'b-u6-3', type: 'conjugation',
        prompt: '「予約する（よやくする）」嘅意向形係咩？',
        choices: ['よやくすよう', 'よやくしよう', 'よやくそう', 'よやくこよう'], answerIndex: 1,
        explanation: 'する 嘅不規則意向形係 しよう → よやくしよう。',
      },
      {
        id: 'b-u6-4', type: 'conjugation',
        prompt: '「貯める（ためる）」嘅意向形係咩？',
        choices: ['ためろう', 'ためよう', 'ためおう', 'ためられる'], answerIndex: 1,
        explanation: '一段動詞去 る 加 よう → ためよう。',
      },
    ],
  },
  {
    id: 'n4-u7',
    order: 7,
    level: 'N4',
    title: '條件形（ば・たら・なら）與建議義務',
    jpTitle: '条件形（ば・たら・なら）・なければいけない',
    subtitle: '徹底掌握所有日文「如果／一旦」條件句，加埋建議（〜たほうがいい）同義務（必須要做）！',
    icon: 'GitBranch',
    color: 'from-cyan-500 to-blue-600',
    targetForms: ['conditionalBa', 'conditionalTara', 'obligation', 'ta'],
    grammarPoints: [
      {
        id: 'g-ba-vs-tara',
        title: 'ば形 vs. たら形 條件句',
        pattern: 'V-ば（假設條件）｜ V-たら（如果／做完之後 — 可以配請求句！）',
        level: 'N4',
        explanation: '「たら」（た形 + ら）最萬用，既可以講「如果」，又可以講「完成之後（駅に着いたら電話してください）」，後面可以接命令或請求。「ば」就側重邏輯推論（「只要跑就趕得切」）。',
        examples: [
          { kanji: '駅に着いたら、電話してください。', hiragana: 'えきについたら、でんわしてください。', cantonese: '去到車站之後打電話俾我。' },
          { kanji: '走れば、間に合います。', hiragana: 'はしれば、まにあいます。', cantonese: '只要跑就趕得切。' },
        ],
        pitfall: '走る（はしる）係五段動詞！ば形係 はしれば，たら形係 はしったら。',
      },
      {
        id: 'g-houga-ii',
        title: '俾建議（〜たほうがいい）同 義務（〜なければいけない）',
        pattern: 'V-た + ほうがいい（最好做）｜ V-なければいけない（一定要做）',
        level: 'N4',
        explanation: '叫人最好做某事用 た形 + ほうがいい；表達「一定要做」就用 ない形去 い + ければいけない。',
        examples: [
          { kanji: '早く寝たほうがいいですよ。', hiragana: 'はやくねたほうがいいですよ。', cantonese: '最好早啲瞓覺喎。' },
          { kanji: '明日までにレポートを出さなければいけません。', hiragana: 'あしたまでにレポートをださなければいけません。', cantonese: '聽日之前一定要交報告。' },
        ],
      },
    ],
    bossQuestions: [
      {
        id: 'b-u7-1', type: 'conjugation',
        prompt: '「着く（つく＝到達）」嘅 たら形係咩？',
        choices: ['つきたら', 'ついたら', 'つったら', 'つけば'], answerIndex: 1,
        explanation: '着く 嘅 た形係 ついた，加 ら → ついたら。',
      },
      {
        id: 'b-u7-2', type: 'conjugation',
        prompt: '「休む（やすむ）」嘅 ば形係咩？',
        choices: ['やすまば', 'やすめば', 'やすみば', 'やすんだら'], answerIndex: 1,
        explanation: '五段 休む 將 む 轉 え段 め + ば = やすめば。',
      },
      {
        id: 'b-u7-3', type: 'conjugation',
        prompt: '「危ない（あぶない）」嘅 ば形係咩？',
        choices: ['あぶないば', 'あぶなければ', 'あぶなかったば', 'あぶなくば'], answerIndex: 1,
        explanation: 'い形容詞去 い 加 ければ → あぶなければ。',
      },
      {
        id: 'b-u7-4', type: 'grammar',
        prompt: '完成建議句：けいかく を ___ ほうがいいです。',
        choices: ['かえる', 'かえた', 'かえて', 'かえよう'], answerIndex: 1,
        explanation: '肯定建議句用 た形 + ほうがいい → かえたほうがいい。',
      },
    ],
  },
  {
    id: 'n4-u8',
    order: 8,
    level: 'N4',
    title: '被動、使役、命令與敬語基礎',
    jpTitle: '受け身・使役・命令・敬語入門',
    subtitle: '挑戰 JLPT N4 終極 Boss：被動語態、使役（叫／俾人做）、使役被動、命令／禁止同職場敬語！',
    icon: 'Crown',
    color: 'from-amber-500 to-red-600',
    targetForms: ['passive', 'causative', 'causativePassive', 'imperative', 'prohibitive'],
    grammarPoints: [
      {
        id: 'g-passive-causative',
        title: '被動（受け身）、使役（使役）與 使役被動',
        pattern: '被動：あ段 + れる/られる ｜ 使役：あ段 + せる/させる ｜ 使役被動：被迫去做',
        level: 'N4',
        explanation: '被動句入面，做動作嗰個人用助詞「に」（部長に褒められた＝俾部長讚）。使役形配 てください 可以禮貌請示准許：休ませてください（唔該准我請假）。',
        examples: [
          { kanji: '友達にパーティーに誘われました。', hiragana: 'ともだちにパーティーにさそわれました。', cantonese: '我俾朋友約去派對。' },
          { kanji: '会社を休ませてください。', hiragana: 'かいしゃをやすませてください。', cantonese: '唔該准我今日請假。' },
        ],
      },
      {
        id: 'g-keigo-basics',
        title: 'N4 必考敬語（尊敬語 vs. 謙讓語）',
        pattern: '尊敬語（抬高對方）：いらっしゃる・おっしゃる ｜ 謙讓語（放低自己）：参る・いただく・申す',
        level: 'N4',
        explanation: '講上司、老師、客人嘅動作要用尊敬語（社長はいらっしゃいます）；講自己嘅動作對對方表示尊重就用謙讓語（私が参ります／本をいただきました）。',
        examples: [
          { kanji: '社長は会議室にいらっしゃいます。', hiragana: 'しゃちょうはかいぎしつにいらっしゃいます。', cantonese: '老闆喺會議室入面。' },
          { kanji: 'すぐそちらへ参ります。', hiragana: 'すぐそちらへまいります。', cantonese: '我即刻過去你嗰邊。' },
        ],
        pitfall: '千祈唔好對自己用 いらっしゃる，亦唔好對老闆用 参る！',
      },
    ],
    bossQuestions: [
      {
        id: 'b-u8-1', type: 'conjugation',
        prompt: '「叱る（しかる＝鬧）」嘅被動形（「俾人鬧」）係咩？',
        choices: ['しかれる', 'しかられる', 'しかりれる', 'しかさせる'], answerIndex: 1,
        explanation: '五段 叱る 將 る 轉 あ段 ら + れる = しかられる。',
      },
      {
        id: 'b-u8-2', type: 'conjugation',
        prompt: '「笑う（わらう）」嘅使役形（「氹人笑」）係咩？',
        choices: ['わらあせる', 'わらわせる', 'わらえる', 'わらさせる'], answerIndex: 1,
        explanation: '五段 う 轉 わ（あ段）+ せる = わらわせる。',
      },
      {
        id: 'b-u8-3', type: 'grammar',
        prompt: '敬語「老師喺課室入面」：せんせい は きょうしつ に ___。',
        choices: ['まいります', 'いらっしゃいます', 'いただきます', 'いたします'], answerIndex: 1,
        explanation: 'いらっしゃる 係 いる/行く/来る 嘅尊敬語，用喺上司／老師身上。',
      },
      {
        id: 'b-u8-4', type: 'conjugation',
        prompt: '「来る（くる）」嘅命令形（「過嚟！」）係咩？',
        choices: ['くれ', 'きろ', 'こい', 'くろ'], answerIndex: 2,
        explanation: '不規則動詞 来る 嘅命令形係「こい（来い）」！',
      },
    ],
  },
];
