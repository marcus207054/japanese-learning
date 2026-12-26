import { LearningUnit, VocabItem } from '../types';
import { hydrateLexicon } from './lexiconHelper';
import { N5_LEXICON_TUPLES } from './n5FullLexicon';
import { N5_EXPANSION_TUPLES } from './n5ExpansionLexicon';

const N5_CORE_VOCAB: VocabItem[] = [
  // UNIT 1: 生存名詞與核心身份
  {
    id: 'v-watashi', unitId: 'n5-u1', level: 'N5', kanji: '私', hiragana: 'わたし', meaning: '我', pos: 'noun', category: '人稱與家庭',
    example: { kanji: '私は学生です。', hiragana: 'わたしはがくせいです。', cantonese: '我係學生。' },
  },
  {
    id: 'v-gakusei', unitId: 'n5-u1', level: 'N5', kanji: '学生', hiragana: 'がくせい', meaning: '學生', pos: 'noun', category: '人稱與家庭',
    example: { kanji: '大学の学生です。', hiragana: 'だいがくのがくせいです。', cantonese: '我係大學生。' },
  },
  {
    id: 'v-sensei', unitId: 'n5-u1', level: 'N5', kanji: '先生', hiragana: 'せんせい', meaning: '老師；醫生；律師', pos: 'noun', category: '人稱與家庭',
    example: { kanji: '田中先生はやさしいです。', hiragana: 'たなかせんせいはやさしいです。', cantonese: '田中老師好溫柔。' },
  },
  {
    id: 'v-tomodachi', unitId: 'n5-u1', level: 'N5', kanji: '友達', hiragana: 'ともだち', meaning: '朋友', pos: 'noun', category: '人稱與家庭',
    example: { kanji: '友達と映画を見ます。', hiragana: 'ともだちとえいがをみます。', cantonese: '我同朋友一齊睇戲。' },
  },
  {
    id: 'v-nihongo', unitId: 'n5-u1', level: 'N5', kanji: '日本語', hiragana: 'にほんご', meaning: '日文；日語', pos: 'noun', category: '顏色與學習',
    example: { kanji: '毎日日本語を勉強します。', hiragana: 'まいにちにほんごをべんきょうします。', cantonese: '我每日都會溫習日文。' },
  },
  {
    id: 'v-gakkou', unitId: 'n5-u1', level: 'N5', kanji: '学校', hiragana: 'がっこう', meaning: '學校', pos: 'noun', category: '地方與方位',
    example: { kanji: '学校は八時半に始まります。', hiragana: 'がっこうははちじはんにはじまります。', cantonese: '學校八點半開始上堂。' },
  },
  {
    id: 'v-eki', unitId: 'n5-u1', level: 'N5', kanji: '駅', hiragana: 'えき', meaning: '車站', pos: 'noun', category: '地方與方位',
    example: { kanji: '駅の近くにカフェがあります。', hiragana: 'えきのちかくにカフェがあります。', cantonese: '車站附近有間咖啡店。' },
  },
  {
    id: 'v-densha', unitId: 'n5-u1', level: 'N5', kanji: '電車', hiragana: 'でんしゃ', meaning: '電車；火車', pos: 'noun', category: '交通與日常',
    example: { kanji: '電車で会社へ行きます。', hiragana: 'でんしゃでかいしゃへいきます。', cantonese: '我搭電車返工。' },
  },
  {
    id: 'v-hon', unitId: 'n5-u1', level: 'N5', kanji: '本', hiragana: 'ほん', meaning: '書；書本', pos: 'noun', category: '生活用品',
    example: { kanji: 'この本はとても面白いです。', hiragana: 'このほんはとてもおもしろいです。', cantonese: '呢本書好好睇。' },
  },
  {
    id: 'v-mizu', unitId: 'n5-u1', level: 'N5', kanji: '水', hiragana: 'みず', meaning: '水', pos: 'noun', category: '飲食與食物',
    example: { kanji: '冷たい水をください。', hiragana: 'つめたいみずをください。', cantonese: '唔該俾杯凍水我。' },
  },
  {
    id: 'v-gohan', unitId: 'n5-u1', level: 'N5', kanji: 'ご飯', hiragana: 'ごはん', meaning: '白飯；一餐飯', pos: 'noun', category: '飲食與食物',
    example: { kanji: '七時に朝ご飯を食べます。', hiragana: 'しちじにあさごはんをたべます。', cantonese: '我七點鐘食早餐。' },
  },
  {
    id: 'v-jikan', unitId: 'n5-u1', level: 'N5', kanji: '時間', hiragana: 'じかん', meaning: '時間；小時', pos: 'noun', category: '時間與日期',
    example: { kanji: '今日は時間がありません。', hiragana: 'きょうはじかんがありません。', cantonese: '今日冇時間。' },
  },
  {
    id: 'v-kyou', unitId: 'n5-u1', level: 'N5', kanji: '今日', hiragana: 'きょう', meaning: '今日', pos: 'noun', category: '時間與日期',
    example: { kanji: '今日はいい天気ですね。', hiragana: 'きょうはいいてんきですね。', cantonese: '今日天氣好好喎。' },
  },
  {
    id: 'v-ashita', unitId: 'n5-u1', level: 'N5', kanji: '明日', hiragana: 'あした', meaning: '聽日', pos: 'noun', category: '時間與日期',
    example: { kanji: '明日、図書館へ行きます。', hiragana: 'あした、としょかんへいきます。', cantonese: '聽日我會去圖書館。' },
  },
  {
    id: 'v-kinou', unitId: 'n5-u1', level: 'N5', kanji: '昨日', hiragana: 'きのう', meaning: '尋日', pos: 'noun', category: '時間與日期',
    example: { kanji: '昨日は雨でした。', hiragana: 'きのうはあめでした。', cantonese: '尋日落雨。' },
  },
  {
    id: 'v-okane', unitId: 'n5-u1', level: 'N5', kanji: 'お金', hiragana: 'おかね', meaning: '錢', pos: 'noun', category: '生活用品',
    example: { kanji: 'お金を払います。', hiragana: 'おかねをはらいます。', cantonese: '我俾錢。' },
  },
  {
    id: 'v-ie', unitId: 'n5-u1', level: 'N5', kanji: '家', hiragana: 'いえ', meaning: '屋企；屋', pos: 'noun', category: '地方與方位',
    example: { kanji: '六時に家へ帰ります。', hiragana: 'ろくじにいえへかえります。', cantonese: '我六點鐘返屋企。' },
  },
  {
    id: 'v-shigoto', unitId: 'n5-u1', level: 'N5', kanji: '仕事', hiragana: 'しごと', meaning: '工作；份工', pos: 'noun', category: '生活用品',
    example: { kanji: '仕事は忙しいです。', hiragana: 'しごとはいそがしいです。', cantonese: '份工好忙。' },
  },

  // UNIT 2: 形容詞 (い & な) 與核心助詞
  {
    id: 'v-ii', unitId: 'n5-u2', level: 'N5', kanji: 'いい', hiragana: 'いい', meaning: '好（例外詞幹 よ-）', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: 'その考えはいいですね。', hiragana: 'そのかんがえはいいですね。', cantonese: '嗰個諗法幾好喎。' },
  },
  {
    id: 'v-ookii', unitId: 'n5-u2', level: 'N5', kanji: '大きい', hiragana: 'おおきい', meaning: '大', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: '東京は大きい町です。', hiragana: 'とうきょうはおおきいまちです。', cantonese: '東京係一個好大嘅城市。' },
  },
  {
    id: 'v-chiisai', unitId: 'n5-u2', level: 'N5', kanji: '小さい', hiragana: 'ちいさい', meaning: '細；細小', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: '小さい犬がいます。', hiragana: 'ちいさいいぬがいます。', cantonese: '嗰度有隻細狗仔。' },
  },
  {
    id: 'v-takai', unitId: 'n5-u2', level: 'N5', kanji: '高い', hiragana: 'たかい', meaning: '貴；高', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: 'このカメラは高くないです。', hiragana: 'このカメラはたかくないです。', cantonese: '呢部相機唔貴。' },
  },
  {
    id: 'v-yasui', unitId: 'n5-u2', level: 'N5', kanji: '安い', hiragana: 'やすい', meaning: '平；抵買', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: 'この店のラーメンは安くておいしいです。', hiragana: 'このみせのラーメンはやすくておいしいです。', cantonese: '呢間舖嘅拉麵又平又好食。' },
  },
  {
    id: 'v-atarashii', unitId: 'n5-u2', level: 'N5', kanji: '新しい', hiragana: 'あたらしい', meaning: '新', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: '新しい靴を買いました。', hiragana: 'あたらしいくつをかいました。', cantonese: '我買咗對新鞋。' },
  },
  {
    id: 'v-furui', unitId: 'n5-u2', level: 'N5', kanji: '古い', hiragana: 'ふるい', meaning: '舊（物件）', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: '京都には古いお寺が多いです。', hiragana: 'きょうとにはふるいおてらがおおいです。', cantonese: '京都有好多古老寺廟。' },
  },
  {
    id: 'v-oishii', unitId: 'n5-u2', level: 'N5', kanji: 'おいしい', hiragana: 'おいしい', meaning: '好食；美味', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: '昨日のケーキはおいしかったです。', hiragana: 'きのうのケーキはおいしかったです。', cantonese: '尋日個蛋糕好好食。' },
  },
  {
    id: 'v-isogashii', unitId: 'n5-u2', level: 'N5', kanji: '忙しい', hiragana: 'いそがしい', meaning: '忙；忙碌', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: '今週はとても忙しいです。', hiragana: 'こんしゅうはとてもいそがしいです。', cantonese: '今個禮拜好忙。' },
  },
  {
    id: 'v-muzukashii', unitId: 'n5-u2', level: 'N5', kanji: '難しい', hiragana: 'むずかしい', meaning: '難', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: '漢字は少し難しいです。', hiragana: 'かんじはすこしむずかしいです。', cantonese: '漢字有少少難。' },
  },
  {
    id: 'v-tanoshii', unitId: 'n5-u2', level: 'N5', kanji: '楽しい', hiragana: 'たのしい', meaning: '開心；好玩', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: 'パーティーは楽しかったです。', hiragana: 'パーティーはたのしかったです。', cantonese: '個派對玩得好開心。' },
  },
  {
    id: 'v-atsui', unitId: 'n5-u2', level: 'N5', kanji: '暑い', hiragana: 'あつい', meaning: '熱（天氣）', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: '日本の夏はとても暑いです。', hiragana: 'にほんのなつはとてもあついです。', cantonese: '日本嘅夏天好熱。' },
  },
  {
    id: 'v-samui', unitId: 'n5-u2', level: 'N5', kanji: '寒い', hiragana: 'さむい', meaning: '凍（天氣）', pos: 'i-adj', category: 'い形容詞',
    example: { kanji: '今朝は寒かったですね。', hiragana: 'けさはさむかったですね。', cantonese: '今朝好凍喎。' },
  },
  {
    id: 'v-shizuka', unitId: 'n5-u2', level: 'N5', kanji: '静か', hiragana: 'しずか', meaning: '安靜；靜謐', pos: 'na-adj', category: 'な形容詞',
    example: { kanji: 'ここは静かな公園です。', hiragana: 'ここはしずかなこうえんです。', cantonese: '呢度係一個好靜嘅公園。' },
  },
  {
    id: 'v-genki', unitId: 'n5-u2', level: 'N5', kanji: '元気', hiragana: 'げんき', meaning: '精神；健康', pos: 'na-adj', category: 'な形容詞',
    example: { kanji: 'お元気ですか。はい、元気です。', hiragana: 'おげんきですか。はい、げんきです。', cantonese: '你好嗎？係，我好精神！' },
  },
  {
    id: 'v-kirei', unitId: 'n5-u2', level: 'N5', kanji: 'きれい', hiragana: 'きれい', meaning: '靚；乾淨（な形容詞！）', pos: 'na-adj', category: 'な形容詞',
    example: { kanji: 'きれいな海が見えます。', hiragana: 'きれいなうみがみえます。', cantonese: '睇到好靚嘅海。' },
  },
  {
    id: 'v-suki', unitId: 'n5-u2', level: 'N5', kanji: '好き', hiragana: 'すき', meaning: '鍾意；喜歡', pos: 'na-adj', category: 'な形容詞',
    example: { kanji: '私は音楽が好きです。', hiragana: 'わたしはおんがくがすきです。', cantonese: '我鍾意聽音樂。' },
  },
  {
    id: 'v-benri', unitId: 'n5-u2', level: 'N5', kanji: '便利', hiragana: 'べんり', meaning: '方便', pos: 'na-adj', category: 'な形容詞',
    example: { kanji: 'このアプリはとても便利です。', hiragana: 'このアプリはとてもべんりです。', cantonese: '呢個 App 好方便。' },
  },

  // UNIT 3: 核心 N5 動詞
  {
    id: 'v-taberu', unitId: 'n5-u3', level: 'N5', kanji: '食べる', hiragana: 'たべる', meaning: '食', pos: 'ichidan', category: 'N5動詞',
    example: { kanji: '昼ご飯を食べました。', hiragana: 'ひるごはんをたべました。', cantonese: '我食咗晏晝飯。' },
  },
  {
    id: 'v-miru', unitId: 'n5-u3', level: 'N5', kanji: '見る', hiragana: 'みる', meaning: '睇；觀看', pos: 'ichidan', category: 'N5動詞',
    example: { kanji: '毎晩ニュースを見ます。', hiragana: 'まいばんニュースをみます。', cantonese: '我每晚都會睇新聞。' },
  },
  {
    id: 'v-neru', unitId: 'n5-u3', level: 'N5', kanji: '寝る', hiragana: 'ねる', meaning: '瞓覺', pos: 'ichidan', category: 'N5動詞',
    example: { kanji: '十一時に寝ます。', hiragana: 'じゅういちじにねます。', cantonese: '我十一點瞓覺。' },
  },
  {
    id: 'v-okiru', unitId: 'n5-u3', level: 'N5', kanji: '起きる', hiragana: 'おきる', meaning: '起身', pos: 'ichidan', category: 'N5動詞',
    example: { kanji: '今朝は六時に起きました。', hiragana: 'けさはろくじにおきました。', cantonese: '我今朝六點起身。' },
  },
  {
    id: 'v-nomu', unitId: 'n5-u3', level: 'N5', kanji: '飲む', hiragana: 'のむ', meaning: '飲', pos: 'godan', category: 'N5動詞',
    example: { kanji: '朝コーヒーを飲みます。', hiragana: 'あさコーヒーをのみます。', cantonese: '我朝早會飲咖啡。' },
  },
  {
    id: 'v-yomu', unitId: 'n5-u3', level: 'N5', kanji: '読む', hiragana: 'よむ', meaning: '讀；睇書', pos: 'godan', category: 'N5動詞',
    example: { kanji: '電車の中で本を読みます。', hiragana: 'でんしゃのなかでほんをよみます。', cantonese: '我喺電車入面睇書。' },
  },
  {
    id: 'v-kaku', unitId: 'n5-u3', level: 'N5', kanji: '書く', hiragana: 'かく', meaning: '寫', pos: 'godan', category: 'N5動詞',
    example: { kanji: 'ここに名前を書いてください。', hiragana: 'ここになまえをかいてください。', cantonese: '唔該喺呢度寫低你個名。' },
  },
  {
    id: 'v-kiku', unitId: 'n5-u3', level: 'N5', kanji: '聞く', hiragana: 'きく', meaning: '聽；問', pos: 'godan', category: 'N5動詞',
    example: { kanji: '日本の音楽をよく聞きます。', hiragana: 'にほんのおんがくをよくききます。', cantonese: '我成日聽日本音樂。' },
  },
  {
    id: 'v-hanasu', unitId: 'n5-u3', level: 'N5', kanji: '話す', hiragana: 'はなす', meaning: '講；傾偈', pos: 'godan', category: 'N5動詞',
    example: { kanji: '友達と日本語で話します。', hiragana: 'ともだちとにほんごではなします。', cantonese: '我用日文同朋友傾偈。' },
  },
  {
    id: 'v-kau', unitId: 'n5-u3', level: 'N5', kanji: '買う', hiragana: 'かう', meaning: '買', pos: 'godan', category: 'N5動詞',
    example: { kanji: 'スーパーで野菜を買いました。', hiragana: 'スーパーでやさいをかいました。', cantonese: '我喺超市買咗菜。' },
  },
  {
    id: 'v-iku', unitId: 'n5-u3', level: 'N5', kanji: '行く', hiragana: 'いく', meaning: '去（て形/た形例外！）', pos: 'godan', category: 'N5動詞',
    example: { kanji: '週末に京都へ行きます。', hiragana: 'しゅうまつにきょうとへいきます。', cantonese: '週末我會去京都。' },
  },
  {
    id: 'v-kaeru', unitId: 'n5-u3', level: 'N5', kanji: '帰る', hiragana: 'かえる', meaning: '返屋企（五段動詞！）', pos: 'godan', category: 'N5動詞',
    example: { kanji: '五時にうちへ帰ります。', hiragana: 'ごじにうちへかえります。', cantonese: '我五點返屋企。' },
  },
  {
    id: 'v-kuru', unitId: 'n5-u3', level: 'N5', kanji: '来る', hiragana: 'くる', meaning: '嚟（不規則動詞）', pos: 'irregular', category: 'N5動詞',
    example: { kanji: '明日、友達が家に来ます。', hiragana: 'あした、ともだちがいえにきます。', cantonese: '聽日朋友會嚟我屋企。' },
  },
  {
    id: 'v-suru', unitId: 'n5-u3', level: 'N5', kanji: 'する', hiragana: 'する', meaning: '做（不規則動詞）', pos: 'irregular', category: 'N5動詞',
    example: { kanji: '毎日運動をします。', hiragana: 'まいにちうんどうをします。', cantonese: '我每日都做運動。' },
  },
  {
    id: 'v-benkyousuru', unitId: 'n5-u3', level: 'N5', kanji: '勉強する', hiragana: 'べんきょうする', meaning: '溫書；學習', pos: 'irregular', category: 'N5動詞',
    example: { kanji: '図書館で二時間勉強しました。', hiragana: 'としょかんでにじかんべんきょうしました。', cantonese: '我喺圖書館溫咗兩個鐘書。' },
  },
  {
    id: 'v-aru', unitId: 'n5-u3', level: 'N5', kanji: 'ある', hiragana: 'ある', meaning: '有；存在（無生命物件）', pos: 'godan', category: 'N5動詞',
    example: { kanji: '机の上に鍵があります。', hiragana: 'つくえのうえにかぎがあります。', cantonese: '書枱上面有條鎖匙。' },
  },
  {
    id: 'v-iru', unitId: 'n5-u3', level: 'N5', kanji: 'いる', hiragana: 'いる', meaning: '喺度；存在（人或動物）', pos: 'ichidan', category: 'N5動詞',
    example: { kanji: '庭に猫がいます。', hiragana: 'にわにねこがいます。', cantonese: '花園有隻貓喺度。' },
  },
  {
    id: 'v-wakaru', unitId: 'n5-u3', level: 'N5', kanji: '分かる', hiragana: 'わかる', meaning: '明白；識', pos: 'godan', category: 'N5動詞',
    example: { kanji: 'この文法がよく分かります。', hiragana: 'このぶんぽうがよくわかります。', cantonese: '呢個文法我好明白。' },
  },

  // UNIT 4: て形、ない形、た形 與日常動作
  {
    id: 'v-matsu', unitId: 'n5-u4', level: 'N5', kanji: '待つ', hiragana: 'まつ', meaning: '等；等待', pos: 'godan', category: 'N5動詞',
    example: { kanji: 'ちょっと待ってください。', hiragana: 'ちょっとまってください。', cantonese: '唔該等一等。' },
  },
  {
    id: 'v-motsu', unitId: 'n5-u4', level: 'N5', kanji: '持つ', hiragana: 'もつ', meaning: '拎住；擁有', pos: 'godan', category: 'N5動詞',
    example: { kanji: '傘を持って行きます。', hiragana: 'かさをもっていきます。', cantonese: '我帶把遮出街。' },
  },
  {
    id: 'v-toru', unitId: 'n5-u4', level: 'N5', kanji: '撮る', hiragana: 'とる', meaning: '影（相）', pos: 'godan', category: 'N5動詞',
    example: { kanji: 'ここで写真を撮ってもいいですか。', hiragana: 'ここでしゃしんをとってもいいですか。', cantonese: '請問呢度可唔可以影相？' },
  },
  {
    id: 'v-tsukau', unitId: 'n5-u4', level: 'N5', kanji: '使う', hiragana: 'つかう', meaning: '用；使用', pos: 'godan', category: 'N5動詞',
    example: { kanji: '辞書を使わないで読みます。', hiragana: 'じしょをつかわないでよみます。', cantonese: '我唔用字典直接睇。' },
  },
  {
    id: 'v-tsukuru', unitId: 'n5-u4', level: 'N5', kanji: '作る', hiragana: 'つくる', meaning: '整；煮（飯）', pos: 'godan', category: 'N5動詞',
    example: { kanji: '晩ご飯を作っています。', hiragana: 'ばんごはんをつくっています。', cantonese: '我煮緊晚飯。' },
  },
  {
    id: 'v-au', unitId: 'n5-u4', level: 'N5', kanji: '会う', hiragana: 'あう', meaning: '見面；約見', pos: 'godan', category: 'N5動詞',
    example: { kanji: '駅で友達に会った。', hiragana: 'えきでともだちにあった。', cantonese: '我喺車站見到個朋友。' },
  },
  {
    id: 'v-asobu', unitId: 'n5-u4', level: 'N5', kanji: '遊ぶ', hiragana: 'あそぶ', meaning: '玩；出街玩', pos: 'godan', category: 'N5動詞',
    example: { kanji: '公園で子供が遊んでいる。', hiragana: 'こうえんでこどもがあそんでいる。', cantonese: '班細路仔喺公園玩緊。' },
  },
  {
    id: 'v-isogu', unitId: 'n5-u4', level: 'N5', kanji: '急ぐ', hiragana: 'いそぐ', meaning: '趕時間；快啲', pos: 'godan', category: 'N5動詞',
    example: { kanji: '時間がないから、急いで！', hiragana: 'じかんがないから、いそいで！', cantonese: '冇時間喇，快啲啦！' },
  },
  {
    id: 'v-suwaru', unitId: 'n5-u4', level: 'N5', kanji: '座る', hiragana: 'すわる', meaning: '坐低', pos: 'godan', category: 'N5動詞',
    example: { kanji: 'どうぞここに座ってください。', hiragana: 'どうぞここにすわってください。', cantonese: '請坐呢度。' },
  },
  {
    id: 'v-tatsu', unitId: 'n5-u4', level: 'N5', kanji: '立つ', hiragana: 'たつ', meaning: '企起身', pos: 'godan', category: 'N5動詞',
    example: { kanji: '電車の中で立っていました。', hiragana: 'でんしゃのなかでたっていました。', cantonese: '我一直喺電車入面企喺度。' },
  },
  {
    id: 'v-akeru', unitId: 'n5-u4', level: 'N5', kanji: '開ける', hiragana: 'あける', meaning: '開（門／窗）', pos: 'ichidan', category: 'N5動詞',
    example: { kanji: '窓を開けてもいいですか。', hiragana: 'まどをあけてもいいですか。', cantonese: '請問可唔可以開窗？' },
  },
  {
    id: 'v-shimeru', unitId: 'n5-u4', level: 'N5', kanji: '閉める', hiragana: 'しめる', meaning: '關（門／窗）', pos: 'ichidan', category: 'N5動詞',
    example: { kanji: 'ドアを閉めてください。', hiragana: 'ドアをしめてください。', cantonese: '唔該關門。' },
  },
  {
    id: 'v-oshieru', unitId: 'n5-u4', level: 'N5', kanji: '教える', hiragana: 'おしえる', meaning: '教；話俾人知', pos: 'ichidan', category: 'N5動詞',
    example: { kanji: '電話番号を教えてください。', hiragana: 'でんわばんごうをおしえてください。', cantonese: '唔該話我知你電話號碼。' },
  },
  {
    id: 'v-oboeru', unitId: 'n5-u4', level: 'N5', kanji: '覚える', hiragana: 'おぼえる', meaning: '記住；背誦', pos: 'ichidan', category: 'N5動詞',
    example: { kanji: '毎日十個新しい単語を覚えます。', hiragana: 'まいにちじゅっこあたらしいたんごをおぼえます。', cantonese: '我每日背十個新單字。' },
  },
  {
    id: 'v-wasureru', unitId: 'n5-u4', level: 'N5', kanji: '忘れる', hiragana: 'わすれる', meaning: '唔記得；忘記', pos: 'ichidan', category: 'N5動詞',
    example: { kanji: '宿題を忘れないでください。', hiragana: 'しゅくだいをわすれないでください。', cantonese: '千祈唔好唔記得做功課。' },
  },
  {
    id: 'v-noru', unitId: 'n5-u4', level: 'N5', kanji: '乗る', hiragana: 'のる', meaning: '搭（車，配助詞 に）', pos: 'godan', category: 'N5動詞',
    example: { kanji: 'バスに乗って駅へ行きます。', hiragana: 'バスにのってえきへいきます。', cantonese: '我搭巴士去車站。' },
  },
  {
    id: 'v-oriru', unitId: 'n5-u4', level: 'N5', kanji: '降りる', hiragana: 'おりる', meaning: '落（車，配助詞 を）', pos: 'ichidan', category: 'N5動詞',
    example: { kanji: '次の駅で電車を降ります。', hiragana: 'つぎのえきででんしゃをおります。', cantonese: '我喺下個站落車。' },
  },
];

