import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { hasVietnameseVoice, pickVoice, setMuted, speak, toSpeech, unlockSpeech } from './speech';

const voice = (name: string, lang: string) => ({ name, lang, default: false, localService: true, voiceURI: name }) as SpeechSynthesisVoice;

class FakeUtterance {
  text: string;
  voice: SpeechSynthesisVoice | null = null;
  lang = '';
  rate = 1;
  volume = 1;
  constructor(text: string) { this.text = text; }
}

function installSynth(voices: SpeechSynthesisVoice[]) {
  const synth = { speak: vi.fn(), cancel: vi.fn(), getVoices: () => voices };
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  return synth;
}

describe('speech', () => {
  beforeEach(() => setMuted(false));
  afterEach(() => vi.unstubAllGlobals());

  it('prefers the Vietnamese Linh voice', () => {
    const linh = voice('Linh', 'vi-VN');
    expect(pickVoice([voice('Samantha', 'en-US'), voice('Other', 'vi-VN'), linh])).toBe(linh);
    expect(pickVoice([voice('Samantha', 'en-US'), voice('Viet', 'vi')])?.name).toBe('Viet');
    expect(pickVoice([voice('Samantha', 'en-US')])).toBeNull();
  });
  it('lower-cases text so colour names are read as words', () => {
    expect(toSpeech('Trên: VÀNG')).toBe('trên: vàng');
  });
  it('does nothing, without throwing, when speech is unavailable', () => {
    vi.stubGlobal('speechSynthesis', undefined);
    expect(() => { unlockSpeech(); speak('Mặt phải đi lên'); }).not.toThrow();
    expect(hasVietnameseVoice()).toBe(false);
  });
  it('stays silent without a Vietnamese voice', () => {
    const synth = installSynth([voice('Samantha', 'en-US')]);
    speak('Mặt phải đi lên');
    expect(synth.speak).not.toHaveBeenCalled();
  });
  it('speaks with the Vietnamese voice, cancelling what was playing', () => {
    const synth = installSynth([voice('Linh', 'vi-VN')]);
    speak('Mặt phải đi lên');
    expect(synth.cancel).toHaveBeenCalled();
    const u = synth.speak.mock.calls[0][0] as FakeUtterance;
    expect(u.text).toBe('mặt phải đi lên');
    expect(u.voice?.name).toBe('Linh');
    expect(u.rate).toBe(0.9);
  });
  it('stays silent when muted', () => {
    const synth = installSynth([voice('Linh', 'vi-VN')]);
    setMuted(true);
    speak('Mặt phải đi lên');
    expect(synth.speak).not.toHaveBeenCalled();
  });
});
