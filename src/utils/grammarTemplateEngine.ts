import { GrammarDrillItem } from '../data/grammarDrillsN5';

/**
 * 程式化文法句子生成引擎（Combinatorial Sentence Template Engine）
 * 透過「主語 × 物件 × 動詞 × 時間 × 地點 × 形容詞」隨機組合出數百條全新自然日文題目，
 * 徹底解決靜態題庫得幾條題、容易死背答案嘅問題！
 * 所有廣東話意思與文法提示均收於 `hint`（唔會直接放喺題目劇透）。
 */

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickTwoDistinct<T>(arr: readonly T[]): [T, T] {
  const a = pick(arr);
  let b = pick(arr);
  let guard = 0;
  while (b === a && guard++ < 20) b = pick(arr);
  return [a, b];
}

const PEOPLE = [
  { jp: 'わたし', cn: '我' },
  { jp: 'あなた', cn: '你' },
  { jp: 'かれ', cn: '佢（男）' },
  { jp: 'かのじょ', cn: '佢（女）' },
  { jp: 'たなかさん', cn: '田中' },
  { jp: 'やまださん', cn: '山田' },
  { jp: 'さとうさん', cn: '佐藤' },
  { jp: 'ちち', cn: '爸爸' },
  { jp: 'はは', cn: '媽媽' },
  { jp: 'あに', cn: '阿哥' },
  { jp: 'あね', cn: '家姐' },
  { jp: 'ともだち', cn: '朋友' },
] as const;

const ROLES = [
  { jp: 'がくせい', cn: '學生' },
  { jp: 'せんせい', cn: '老師' },
  { jp: 'かいしゃいん', cn: '公司職員' },
  { jp: 'いしゃ', cn: '醫生' },
  { jp: 'にほんじん', cn: '日本人' },
  { jp: 'だいがくせい', cn: '大學生' },
  { jp: 'てんいん', cn: '店員' },
  { jp: 'エンジニア', cn: '工程師' },
] as const;

const THINGS = [
  { jp: 'ほん', cn: '書' },
  { jp: 'じしょ', cn: '字典' },
  { jp: 'かばん', cn: '袋' },
  { jp: 'とけい', cn: '手錶' },
  { jp: 'かさ', cn: '遮' },
  { jp: 'えんぴつ', cn: '鉛筆' },
  { jp: 'ノート', cn: '筆記簿' },
  { jp: 'パソコン', cn: '電腦' },
  { jp: 'くつ', cn: '鞋' },
  { jp: 'かぎ', cn: '鎖匙' },
] as const;

