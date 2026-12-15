'use client';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { label, questionText, sayText, type Item } from '@/lib/data';
import type { Step } from '@/lib/exercises';
import { canRecognize, heardIt, listenOnce } from '@/lib/listen';
import { sfx } from '@/lib/sound';
import { speak } from '@/lib/speech';
import { shuffle } from '@/lib/utils';
import Illustration, { RIllustration } from '../Illustration';
import WordPop from '../WordPop';

export type Answer = (r: { result: 'correct' | 'wrong' | 'skip'; firstTry?: boolean }) => void;
type P<K extends Step['kind']> = { step: Extract<Step, { kind: K }>; topicId: string; done: boolean; onAnswer: Answer };

type ChoiceState = 'idle' | 'sel' | 'right' | 'wrong' | 'dim' | 'matched';
const RING: Record<ChoiceState, string> = {
  idle: '',
  sel: 'ring-4 ring-sky-400 !bg-sky-50',
  right: 'ring-4 ring-emerald-400 !bg-emerald-50',
  wrong: 'ring-4 ring-orange-300 !bg-orange-50',
  dim: '',
  matched: 'ring-4 ring-emerald-300 !bg-emerald-50',
};

function Choice({
  state,
  onClick,
  children,
  className = '',
  i = 0,
  label: aria,
}: {
  state: ChoiceState;
  onClick: () => void;
  children: ReactNode;
  className?: string;
  i?: number;
  label?: string;
}) {
  const shake = state === 'wrong';
  const pop = state === 'right';
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={aria}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={
        shake
          ? { x: [0, -10, 10, -6, 6, 0], scale: 1, opacity: 1 }
          : pop
            ? { scale: [1, 1.08, 1], opacity: 1 }
            : { x: 0, scale: 1, opacity: state === 'dim' ? 0.45 : state === 'matched' ? 0.6 : 1 }
      }
      transition={shake || pop ? { duration: 0.45 } : { type: 'spring', stiffness: 320, damping: 20, delay: i * 0.06 }}
      whileTap={{ scale: 0.95 }}
      className={`card-chunky relative flex flex-col items-center justify-center gap-1 !rounded-3xl transition-colors ${RING[state]} ${className}`}
    >
      {children}
    </motion.button>
  );
}

/* ---------- 1. New word ---------- */
export function IntroStep({ step }: P<'intro'>) {
  const [tap, setTap] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => speak(sayText(step.word)), 350);
    return () => clearTimeout(t);
  }, [step]);
  return (
    <button
      type="button"
      onClick={() => {
        speak(sayText(step.word));
        setTap((t) => t + 1);
      }}
      className="card-chunky mx-auto flex w-full max-w-sm flex-col items-center px-4 py-5 sm:py-7"
    >
      <span className="rounded-full bg-amber-100 px-3 py-0.5 text-sm font-extrabold text-amber-700">✨ Từ mới</span>
      <motion.div
        key={tap}
        animate={tap ? { rotate: [0, -10, 10, -5, 5, 0], scale: [1, 1.12, 1] } : {}}
        transition={{ duration: 0.6 }}
        className="flex h-[170px] items-center sm:h-[230px]"
      >
        <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}>
          <RIllustration item={step.word} mobile="lg" desktop="xl" />
        </motion.div>
      </motion.div>
      <WordPop word={step.word.word} />
      <span className="mt-1 text-lg font-bold text-slate-500">{step.word.vi}</span>
      <span className="mt-2 text-xs font-bold text-slate-400">👆 Chạm để nghe lại</span>
    </button>
  );
}

/* ---------- 2. Listen and tap the picture ---------- */
export function ListenStep({ step, topicId, done, onAnswer }: P<'listen'>) {
  const [chosen, setChosen] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => speak(questionText(topicId, step.word)), 350);
    return () => clearTimeout(t);
  }, [step, topicId]);
  const choose = (o: Item) => {
    if (done) return;
    setChosen(o.id);
    onAnswer({ result: o.id === step.word.id ? 'correct' : 'wrong' });
  };
  return (
    <div className="mx-auto grid max-w-md grid-cols-2 gap-3 sm:gap-4">
      {step.options.map((o, i) => {
        const state: ChoiceState = !done ? 'idle' : o.id === step.word.id ? 'right' : o.id === chosen ? 'wrong' : 'dim';
        return (
          <Choice key={o.id} i={i} state={state} onClick={() => choose(o)} className="aspect-square sm:aspect-[5/4]" label={`Lựa chọn ${i + 1}`}>
            <RIllustration item={o} mobile="md" desktop="lg" />
            {(state === 'right' || state === 'wrong') && <span className="font-display text-lg font-extrabold text-slate-600">{label(o)}</span>}
          </Choice>
        );
      })}
    </div>
  );
}

