import { JLPTLevel, PartOfSpeech, VocabItem } from '../types';
import { conjugateWord } from '../utils/conjugationEngine';

/**
 * Compact tuple: [kanji, hiragana, cantoneseMeaning, pos, unitId, category]
 */
export type CompactVocabTuple = [
  kanji: string,
  hiragana: string,
  meaning: string,
  pos: PartOfSpeech,
  unitId: string,
  category: string,
];

function generateExample(
  kanji: string,
  hiragana: string,
  meaning: string,
  pos: PartOfSpeech
) {
  const shortMeaning = meaning.split('；')[0].split('（')[0];

  if (pos === 'godan' || pos === 'ichidan' || pos === 'irregular') {
    const masu = conjugateWord({ kanji, hiragana, pos }, 'masu');
    const mk = masu?.fullKanji ?? kanji;
    const mh = masu?.fullKana ?? hiragana;
    return {
      kanji: `よく「${mk}」。`,
      hiragana: `よく「${mh}」。`,
      cantonese: `經常會「${shortMeaning}」。`,
    };
  }

  if (pos === 'i-adj') {
    return {
      kanji: `これはとても${kanji}です。`,
      hiragana: `これはとても${hiragana}です。`,
      cantonese: `呢個好${shortMeaning}。`,
    };
  }

  if (pos === 'na-adj') {
    return {
      kanji: `それはとても${kanji}ですね。`,
      hiragana: `それはとても${hiragana}ですね。`,
      cantonese: `嗰個真係好${shortMeaning}喎。`,
    };
  }

  if (pos === 'adverb') {
    return {
      kanji: `${kanji}お願いします。`,
      hiragana: `${hiragana}おねがいします。`,
      cantonese: `唔該${shortMeaning}（常用副詞）。`,
    };
  }

  if (pos === 'expression') {
    return {
      kanji: `「${kanji}」と言います。`,
      hiragana: `「${hiragana}」といいます。`,
      cantonese: `日文會講「${shortMeaning}」。`,
    };
  }

  return {
    kanji: `これは${kanji}です。`,
    hiragana: `これは${hiragana}です。`,
    cantonese: `呢個係${shortMeaning}。`,
  };
}

export function hydrateLexicon(
  level: JLPTLevel,
  tuples: CompactVocabTuple[],
  existingItems: VocabItem[]
): VocabItem[] {
  const seen = new Set(existingItems.map((i) => `${i.kanji}::${i.hiragana}`));
  const result: VocabItem[] = [...existingItems];

  tuples.forEach(([kanji, hiragana, meaning, pos, unitId, category], idx) => {
    const key = `${kanji}::${hiragana}`;
    if (seen.has(key)) return;
    seen.add(key);

    result.push({
      id: `${level.toLowerCase()}-lex-${idx + 1}`,
      unitId,
      level,
      kanji,
      hiragana,
      meaning,
      pos,
      category,
      example: generateExample(kanji, hiragana, meaning, pos),
    });
  });

  return result;
}
