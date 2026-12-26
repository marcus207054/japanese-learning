/**
 * Zero-cost Japanese Audio Engine using the browser's Web Speech API (ja-JP).
 */

let cachedJapaneseVoice: SpeechSynthesisVoice | null = null;

function pickJapaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  if (cachedJapaneseVoice) return cachedJapaneseVoice;

  const voices = window.speechSynthesis.getVoices();
  const jpVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ja'));
  if (jpVoices.length === 0) return null;

  // Prefer natural Google / Microsoft Japanese voices if available
  cachedJapaneseVoice =
    jpVoices.find((v) => /google|kyoko|haruka|nanami|ayumi|o-ren/i.test(v.name)) ||
    jpVoices[0];
  return cachedJapaneseVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedJapaneseVoice = null;
    pickJapaneseVoice();
  };
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakJapanese(
  text: string,
  rate: 0.75 | 1.0 = 1.0,
  onEnd?: () => void
): void {
  if (!isSpeechSupported() || !text.trim()) {
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.rate = rate;
  const voice = pickJapaneseVoice();
  if (voice) utterance.voice = voice;

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
}

/**
 * Play multi-line dialogue scripts sequentially (for JLPT Listening).
 */
export function speakDialogue(
  lines: string[],
  rate: 0.75 | 1.0 = 1.0,
  onEnd?: () => void
): void {
  if (!isSpeechSupported() || lines.length === 0) {
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const voice = pickJapaneseVoice();

  let index = 0;
  const playNext = () => {
    if (index >= lines.length) {
      onEnd?.();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(lines[index]);
    utterance.lang = 'ja-JP';
    utterance.rate = rate;
    utterance.pitch = index % 2 === 0 ? 1.0 : 1.12;
    if (voice) utterance.voice = voice;
    utterance.onend = () => {
      index += 1;
      setTimeout(playNext, 350);
    };
    utterance.onerror = () => {
      onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
  };

  playNext();
}
