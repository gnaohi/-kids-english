import { isMuted } from './settings';

let cached: SpeechSynthesisVoice | null = null;
const PREFERRED = ['Samantha', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Karen', 'Tessa', 'Moira'];

function pickVoice() {
  if (cached) return cached;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  for (const name of PREFERRED) {
    const v = voices.find((v) => v.name.includes(name) && v.lang.startsWith('en'));
    if (v) return (cached = v);
  }
  cached = voices.find((v) => v.lang === 'en-US') ?? voices.find((v) => v.lang.startsWith('en')) ?? null;
  return cached;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cached = null;
    pickVoice();
  };
}

/** Read English text aloud with a slow, friendly voice (Web Speech API). */
export function speak(text: string, rate = 0.85) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || isMuted()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = rate;
  u.pitch = 1.15;
  const v = pickVoice();
  if (v) u.voice = v;
  synth.speak(u);
}