const OBJECT_VERBS = [
  { obj: 'ごはん', objCn: '飯', masu: 'たべます', masen: 'たべません', mashita: 'たべました', te: 'たべて', ta: 'たべた', nai: 'たべない', stem: 'たべ', dict: 'たべる', vCn: '食' },
  { obj: 'パン', objCn: '麵包', masu: 'たべます', masen: 'たべません', mashita: 'たべました', te: 'たべて', ta: 'たべた', nai: 'たべない', stem: 'たべ', dict: 'たべる', vCn: '食' },
  { obj: 'りんご', objCn: '蘋果', masu: 'たべます', masen: 'たべません', mashita: 'たべました', te: 'たべて', ta: 'たべた', nai: 'たべない', stem: 'たべ', dict: 'たべる', vCn: '食' },
  { obj: 'みず', objCn: '水', masu: 'のみます', masen: 'のみません', mashita: 'のみました', te: 'のんで', ta: 'のんだ', nai: 'のまない', stem: 'のみ', dict: 'のむ', vCn: '飲' },
  { obj: 'おちゃ', objCn: '茶', masu: 'のみます', masen: 'のみません', mashita: 'のみました', te: 'のんで', ta: 'のんだ', nai: 'のまない', stem: 'のみ', dict: 'のむ', vCn: '飲' },
  { obj: 'コーヒー', objCn: '咖啡', masu: 'のみます', masen: 'のみません', mashita: 'のみました', te: 'のんで', ta: 'のんだ', nai: 'のまない', stem: 'のみ', dict: 'のむ', vCn: '飲' },
  { obj: 'ほん', objCn: '書', masu: 'よみます', masen: 'よみません', mashita: 'よみました', te: 'よんで', ta: 'よんだ', nai: 'よまない', stem: 'よみ', dict: 'よむ', vCn: '睇' },
  { obj: 'しんぶん', objCn: '報紙', masu: 'よみます', masen: 'よみません', mashita: 'よみました', te: 'よんで', ta: 'よんだ', nai: 'よまない', stem: 'よみ', dict: 'よむ', vCn: '睇' },
  { obj: 'てがみ', objCn: '信', masu: 'かきます', masen: 'かきません', mashita: 'かきました', te: 'かいて', ta: 'かいた', nai: 'かかない', stem: 'かき', dict: 'かく', vCn: '寫' },
  { obj: 'にほんご', objCn: '日文', masu: 'べんきょうします', masen: 'べんきょうしません', mashita: 'べんきょうしました', te: 'べんきょうして', ta: 'べんきょうした', nai: 'べんきょうしない', stem: 'べんきょうし', dict: 'べんきょうする', vCn: '溫習' },
  { obj: 'えいが', objCn: '電影', masu: 'みます', masen: 'みません', mashita: 'みました', te: 'みて', ta: 'みた', nai: 'みない', stem: 'み', dict: 'みる', vCn: '睇' },
  { obj: 'テレビ', objCn: '電視', masu: 'みます', masen: 'みません', mashita: 'みました', te: 'みて', ta: 'みた', nai: 'みない', stem: 'み', dict: 'みる', vCn: '睇' },
  { obj: 'おんがく', objCn: '音樂', masu: 'ききます', masen: 'ききません', mashita: 'ききました', te: 'きいて', ta: 'きいた', nai: 'きかない', stem: 'きき', dict: 'きく', vCn: '聽' },
  { obj: 'しゃしん', objCn: '相', masu: 'とります', masen: 'とりません', mashita: 'とりました', te: 'とって', ta: 'とった', nai: 'とらない', stem: 'とり', dict: 'とる', vCn: '影' },
  { obj: 'くつ', objCn: '鞋', masu: 'かいます', masen: 'かいません', mashita: 'かいました', te: 'かって', ta: 'かった', nai: 'かわない', stem: 'かい', dict: 'かう', vCn: '買' },
] as const;

const SPECIFIC_TIMES = [
  { jp: 'ろくじ', cn: '六點' },
  { jp: 'しちじ', cn: '七點' },
  { jp: 'はちじ', cn: '八點' },
  { jp: 'くじ', cn: '九點' },
  { jp: 'じゅうじ', cn: '十點' },
  { jp: 'じゅういちじはん', cn: '十一點半' },
  { jp: 'げつようび', cn: '星期一' },
  { jp: 'すいようび', cn: '星期三' },
  { jp: 'にちようび', cn: '星期日' },
] as const;

const RELATIVE_TIMES = [
  { jp: 'きょう', cn: '今日' },
  { jp: 'きのう', cn: '尋日' },
  { jp: 'あした', cn: '聽日' },
  { jp: 'まいにち', cn: '每日' },
  { jp: 'まいあさ', cn: '每日朝早' },
  { jp: 'らいしゅう', cn: '下星期' },
  { jp: 'せんしゅう', cn: '上星期' },
] as const;

const PLACES = [
  { jp: 'としょかん', cn: '圖書館' },
  { jp: 'がっこう', cn: '學校' },
  { jp: 'こうえん', cn: '公園' },
  { jp: 'レストラン', cn: '餐廳' },
  { jp: 'スーパー', cn: '超市' },
  { jp: 'へや', cn: '房' },
  { jp: 'えき', cn: '車站' },
  { jp: 'かいしゃ', cn: '公司' },
] as const;

