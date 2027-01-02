/**
 * Zero-cost Japanese Audio Engine using the browser's Web Speech API (ja-JP),
 * hardened for iOS Safari, iOS PWA Standalone mode, and Android Chrome.
 */

let cachedJapaneseVoice: SpeechSynthesisVoice | null = null;
let mobileUnlocked = false;
// Keep strong references to active utterances so mobile Safari/Chrome don't GC them mid-speech
const activeUtterances = new Set<SpeechSynthesisUtterance>();

function pickJapaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return cachedJapaneseVoice;

  const jpVoices = voices.filter((v) => {
    const lang = (v.lang || '').toLowerCase().replace('_', '-');
    return lang === 'ja' || lang.startsWith('ja-');
  });
  if (jpVoices.length === 0) return null;

  // Prefer on-device localService voices on mobile (more reliable than remote voices)
  const preferred =
    jpVoices.find((v) => v.localService && /kyoko|o-ren|hattori|haruka|nanami|ayumi|google/i.test(v.name)) ||
    jpVoices.find((v) => /google|kyoko|o-ren|haruka|nanami|ayumi/i.test(v.name)) ||
    jpVoices.find((v) => v.localService) ||
    jpVoices[0];

  cachedJapaneseVoice = preferred;
  return cachedJapaneseVoice;
}

function attachMobileUnlockListener(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const unlock = () => {
    if (mobileUnlocked) return;
    mobileUnlocked = true;
    try {
      window.speechSynthesis.getVoices();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      // Speak an empty silent utterance inside the first user gesture to unlock iOS/Android TTS
      const warm = new SpeechSynthesisUtterance('');
      warm.lang = 'ja-JP';
      warm.volume = 0;
      window.speechSynthesis.speak(warm);
    } catch {
      // ignore
    }
    window.removeEventListener('touchstart', unlock, true);
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('click', unlock, true);
  };

  window.addEventListener('touchstart', unlock, { capture: true, passive: true });
  window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  window.addEventListener('click', unlock, { capture: true, passive: true });
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedJapaneseVoice = null;
    pickJapaneseVoice();
  };
  pickJapaneseVoice();
  attachMobileUnlockListener();
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    activeUtterances.clear();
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

  const synth = window.speechSynthesis;
  const needsCancel = synth.speaking || synth.pending;

  const doSpeak = () => {
    try {
      if (synth.paused) synth.resume();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = rate;
      utterance.volume = 1.0;

      const voice = pickJapaneseVoice();
      if (voice) utterance.voice = voice;

      activeUtterances.add(utterance);
      const cleanup = () => {
        activeUtterances.delete(utterance);
        onEnd?.();
      };
      utterance.onend = cleanup;
      utterance.onerror = cleanup;

      synth.speak(utterance);
      // Mobile Chrome/Safari quirk: occasionally stays paused right after speak()
      if (synth.paused) synth.resume();
    } catch {
      onEnd?.();
    }
  };

  if (needsCancel) {
    activeUtterances.clear();
    synth.cancel();
    // Short 40ms gap prevents iOS Safari / Android Chrome from swallowing the next speak() call
    window.setTimeout(doSpeak, 40);
  } else {
    doSpeak();
  }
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

  const synth = window.speechSynthesis;
  const needsCancel = synth.speaking || synth.pending;
  if (needsCancel) {
    activeUtterances.clear();
    synth.cancel();
  }

  const voice = pickJapaneseVoice();
  let index = 0;

  const playNext = () => {
    if (index >= lines.length) {
      onEnd?.();
      return;
    }
    try {
      if (synth.paused) synth.resume();
      const utterance = new SpeechSynthesisUtterance(lines[index]);
      utterance.lang = 'ja-JP';
      utterance.rate = rate;
      utterance.volume = 1.0;
      utterance.pitch = index % 2 === 0 ? 1.0 : 1.12;
      if (voice) utterance.voice = voice;

      activeUtterances.add(utterance);
      utterance.onend = () => {
        activeUtterances.delete(utterance);
        index += 1;
        window.setTimeout(playNext, 350);
      };
      utterance.onerror = () => {
        activeUtterances.delete(utterance);
        onEnd?.();
      };
      synth.speak(utterance);
      if (synth.paused) synth.resume();
    } catch {
      onEnd?.();
    }
  };

  if (needsCancel) {
    window.setTimeout(playNext, 50);
  } else {
    playNext();
  }
}
