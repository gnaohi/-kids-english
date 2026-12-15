/* Speech recognition (Web Speech API) — Chrome, Edge, Safari 14.5+. */

type Rec = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (e: { error?: string }) => void;
  onend: () => void;
  start(): void;
  abort(): void;
};
type RecCtor = new () => Rec;

const ctor = (): RecCtor | undefined => {
  if (typeof window === 'undefined') return undefined;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export const canRecognize = () => !!ctor();

/** Listen for one short phrase. Returns a function that cancels listening. */
export function listenOnce(cb: { onResult(alts: string[]): void; onError(code: string): void; onEnd(): void }) {
  const C = ctor();
  if (!C) {
    cb.onError('unsupported');
    return () => {};
  }
  const r = new C();
  r.lang = 'en-US';
  r.interimResults = false;
  r.maxAlternatives = 5;
  r.continuous = false;
  r.onresult = (e) => {
    const res = e.results[0];
    const alts: string[] = [];
    for (let i = 0; i < res.length; i++) alts.push(res[i].transcript);
    cb.onResult(alts);
  };
  r.onerror = (e) => cb.onError(e.error || 'error');
  r.onend = () => cb.onEnd();
  window.speechSynthesis?.cancel();
  r.start();
  return () => {
    try {
      r.abort();
    } catch {
      /* already stopped */
    }
  };
}

const DIGITS: Record<string, string> = { '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten' };
const SOUNDS_LIKE: Record<string, string[]> = {
  two: ['to', 'too'], four: ['for'], eight: ['ate'], one: ['won'], eye: ['i', 'aye'], sun: ['son'],
  red: ['read'], pear: ['pair'], blue: ['blew'], see: ['sea'], ear: ['year', 'here'],
};

const norm = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean).map((w) => DIGITS[w] ?? w).join(' ');

function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Lenient check that a child said the target word (kids' speech is hard to recognise). */
export function heardIt(alts: string[], target: string) {
  const t = norm(target);
  const ok = [t, ...(SOUNDS_LIKE[t] ?? [])];
  const slack = t.length >= 6 ? 2 : 1;
  return alts.some((a) => {
    const n = norm(a);
    if (ok.some((o) => ` ${n} `.includes(` ${o} `))) return true;
    return lev(n, t) <= slack || n.split(' ').some((w) => lev(w, t) <= slack);
  });
}