export const N5_VOCAB: VocabItem[] = hydrateLexicon(
  'N5',
  [...N5_LEXICON_TUPLES, ...N5_EXPANSION_TUPLES],
  N5_CORE_VOCAB
);

export const N5_UNITS: LearningUnit[] = [
  {
    id: 'n5-u1',
    order: 1,
    level: 'N5',
    title: '基本名詞與自我介紹',
    jpTitle: '基本名詞と「〜は〜です」',
    subtitle: '學完 50音即刻開口講日文！掌握 です、は、の、か 造出第一句完整句子。',
    icon: 'Compass',
    color: 'from-rose-500 to-orange-500',
    targetForms: ['dictionary', 'masu'],
    grammarPoints: [
      {
        id: 'g-wa-desu',
        title: 'A は B です（主題與身份）',
        pattern: '名詞 A + は + 名詞 B + です',
        level: 'N5',
        explanation: '「は」標示句子主題（「至於 A，佢係 B」）。記得做助詞嗰陣「は」要讀 "wa"，唔係 "ha"！',
        examples: [
          { kanji: '私は学生です。', hiragana: 'わたしはがくせいです。', cantonese: '我係學生。' },
          { kanji: '明日は休みじゃないです。', hiragana: 'あしたはやすみじゃないです。', cantonese: '聽日唔係假期。' },
        ],
        pitfall: '唔好將 は（主題）同 の（嘅／所屬）撈亂！',
      },
      {
        id: 'g-no-ka',
        title: 'の（嘅／所屬）同 か（疑問句）',
        pattern: '名詞 A の 名詞 B ／ 句子 + か',
        level: 'N5',
        explanation: '「の」連接兩個名詞，相當於廣東話嘅「嘅」（私の本＝我嘅書）。句尾加「か」即刻變疑問句，唔使調轉語序。',
        examples: [
          { kanji: 'これは私の本です。', hiragana: 'これはわたしのほんです。', cantonese: '呢本係我嘅書。' },
          { kanji: '田中さんは先生ですか。', hiragana: 'たなかさんはせんせいですか。', cantonese: '田中先生係咪老師？' },
        ],
      },
    ],
    bossQuestions: [
      {
        id: 'b-u1-1', type: 'particle',
        prompt: '揀啱助詞：わたし ___ がくせいです。',
        choices: ['は', 'を', 'に', 'で'], answerIndex: 0,
        explanation: 'は（讀 wa）標示句子主題：「我係學生」。',
      },
      {
        id: 'b-u1-2', type: 'particle',
        prompt: '揀啱助詞：これ は ともだち ___ ほんです。',
        choices: ['を', 'の', 'で', 'へ'], answerIndex: 1,
        explanation: 'の 連接兩個名詞表示所屬：「朋友嘅書」。',
      },
      {
        id: 'b-u1-3', type: 'reading',
        prompt: '「電車」嘅完整平假名讀音係咩？',
        choices: ['でんしゃ', 'てんしゃ', 'でんちゃ', 'だんしゃ'], answerIndex: 0,
        explanation: '電車讀做 でんしゃ。',
      },
      {
        id: 'b-u1-4', type: 'meaning',
        prompt: '「昨日（きのう）」廣東話係咩意思？',
        choices: ['今日', '聽日', '尋日', '每日'], answerIndex: 2,
        explanation: '昨日（きのう）係尋日；今日（きょう）係今日；明日（あした）係聽日。',
      },
    ],
  },
  {
    id: 'n5-u2',
    order: 2,
    level: 'N5',
    title: '形容詞（い／な）與核心助詞',
    jpTitle: '形容詞と助詞（を・に・で・が）',
    subtitle: '徹底分清 い形容詞同 な形容詞（包括陷阱字 きれい、いい），掌握地點助詞 に vs で。',
    icon: 'Sparkles',
    color: 'from-amber-500 to-orange-500',
    targetForms: ['dictionary', 'masu', 'masen', 'mashita', 'nai', 'ta'],
    grammarPoints: [
      {
        id: 'g-i-vs-na',
        title: 'い形容詞 vs. な形容詞',
        pattern: 'い形容詞 + 名詞 ｜ な形容詞 + な + 名詞',
        level: 'N5',
        explanation: 'い形容詞係改最後個「い」（高い → 高くない → 高かった）。な形容詞修飾名詞要加「な」（静かな公園）。小心陷阱：きれい 同 ゆうめい 雖然尾音係 い，但佢哋係 な形容詞！',
        examples: [
          { kanji: '安くておいしいラーメン', hiragana: 'やすくておいしいラーメン', cantonese: '又平又好食嘅拉麵' },
          { kanji: '静かな町でした。', hiragana: 'しずかなまちでした。', cantonese: '以前係一個好靜嘅小鎮。' },
        ],
        pitfall: 'きれい 係 な形容詞，否定要講「きれいじゃない」，千祈唔好講 きれくない！',
      },
      {
        id: 'g-particles-core',
        title: '地點助詞終極分清：に vs. で',
        pattern: '地點 + に（存在／目的地）｜ 地點 + で（動作發生地點）',
        level: 'N5',
        explanation: '物件或人「喺邊度」（ある・いる）或去邊度用「に」；喺某個地方「做動作」（食飯、溫書）就用「で」。',
        examples: [
          { kanji: '駅にカフェがあります。', hiragana: 'えきにカフェがあります。', cantonese: '車站有間咖啡店。' },
          { kanji: 'カフェでコーヒーを飲みます。', hiragana: 'カフェでコーヒーをのみます。', cantonese: '喺咖啡店飲咖啡。' },
        ],
      },
    ],
    bossQuestions: [
      {
        id: 'b-u2-1', type: 'conjugation',
        prompt: '「いい（好）」嘅普通過去形（た形）係咩？',
        choices: ['いかった', 'よかった', 'いいだった', 'いくなかった'], answerIndex: 1,
        explanation: 'いい 係例外形容詞，活用時改用詞幹 よ-：よかった（之前好好）、よくない（唔好）。',
      },
      {
        id: 'b-u2-2', type: 'grammar',
        prompt: '「一間乾淨靚仔嘅房」日文點講？',
        choices: ['きれいへや', 'きれいなへや', 'きれいのへや', 'きれいかったへや'], answerIndex: 1,
        explanation: 'きれい 係 な形容詞，修飾名詞一定要加 な → きれいなへや。',
      },
      {
        id: 'b-u2-3', type: 'particle',
        prompt: '揀啱助詞：としょかん ___ べんきょうします。',
        choices: ['に', 'で', 'を', 'が'], answerIndex: 1,
        explanation: '溫書係一個動作，動作發生地點用「で」。',
      },
      {
        id: 'b-u2-4', type: 'conjugation',
        prompt: '「高い（たかい）」嘅禮貌否定係咩？',
        choices: ['たかじゃないです', 'たかくないです', 'たかいじゃないです', 'たかません'], answerIndex: 1,
        explanation: 'い形容詞去 い 加 くないです → たかくないです。',
      },
    ],
  },
  {
    id: 'n5-u3',
    order: 3,
    level: 'N5',
    title: '動詞三大類與禮貌時態',
    jpTitle: '動詞グループとます形・たい形',
    subtitle: '一眼分辨五段、一段、不規則動詞，精通所有禮貌現在／過去式同「好想…（たい形）」。',
    icon: 'Flame',
    color: 'from-indigo-500 to-blue-500',
    targetForms: ['dictionary', 'masu', 'masen', 'mashita', 'masendeshita', 'tai'],
    grammarPoints: [
      {
        id: 'g-verb-groups',
        title: '五段（う）vs. 一段（る）vs. 不規則',
        pattern: '五段：u → i + ます ｜ 一段：去 る + ます',
        level: 'N5',
        explanation: '一段動詞多數係 -eru / -iru 結尾，直接去 る 加 ます（食べる → 食べます）。五段動詞就將詞尾轉去 い段（飲む → 飲みます）。留意「假一段」五段動詞，例如 帰る（かえります）、走る（はしります）、切る（きります）！',
        examples: [
          { kanji: '毎日水を飲みます。', hiragana: 'まいにちみずをのみます。', cantonese: '我每日都飲水。' },
          { kanji: '六時に家へ帰りました。', hiragana: 'ろくじにいえへかえりました。', cantonese: '我六點返咗屋企。' },
        ],
        pitfall: '帰る（かえる）係五段動詞，ます形係 かえります（唔係 かえます！）。',
      },
      {
        id: 'g-aru-iru',
        title: '存在動詞：ある（物件）vs. いる（人／動物）',
        pattern: '地點 に 物件 が あります ／ 人・動物 が います',
        level: 'N5',
        explanation: '無生命嘅嘢（書、時間、活動）用 ある；有生命識郁嘅（人、貓狗）用 いる，前面配助詞 が。',
        examples: [
          { kanji: '机の上に本があります。', hiragana: 'つくえのうえにほんがあります。', cantonese: '書枱上面有本書。' },
          { kanji: '部屋に猫がいます。', hiragana: 'へやにねこがいます。', cantonese: '房入面有隻貓。' },
        ],
      },
    ],
    bossQuestions: [
      {
        id: 'b-u3-1', type: 'conjugation',
        prompt: '「帰る（かえる＝返屋企）」嘅 ます形係咩？',
        choices: ['かえます', 'かえります', 'かえれます', 'かえるます'], answerIndex: 1,
        explanation: '帰る 係五段動詞，る 轉 り 加 ます → かえります。',
      },
      {
        id: 'b-u3-2', type: 'conjugation',
        prompt: '「見る（みる）」嘅禮貌過去否定係咩？',
        choices: ['みませんでした', 'みりませんでした', 'みなかったです', 'みません'], answerIndex: 0,
        explanation: '見る 係一段動詞：去 る 加 ませんでした → みませんでした。',
      },
      {
        id: 'b-u3-3', type: 'grammar',
        prompt: '填啱動詞：にわ に いぬ が ___。',
        choices: ['あります', 'います', 'します', 'きます'], answerIndex: 1,
        explanation: '狗係有生命嘅動物，存在動詞要用 います。',
      },
      {
        id: 'b-u3-4', type: 'conjugation',
        prompt: '「来る（くる）」嘅 たい形（「好想嚟」）係咩？',
        choices: ['くたい', 'こたい', 'きたい', 'くりたい'], answerIndex: 2,
        explanation: '来る 嘅 ます形詞幹係 き，加 たい → きたい。',
      },
    ],
  },
  {
    id: 'n5-u4',
    order: 4,
    level: 'N5',
    title: 'て形・ない形・た形（普通形大爆發）',
    jpTitle: 'て形・ない形・た形（普通形）',
    subtitle: '解鎖日文文法核心引擎：請求（〜てください）、進行式（〜ている）、許可（〜てもいい）同口語普通形！',
    icon: 'Zap',
    color: 'from-emerald-500 to-teal-500',
    targetForms: ['te', 'nai', 'ta', 'nakatta'],
    grammarPoints: [
      {
        id: 'g-te-power',
        title: 'て形三大必殺技（てください / ている / てもいい）',
        pattern: 'V-て + ください（唔該…）｜ V-て + いる（做緊）｜ V-て + もいい（可唔可以）',
        level: 'N5',
        explanation: '識咗 て形就即刻識講請求（待ってください）、進行式（食べている）、問准許（撮ってもいいですか）同埋串連幾個動作！',
        examples: [
          { kanji: 'ちょっと待ってください。', hiragana: 'ちょっとまってください。', cantonese: '唔該等一等。' },
          { kanji: 'ここで写真を撮ってもいいですか。', hiragana: 'ここでしゃしんをとってもいいですか。', cantonese: '呢度可唔可以影相？' },
        ],
        pitfall: '必記例外：行く 嘅 て形係「行って（いって）」，千祈唔係 行いて！',
      },
      {
        id: 'g-plain-style',
        title: '普通否定（ない）同 普通過去（た）',
        pattern: 'V-ないでください（唔好…）｜ V-たことがあります（曾經試過…）',
        level: 'N5',
        explanation: '普通形唔單止同朋友傾偈會用，仲係 N4 所有長句文法嘅基礎！記住五段 う 轉 わ（買う → 買わない），ある 直接變 ない。',
        examples: [
          { kanji: '宿題を忘れないでください。', hiragana: 'しゅくだいをわすれないでください。', cantonese: '唔好唔記得做功課呀。' },
          { kanji: '日本へ行ったことがあります。', hiragana: 'にほんへいったことがあります。', cantonese: '我去過日本。' },
        ],
      },
    ],
    bossQuestions: [
      {
        id: 'b-u4-1', type: 'conjugation',
        prompt: '「行く（いく）」嘅 て形係咩？',
        choices: ['いいて', 'いって', 'いんで', 'いきて'], answerIndex: 1,
        explanation: '行く 係經典五段例外：いって。',
      },
      {
        id: 'b-u4-2', type: 'conjugation',
        prompt: '「使う（つかう）」嘅普通否定（ない形）係咩？',
        choices: ['つかあない', 'つかわない', 'つかない', 'つかいらない'], answerIndex: 1,
        explanation: '五段 う 結尾要轉 わ 加 ない → つかわない。',
      },
      {
        id: 'b-u4-3', type: 'conjugation',
        prompt: '「泳ぐ（およぐ）」嘅 て形係咩？',
        choices: ['およいて', 'およいで', 'およって', 'およんで'], answerIndex: 1,
        explanation: '五段 ぐ 結尾音變為 いで（有濁音！）→ およいで。',
      },
      {
        id: 'b-u4-4', type: 'conjugation',
        prompt: '「食べる（たべる）」嘅普通過去否定（なかった形）係咩？',
        choices: ['たべらなかった', 'たべなかった', 'たべないだった', 'たべませんでした'], answerIndex: 1,
        explanation: '一段 食べる → たべない → 去 い 加 かった = たべなかった。',
      },
    ],
  },
];