const ANIMALS_PEOPLE = [
  { jp: 'ねこ', cn: '貓' },
  { jp: 'いぬ', cn: '狗' },
  { jp: 'せんせい', cn: '老師' },
  { jp: 'ともだち', cn: '朋友' },
  { jp: 'こども', cn: '小朋友' },
  { jp: 'たなかさん', cn: '田中' },
] as const;

const TRANSPORTS = [
  { jp: 'でんしゃ', cn: '電車' },
  { jp: 'バス', cn: '巴士' },
  { jp: 'タクシー', cn: '的士' },
  { jp: 'じてんしゃ', cn: '單車' },
  { jp: 'ひこうき', cn: '飛機' },
  { jp: 'しんかんせん', cn: '新幹線' },
] as const;

const I_ADJS = [
  { base: 'たかい', stem: 'たか', cn: '貴／高' },
  { base: 'やすい', stem: 'やす', cn: '平' },
  { base: 'おおきい', stem: 'おおき', cn: '大' },
  { base: 'ちいさい', stem: 'ちいさ', cn: '細' },
  { base: 'あたらしい', stem: 'あたらし', cn: '新' },
  { base: 'ふるい', stem: 'ふる', cn: '舊' },
  { base: 'あつい', stem: 'あつ', cn: '熱' },
  { base: 'さむい', stem: 'さむ', cn: '凍' },
  { base: 'むずかしい', stem: 'むずかし', cn: '難' },
  { base: 'たのしい', stem: 'たのし', cn: '開心' },
  { base: 'おいしい', stem: 'おいし', cn: '好食' },
  { base: 'いそがしい', stem: 'いそがし', cn: '忙' },
] as const;

const NA_ADJS = [
  { base: 'しずか', cn: '安靜' },
  { base: 'きれい', cn: '靚／乾淨' },
  { base: 'ゆうめい', cn: '出名' },
  { base: 'しんせつ', cn: '親切' },
  { base: 'べんり', cn: '方便' },
  { base: 'にぎやか', cn: '熱鬧' },
  { base: 'ひま', cn: '得閒' },
  { base: 'げんき', cn: '精神' },
] as const;

export interface ProceduralGrammarResult extends GrammarDrillItem {
  meaningHint?: string;
}

/**
 * 為指定文法概念動態生成 `count` 條全新組合句子（每條句子都不重複！）
 */
export function generateProceduralGrammarDrills(
  chapterOrder: number,
  conceptId: string,
  conceptLabel: string,
  count: number
): ProceduralGrammarResult[] {
  const results: ProceduralGrammarResult[] = [];
  const usedPrompts = new Set<string>();
  let attempts = 0;

  while (results.length < count && attempts < count * 8) {
    attempts++;
    const item = synthesizeOne(chapterOrder, conceptId, conceptLabel, attempts);
    if (!item) break;
    if (usedPrompts.has(item.prompt)) continue;
    usedPrompts.add(item.prompt);
    results.push(item);
  }

  return results;
}

