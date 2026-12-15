import { isMuted } from './settings';

let ctx: AudioContext | null = null;

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.12, slideTo?: number) {
  if (isMuted()) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime + start;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** Tiny synthesized sound effects — no audio files needed. */
export const sfx = {
  pop: () => tone(520, 0, 0.12, 'sine', 0.15, 880),
  flip: () => tone(380, 0, 0.1, 'triangle', 0.1, 620),
  correct: () => {
    tone(523.25, 0, 0.15, 'triangle');
    tone(659.25, 0.1, 0.15, 'triangle');
    tone(783.99, 0.2, 0.3, 'triangle');
  },
  wrong: () => tone(300, 0, 0.3, 'triangle', 0.12, 140),
  win: () =>
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
      tone(f, i * 0.12, i === 5 ? 0.5 : 0.18, 'triangle', 0.12),
    ),
};
