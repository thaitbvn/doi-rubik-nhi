// Tròn's voice: the iPad's built-in Vietnamese speech. Never blocks the lesson; silent when unavailable.
const SETTINGS_KEY = 'drn.settings.v1';

function readMuted(): boolean {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}').muted === true;
  } catch {
    return false;
  }
}

let muted = readMuted();

function synth(): SpeechSynthesis | null {
  try {
    return typeof speechSynthesis === 'undefined' || !speechSynthesis ? null : speechSynthesis;
  } catch {
    return null;
  }
}

export function pickVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const vi = voices.filter(v => v.lang.toLowerCase().replace('_', '-').startsWith('vi'));
  return vi.find(v => /linh/i.test(v.name)) ?? vi.find(v => v.lang.toLowerCase() === 'vi-vn') ?? vi[0] ?? null;
}

/** Safari spells out upper-case words ("VÀNG"), so speak lower case. */
export function toSpeech(text: string): string {
  return text.toLocaleLowerCase('vi');
}

export function hasVietnameseVoice(): boolean {
  const s = synth();
  try {
    return !!s && pickVoice(s.getVoices()) !== null;
  } catch {
    return false;
  }
}

/** Call from the first tap ("Vào sân"): Safari only allows speech after a user gesture. */
export function unlockSpeech(): void {
  const s = synth();
  if (!s || typeof SpeechSynthesisUtterance === 'undefined') return;
  try {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    s.speak(u);
  } catch {
    // ignore
  }
}

export function speak(text: string): void {
  if (muted) return;
  const s = synth();
  if (!s || typeof SpeechSynthesisUtterance === 'undefined') return;
  try {
    const voice = pickVoice(s.getVoices());
    if (!voice) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(toSpeech(text));
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.9;
    s.speak(u);
  } catch {
    // ignore: text on screen is enough
  }
}

export function stopSpeech(): void {
  try {
    synth()?.cancel();
  } catch {
    // ignore
  }
}

export function setMuted(value: boolean): void {
  muted = value;
  if (value) stopSpeech();
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ muted: value }));
  } catch {
    // ignore
  }
}

export function isMuted(): boolean {
  return muted;
}