function synthesizeOne(
  chapterOrder: number,
  conceptId: string,
  conceptLabel: string,
  seq: number
): ProceduralGrammarResult | null {
  const id = `proc-${conceptId}-${Date.now().toString(36)}-${seq}-${Math.floor(Math.random() * 999)}`;

  switch (conceptId) {
    case 'c1-wa-desu': {
      const p = pick(PEOPLE);
      const r = pick(ROLES);
      const variant = seq % 3;
      if (variant === 0) {
        return {
          id, chapterOrder, conceptId, conceptLabel,
          prompt: `填入正確助詞：${p.jp}（　）${r.jp}です。`,
          meaningHint: `${p.cn}係${r.cn}。`,
          choices: ['は', 'を', 'の', 'か'], answerIndex: 0,
          expectedKana: `${p.jp}は${r.jp}です`,
          audioText: `${p.jp}は${r.jp}です`,
          explanation: `「${p.jp}」係主題，要用主題助詞「は」（讀做 wa）。`,
        };
      }
      if (variant === 1) {
        return {
          id, chapterOrder, conceptId, conceptLabel,
          prompt: `填入正確句尾疑問助詞：${p.jp}は${r.jp}です（　）。`,
          meaningHint: `${p.cn}係${r.cn}嗎？`,
          choices: ['か', 'は', 'の', 'を'], answerIndex: 0,
          expectedKana: `${p.jp}は${r.jp}ですか`,
          audioText: `${p.jp}は${r.jp}ですか`,
          explanation: '禮貌句變疑問句只需喺句尾「です」後面加「か」。',
        };
      }
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確句尾：${p.jp}は${r.jp}（　）。`,
        meaningHint: `${p.cn}係${r.cn}（名詞禮貌肯定）。`,
        choices: ['です', 'ます', 'ません', 'を'], answerIndex: 0,
        expectedKana: `${p.jp}は${r.jp}です`,
        audioText: `${p.jp}は${r.jp}です`,
        explanation: `名詞「${r.jp}」結尾嘅禮貌肯定句用「です」。`,
      };
    }

    case 'c1-no-wo': {
      if (seq % 2 === 0) {
        const p = pick(PEOPLE);
        const t = pick(THINGS);
        return {
          id, chapterOrder, conceptId, conceptLabel,
          prompt: `填入正確助詞：これは${p.jp}（　）${t.jp}です。`,
          meaningHint: `呢個係${p.cn}嘅${t.cn}。`,
          choices: ['の', 'を', 'は', 'か'], answerIndex: 0,
          expectedKana: `これは${p.jp}の${t.jp}です`,
          audioText: `これは${p.jp}の${t.jp}です`,
          explanation: `「${p.jp} の ${t.jp}」表示所屬關係（「${p.cn}嘅${t.cn}」），用助詞「の」。`,
        };
      }
      const ov = pick(OBJECT_VERBS);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確助詞：まいにち${ov.obj}（　）${ov.masu}。`,
        meaningHint: `每日${ov.vCn}${ov.objCn}。`,
        choices: ['を', 'の', 'は', 'か'], answerIndex: 0,
        expectedKana: `まいにち${ov.obj}を${ov.masu}`,
        audioText: `まいにち${ov.obj}を${ov.masu}`,
        explanation: `動詞「${ov.masu}」嘅直接受詞「${ov.obj}」後面必須用助詞「を」。`,
      };
    }

    case 'c1-janai': {
      const p = pick(PEOPLE);
      const [r1, r2] = pickTwoDistinct(ROLES);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確結尾：${p.jp}は${r1.jp}（　）。${r2.jp}です。`,
        meaningHint: `${p.cn}唔係${r1.cn}，係${r2.cn}。`,
        choices: ['ではありません', 'ません', 'ですません', 'ます'], answerIndex: 0,
        expectedKana: `${p.jp}は${r1.jp}ではありません`,
        audioText: `${p.jp}は${r1.jp}ではありません`,
        explanation: `後句指出係「${r2.jp}」，所以前句名詞「${r1.jp}」要否定，用「ではありません／じゃありません」。`,
      };
    }

    case 'c2-time-ni': {
      const ov = pick(OBJECT_VERBS);
      if (seq % 2 === 0) {
        const st = pick(SPECIFIC_TIMES);
        return {
          id, chapterOrder, conceptId, conceptLabel,
          prompt: `填入正確助詞：${st.jp}（　）${ov.obj}を${ov.mashita}。`,
          meaningHint: `喺${st.cn}${ov.vCn}咗${ov.objCn}。`,
          choices: ['に', 'を', 'の', '（唔使加助詞）'], answerIndex: 0,
          expectedKana: `${st.jp}に${ov.obj}を${ov.mashita}`,
          audioText: `${st.jp}に${ov.obj}を${ov.mashita}`,
          explanation: `「${st.jp}（${st.cn}）」屬於具體時間點／星期，後面必須加時間助詞「に」。`,
        };
      }
      const rt = pick(RELATIVE_TIMES);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確助詞：${rt.jp}（　）${ov.obj}を${ov.masu}。`,
        meaningHint: `${rt.cn}${ov.vCn}${ov.objCn}。`,
        choices: ['（唔使加 に）', 'に', 'を', 'の'], answerIndex: 0,
        expectedKana: `${rt.jp}${ov.obj}を${ov.masu}`,
        audioText: `${rt.jp}${ov.obj}を${ov.masu}`,
        explanation: `「${rt.jp}（${rt.cn}）」係相對時間詞，後面絕對唔使加「に」！`,
      };
    }

    case 'c2-kara-made': {
      const [t1, t2] = pickTwoDistinct(SPECIFIC_TIMES.slice(0, 6));
      if (seq % 2 === 0) {
        return {
          id, chapterOrder, conceptId, conceptLabel,
          prompt: `填入正確助詞：べんきょうは${t1.jp}（　）${t2.jp}までです。`,
          meaningHint: `溫書由${t1.cn}到${t2.cn}。`,
          choices: ['から', 'まで', 'に', 'を'], answerIndex: 0,
          expectedKana: `べんきょうは${t1.jp}から${t2.jp}までです`,
          audioText: `べんきょうは${t1.jp}から${t2.jp}までです`,
          explanation: '表示時間起點「由…開始」用「から」。',
        };
      }
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確助詞：しごとは${t1.jp}から${t2.jp}（　）です。`,
        meaningHint: `返工由${t1.cn}到${t2.cn}。`,
        choices: ['まで', 'から', 'に', 'を'], answerIndex: 0,
        expectedKana: `しごとは${t1.jp}から${t2.jp}までです`,
        audioText: `しごとは${t1.jp}から${t2.jp}までです`,
        explanation: '表示時間終點「到…為止」用「まで」。',
      };
    }

    case 'c3-aru-iru': {
      const pl = pick(PLACES);
      if (seq % 2 === 0) {
        const t = pick(THINGS);
        return {
          id, chapterOrder, conceptId, conceptLabel,
          prompt: `填入正確存在動詞：${pl.jp}に${t.jp}が（　）。`,
          meaningHint: `${pl.cn}入面有${t.cn}。`,
          choices: ['あります', 'います', 'いきます', 'します'], answerIndex: 0,
          expectedKana: `${pl.jp}に${t.jp}があります`,
          audioText: `${pl.jp}に${t.jp}があります`,
          explanation: `「${t.jp}（${t.cn}）」係無生命物件，存在動詞用「あります」。`,
        };
      }
      const a = pick(ANIMALS_PEOPLE);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確存在動詞：${pl.jp}に${a.jp}が（　）。`,
        meaningHint: `${pl.cn}入面有${a.cn}。`,
        choices: ['います', 'あります', 'きます', 'します'], answerIndex: 0,
        expectedKana: `${pl.jp}に${a.jp}がいます`,
        audioText: `${pl.jp}に${a.jp}がいます`,
        explanation: `「${a.jp}（${a.cn}）」係人或動物（有生命），存在動詞用「います」。`,
      };
    }

    case 'c3-ni-vs-de': {
      const pl = pick(PLACES);
      if (seq % 2 === 0) {
        const ov = pick(OBJECT_VERBS);
        return {
          id, chapterOrder, conceptId, conceptLabel,
          prompt: `填入正確地點助詞：${pl.jp}（　）${ov.obj}を${ov.masu}。`,
          meaningHint: `喺${pl.cn}${ov.vCn}${ov.objCn}。`,
          choices: ['で', 'に', 'へ', 'を'], answerIndex: 0,
          expectedKana: `${pl.jp}で${ov.obj}を${ov.masu}`,
          audioText: `${pl.jp}で${ov.obj}を${ov.masu}`,
          explanation: `「${ov.masu}」係動態動作，動作發生嘅地點一定要用助詞「で」！`,
        };
      }
      const a = pick(ANIMALS_PEOPLE);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確地點助詞：${pl.jp}（　）${a.jp}がいます。`,
        meaningHint: `${pl.cn}入面有${a.cn}。`,
        choices: ['に', 'で', 'を', 'へ'], answerIndex: 0,
        expectedKana: `${pl.jp}に${a.jp}がいます`,
        audioText: `${pl.jp}に${a.jp}がいます`,
        explanation: '存在動詞（あります／います）嘅靜態位置用助詞「に」，唔用「で」！',
      };
    }

    case 'c3-transport-dir': {
      const tr = pick(TRANSPORTS);
      const pl = pick(PLACES);
      if (seq % 2 === 0) {
        return {
          id, chapterOrder, conceptId, conceptLabel,
          prompt: `填入正確助詞：${tr.jp}（　）${pl.jp}へいきます。`,
          meaningHint: `搭${tr.cn}去${pl.cn}。`,
          choices: ['で', 'に', 'を', 'の'], answerIndex: 0,
          expectedKana: `${tr.jp}で${pl.jp}へいきます`,
          audioText: `${tr.jp}で${pl.jp}へいきます`,
          explanation: `乘搭交通工具（「搭${tr.cn}」）用助詞「で」。`,
        };
      }
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確助詞：${tr.jp}で${pl.jp}（　）いきます。`,
        meaningHint: `搭${tr.cn}去${pl.cn}。`,
        choices: ['へ', 'で', 'を', 'の'], answerIndex: 0,
        expectedKana: `${tr.jp}で${pl.jp}へいきます`,
        audioText: `${tr.jp}で${pl.jp}へいきます`,
        explanation: '移動動詞（行く・来る・帰る）嘅方向用「へ（讀做 e）」。',
      };
    }

    case 'c4-iadj-neg': {
      const adj = pick(I_ADJS);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確否定形：これはあまり（　）です。`,
        meaningHint: `呢個唔算好${adj.cn}（${adj.base}）。`,
        choices: [`${adj.stem}くない`, `${adj.base}じゃない`, `${adj.stem}ない`, `${adj.base}くない`],
        answerIndex: 0,
        expectedKana: `${adj.stem}くないです`,
        audioText: `これはあまり${adj.stem}くないです`,
        explanation: `い形容詞「${adj.base}」否定要去尾字「い」加「くない」→ ${adj.stem}くないです。`,
      };
    }

    case 'c4-iadj-past': {
      const adj = pick(I_ADJS);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確過去形：きのうはとても（　）です。`,
        meaningHint: `尋日好${adj.cn}（${adj.base}）。`,
        choices: [`${adj.stem}かった`, `${adj.base}でした`, `${adj.stem}くない`, `${adj.base}かった`],
        answerIndex: 0,
        expectedKana: `${adj.stem}かったです`,
        audioText: `きのうはとても${adj.stem}かったです`,
        explanation: `い形容詞「${adj.base}」過去肯定要去「い」加「かった」→ ${adj.stem}かったです。`,
      };
    }

    case 'c4-iadj-mod': {
      const adj = pick(I_ADJS.slice(0, 6));
      const t = pick(THINGS);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確修飾形式：それは（　）${t.jp}ですね。`,
        meaningHint: `嗰個係${adj.cn}嘅${t.cn}。`,
        choices: [adj.base, `${adj.base}な`, `${adj.stem}な`, `${adj.base}の`],
        answerIndex: 0,
        expectedKana: `${adj.base}${t.jp}`,
        audioText: `それは${adj.base}${t.jp}ですね`,
        explanation: `い形容詞「${adj.base}」直接修飾名詞「${t.jp}」，唔使加「な」或「の」！`,
      };
    }

    case 'c5-na-mod': {
      const na = pick(NA_ADJS);
      const pl = pick(PLACES);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確修飾形式：ここは（　）${pl.jp}です。`,
        meaningHint: `呢度係好${na.cn}嘅${pl.cn}。`,
        choices: [`${na.base}な`, na.base, `${na.base}の`, `${na.base}い`],
        answerIndex: 0,
        expectedKana: `${na.base}な${pl.jp}`,
        audioText: `ここは${na.base}な${pl.jp}です`,
        explanation: `「${na.base}」係な形容詞，修飾名詞「${pl.jp}」時中間一定要加「な」！`,
      };
    }

    case 'c5-na-neg-past': {
      const na = pick(NA_ADJS);
      if (seq % 2 === 0) {
        return {
          id, chapterOrder, conceptId, conceptLabel,
          prompt: `填入正確否定形：ここはあまり（　）。`,
          meaningHint: `呢度唔算好${na.cn}（${na.base}）。`,
          choices: [`${na.base}じゃありません`, `${na.base}くないです`, `${na.base}なじゃありません`, `${na.base}ません`],
          answerIndex: 0,
          expectedKana: `${na.base}じゃありません`,
          audioText: `ここはあまり${na.base}じゃありません`,
          explanation: `な形容詞「${na.base}」禮貌否定用「じゃありません／じゃないです」，唔可以用「くない」！`,
        };
      }
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確過去形：きのうはとても（　）。`,
        meaningHint: `尋日好${na.cn}（${na.base}）。`,
        choices: [`${na.base}でした`, `${na.base}かったです`, `${na.base}なでした`, `${na.base}くないです`],
        answerIndex: 0,
        expectedKana: `${na.base}でした`,
        audioText: `きのうはとても${na.base}でした`,
        explanation: `な形容詞禮貌過去肯定用「${na.base}でした」。`,
      };
    }

    case 'c8-te-kudasai': {
      const ov = pick(OBJECT_VERBS);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確請求形：${ov.obj}を（　）ください。`,
        meaningHint: `唔該${ov.vCn}${ov.objCn}（${ov.dict}）。`,
        choices: [ov.te, ov.dict, ov.ta, ov.masu],
        answerIndex: 0,
        expectedKana: `${ov.te}ください`,
        audioText: `${ov.obj}を${ov.te}ください`,
        explanation: `「〜てください」前面接動詞て形（${ov.dict} → ${ov.te}ください）。`,
      };
    }

    case 'c8-te-iru': {
      const p = pick(PEOPLE);
      const ov = pick(OBJECT_VERBS);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確進行形：${p.jp}はいま、${ov.obj}を（　）。`,
        meaningHint: `${p.cn}而家${ov.vCn}緊${ov.objCn}。`,
        choices: [`${ov.te}います`, ov.masu, `${ov.dict}います`, `${ov.ta}います`],
        answerIndex: 0,
        expectedKana: `${ov.te}います`,
        audioText: `${p.jp}はいま${ov.obj}を${ov.te}います`,
        explanation: `表示正在進行中（「いま…」）用「V-ています」（${ov.te}います）。`,
      };
    }

    case 'c9-naide': {
      const ov = pick(OBJECT_VERBS);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確否定請求形：ここで${ov.obj}を（　）ください。`,
        meaningHint: `請唔好喺度${ov.vCn}${ov.objCn}（${ov.dict}）。`,
        choices: [`${ov.nai}で`, `${ov.te}ないで`, `${ov.dict}ないで`, `${ov.masen}で`],
        answerIndex: 0,
        expectedKana: `${ov.nai}でください`,
        audioText: `ここで${ov.obj}を${ov.nai}でください`,
        explanation: `否定請求用「V-ない形 + でください」（${ov.dict} → ${ov.nai}でください）。`,
      };
    }

    case 'c9-takoto': {
      const ov = pick(OBJECT_VERBS);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確經驗形：${ov.obj}を（　）ことがありますか。`,
        meaningHint: `你曾經${ov.vCn}過${ov.objCn}未？`,
        choices: [ov.ta, ov.dict, ov.te, ov.masu],
        answerIndex: 0,
        expectedKana: `${ov.ta}ことがありますか`,
        audioText: `${ov.obj}を${ov.ta}ことがありますか`,
        explanation: `表達曾經做過某事用「V-た形 + ことがあります」（${ov.ta}ことがありますか）。`,
      };
    }

    case 'c11-maeni-tekara': {
      const [ov1, ov2] = pickTwoDistinct(OBJECT_VERBS);
      if (seq % 2 === 0) {
        return {
          id, chapterOrder, conceptId, conceptLabel,
          prompt: `填入正確動詞形：${ov1.obj}を（　）まえに、${ov2.obj}を${ov2.masu}。`,
          meaningHint: `${ov1.vCn}${ov1.objCn}之前，先${ov2.vCn}${ov2.objCn}。`,
          choices: [ov1.dict, ov1.ta, ov1.te, ov1.masu],
          answerIndex: 0,
          expectedKana: `${ov1.dict}まえに`,
          audioText: `${ov1.obj}を${ov1.dict}まえに${ov2.obj}を${ov2.masu}`,
          explanation: `「前に」前面永遠用【辭書形】（${ov1.dict}前に）！`,
        };
      }
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確動詞形：${ov1.obj}を（　）から、${ov2.obj}を${ov2.masu}。`,
        meaningHint: `${ov1.vCn}完${ov1.objCn}之後，先${ov2.vCn}${ov2.objCn}。`,
        choices: [ov1.te, ov1.dict, ov1.ta, ov1.masu],
        answerIndex: 0,
        expectedKana: `${ov1.te}から`,
        audioText: `${ov1.obj}を${ov1.te}から${ov2.obj}を${ov2.masu}`,
        explanation: `「〜てから」前面接て形（${ov1.te}から）。`,
      };
    }

    case 'c11-noga': {
      const ov = pick(OBJECT_VERBS);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確形式：わたしは${ov.obj}を（　）のがすきです。`,
        meaningHint: `我鍾意${ov.vCn}${ov.objCn}。`,
        choices: [ov.dict, ov.te, ov.ta, ov.masu],
        answerIndex: 0,
        expectedKana: `${ov.dict}のがすきです`,
        audioText: `わたしは${ov.obj}を${ov.dict}のがすきです`,
        explanation: `動作名詞化用「V-辞書形 + のが好きです」（${ov.dict}のが好きです）。`,
      };
    }

    case 'c21-toki-nagara': {
      const [ov1, ov2] = pickTwoDistinct(OBJECT_VERBS);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確動詞形：${ov1.obj}を（　）ながら、${ov2.obj}を${ov2.masu}。`,
        meaningHint: `一邊${ov1.vCn}${ov1.objCn}，一邊${ov2.vCn}${ov2.objCn}。`,
        choices: [ov1.stem, ov1.dict, ov1.te, ov1.ta],
        answerIndex: 0,
        expectedKana: `${ov1.stem}ながら`,
        audioText: `${ov1.obj}を${ov1.stem}ながら${ov2.obj}を${ov2.masu}`,
        explanation: `「〜ながら」前面必須接動詞ます形詞幹（${ov1.masu} → ${ov1.stem}ながら）！`,
      };
    }

    case 'c22-sugiru': {
      const adj = pick(I_ADJS);
      return {
        id, chapterOrder, conceptId, conceptLabel,
        prompt: `填入正確過度形：これは（　）すぎます。`,
        meaningHint: `呢個太${adj.cn}喇（${adj.base}）。`,
        choices: [adj.stem, adj.base, `${adj.stem}く`, `${adj.stem}かった`],
        answerIndex: 0,
        expectedKana: `${adj.stem}すぎます`,
        audioText: `これは${adj.stem}すぎます`,
        explanation: `い形容詞接「すぎる」要去尾字「い」（${adj.base} → ${adj.stem}すぎます）！`,
      };
    }

    default:
      return null;
  }
}