/* ---------- 3. See the picture, tap the word ---------- */
export function PickStep({ step, done, onAnswer }: P<'pick'>) {
  const [chosen, setChosen] = useState<string | null>(null);
  const choose = (o: Item) => {
    if (done) return;
    setChosen(o.id);
    onAnswer({ result: o.id === step.word.id ? 'correct' : 'wrong' });
  };
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5">
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
        className="card-chunky flex h-[180px] w-[180px] items-center justify-center sm:h-[210px] sm:w-[210px]"
      >
        <Illustration item={step.word} size="lg" />
      </motion.div>
      <div className="grid w-full gap-3">
        {step.options.map((o, i) => {
          const state: ChoiceState = !done ? 'idle' : o.id === step.word.id ? 'right' : o.id === chosen ? 'wrong' : 'dim';
          return (
            <Choice key={o.id} i={i} state={state} onClick={() => choose(o)} className="py-3.5">
              <span className="font-display text-3xl font-extrabold text-slate-700">{o.word}</span>
            </Choice>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- 4. Match pictures with words ---------- */
export function MatchStep({ step, done, onAnswer }: P<'match'>) {
  const pics = useMemo(() => shuffle(step.words), [step]);
  const words = useMemo(() => shuffle(step.words), [step]);
  const [selPic, setSelPic] = useState<string | null>(null);
  const [selWord, setSelWord] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [bad, setBad] = useState<string[]>([]);
  const mistakes = useRef(0);

  useEffect(() => {
    if (!selPic || !selWord) return;
    if (selPic === selWord) {
      const m = [...matched, selPic];
      setMatched(m);
      setSelPic(null);
      setSelWord(null);
      sfx.pop();
      if (m.length === step.words.length) onAnswer({ result: 'correct', firstTry: mistakes.current === 0 });
      return;
    }
    mistakes.current++;
    sfx.wrong();
    setBad([`p:${selPic}`, `w:${selWord}`]);
    const t = setTimeout(() => {
      setBad([]);
      setSelPic(null);
      setSelWord(null);
    }, 650);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selPic, selWord]);

  const stateOf = (id: string, side: 'p' | 'w', sel: string | null): ChoiceState =>
    matched.includes(id) ? 'matched' : bad.includes(`${side}:${id}`) ? 'wrong' : sel === id ? 'sel' : 'idle';

  return (
    <div className="mx-auto grid max-w-lg grid-cols-2 gap-3 sm:gap-4">
      <div className="grid gap-3">
        {pics.map((w, i) => (
          <Choice
            key={w.id}
            i={i}
            state={stateOf(w.id, 'p', selPic)}
            onClick={() => !done && !matched.includes(w.id) && !bad.length && setSelPic(w.id)}
            className="h-[84px] sm:h-[100px]"
            label={`Hình ${i + 1}`}
          >
            <Illustration item={w} px={64} />
          </Choice>
        ))}
      </div>
      <div className="grid gap-3">
        {words.map((w, i) => (
          <Choice
            key={w.id}
            i={i + 4}
            state={stateOf(w.id, 'w', selWord)}
            onClick={() => {
              if (done || matched.includes(w.id) || bad.length) return;
              speak(w.word);
              setSelWord(w.id);
            }}
            className="h-[84px] px-2 sm:h-[100px]"
          >
            <span className={`font-display font-extrabold text-slate-700 ${w.word.length > 7 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'}`}>{w.word}</span>
          </Choice>
        ))}
      </div>
    </div>
  );
}

/* ---------- 5. Say the word ---------- */
export function SpeakStep({ step, done, onAnswer }: P<'speak'>) {
  const target = step.word.word;
  const [phase, setPhase] = useState<'idle' | 'listening' | 'retry' | 'unsupported'>('idle');
  const [heard, setHeard] = useState('');
  const tries = useRef(0);
  const stop = useRef<() => void>();

  useEffect(() => {
    if (!canRecognize()) setPhase('unsupported');
    const t = setTimeout(() => speak(target), 400);
    return () => {
      clearTimeout(t);
      stop.current?.();
    };
  }, [target]);

  const start = () => {
    if (done || phase === 'listening') return;
    setPhase('listening');
    setHeard('');
    stop.current = listenOnce({
      onResult: (alts) => {
        setHeard(alts[0] ?? '');
        if (heardIt(alts, target)) {
          setPhase('idle');
          onAnswer({ result: 'correct', firstTry: tries.current === 0 });
        } else if (++tries.current >= 2) {
          setPhase('idle');
          onAnswer({ result: 'wrong' });
        } else setPhase('retry');
      },
      onError: (code) => setPhase(code === 'not-allowed' || code === 'service-not-allowed' || code === 'unsupported' ? 'unsupported' : 'retry'),
      onEnd: () => setPhase((p) => (p === 'listening' ? 'retry' : p)),
    });
  };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center">
      <div className="card-chunky flex w-full flex-col items-center px-4 py-5">
        <Illustration item={step.word} size="lg" />
        <WordPop word={target} className="text-5xl" />
        <button type="button" onClick={() => speak(target)} className="mt-2 rounded-full bg-sky-100 px-4 py-1.5 font-bold text-sky-700">
          🔊 Nghe mẫu
        </button>
      </div>

      {phase === 'unsupported' ? (
        <div className="mt-6 text-center">
          <p className="font-bold text-slate-600">
            Trình duyệt này chưa nghe được giọng nói. Bé hãy nói to <b className="text-violet-600">“{target}”</b> rồi bấm nút nhé!
          </p>
          <button
            type="button"
            onClick={() => !done && onAnswer({ result: 'skip' })}
            className="chunky mt-4 rounded-2xl bg-violet-500 px-6 py-3 font-display text-xl font-extrabold text-white"
          >
            ✓ Bé đã nói xong
          </button>
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center">
          <motion.button
            type="button"
            onClick={start}
            whileTap={{ scale: 0.9 }}
            className="chunky relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-pink-500"
            aria-label="Bấm để nói"
          >
            {phase === 'listening' && (
              <motion.span
                className="absolute inset-0 rounded-full border-4 border-pink-400"
                animate={{ scale: [1, 1.5], opacity: [0.8, 0] }}
                transition={{ repeat: Infinity, duration: 1 }}
              />
            )}
            <svg width="40" height="40" viewBox="0 0 24 24" fill="white" aria-hidden>
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M6 11a6 6 0 0 0 12 0" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M12 17v3" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </motion.button>
          <p className="mt-3 min-h-[3rem] max-w-xs text-center font-bold text-slate-500">
            {phase === 'listening'
              ? 'Tớ đang nghe… 👂'
              : phase === 'retry'
                ? heard
                  ? `Tớ nghe là “${heard}”. Bé thử lại nhé!`
                  : 'Tớ chưa nghe rõ, bé nói to lại nhé!'
                : 'Bấm vào micro rồi nói to nhé 🎤'}
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------- 6. Spell with letter tiles ---------- */
export function SpellStep({ step, done, onAnswer }: P<'spell'>) {
  const target = step.word.word.toLowerCase();
  const [slots, setSlots] = useState<(number | null)[]>(() => Array(target.length).fill(null));
  const used = new Set(slots.filter((x): x is number => x !== null));

  useEffect(() => {
    const t = setTimeout(() => speak(step.word.word), 400);
    return () => clearTimeout(t);
  }, [step]);

  const place = (ti: number) => {
    if (done || used.has(ti)) return;
    const i = slots.indexOf(null);
    if (i < 0) return;
    sfx.pop();
    const next = [...slots];
    next[i] = ti;
    setSlots(next);
    if (!next.includes(null)) onAnswer({ result: next.map((k) => step.tiles[k!]).join('') === target ? 'correct' : 'wrong' });
  };
  const remove = (i: number) => {
    if (done || slots[i] === null) return;
    const next = [...slots];
    next[i] = null;
    setSlots(next);
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center">
      <button type="button" onClick={() => speak(step.word.word)} className="card-chunky flex flex-col items-center px-8 py-4">
        <Illustration item={step.word} size="md" />
        <span className="mt-1 text-sm font-bold text-sky-600">🔊 Nghe lại</span>
      </button>

      <div className="mt-6 flex gap-1.5 sm:gap-2">
        {slots.map((k, i) => (
          <button
            key={i}
            type="button"
            onClick={() => remove(i)}
            className={`flex h-14 w-10 items-center justify-center rounded-2xl border-b-4 font-display text-3xl font-extrabold sm:h-16 sm:w-12 ${
              k === null ? 'border-slate-300 bg-slate-100 text-slate-300' : done ? 'border-slate-300 bg-white text-slate-700' : 'border-violet-300 bg-white text-violet-600'
            }`}
            aria-label={k === null ? `Ô ${i + 1} trống` : `Bỏ chữ ${step.tiles[k]}`}
          >
            {k === null ? <span className="opacity-60">{target[i]}</span> : step.tiles[k]}
          </button>
        ))}
      </div>

      <div className="mt-6 flex max-w-xs flex-wrap justify-center gap-2 sm:max-w-sm">
        {step.tiles.map((c, i) => (
          <motion.button
            key={i}
            type="button"
            onClick={() => place(i)}
            initial={{ scale: 0 }}
            animate={{ scale: used.has(i) ? 0.6 : 1, opacity: used.has(i) ? 0 : 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20, delay: used.size ? 0 : i * 0.04 }}
            whileTap={{ scale: 0.88 }}
            className="card-chunky flex h-12 w-12 items-center justify-center !rounded-2xl font-display text-3xl font-extrabold text-slate-700 sm:h-14 sm:w-14"
            style={{ pointerEvents: used.has(i) ? 'none' : 'auto' }}
            aria-label={`Chữ ${c}`}
          >
            {c}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
