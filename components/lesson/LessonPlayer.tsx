'use client';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getNode, units } from '@/lib/course';
import { label, questionText } from '@/lib/data';
import { buildSteps, retry, type Step } from '@/lib/exercises';
import { celebrate } from '@/lib/confetti';
import { completeNode } from '@/lib/path';
import { sfx } from '@/lib/sound';
import { speak } from '@/lib/speech';
import { pick } from '@/lib/utils';
import Mascot from '../Mascot';
import LessonDone, { type LessonResult } from './LessonDone';
import { IntroStep, ListenStep, MatchStep, PickStep, SpeakStep, SpellStep, type Answer } from './Steps';

type QStep = Step & { key: string; retried?: boolean };
type Status = 'idle' | 'correct' | 'wrong';

const PRAISE_VI = ['Đúng rồi!', 'Giỏi quá!', 'Tuyệt vời!', 'Xuất sắc!', 'Siêu quá!'];
const PRAISE_EN = ['Great!', 'Awesome!', 'Super!', 'Well done!', 'Yay!'];

function promptOf(step: Step, topicId: string): { en: string; vi: string; say?: string } {
  switch (step.kind) {
    case 'intro':
      return { en: 'New word!', vi: 'Cùng học từ mới nhé' };
    case 'listen':
      return { en: questionText(topicId, step.word), vi: 'Nghe rồi chạm vào hình đúng', say: questionText(topicId, step.word) };
    case 'pick':
      return { en: 'What is this?', vi: 'Đây là gì nhỉ? Chọn chữ đúng', say: 'What is this?' };
    case 'match':
      return { en: 'Match the pairs!', vi: 'Nối mỗi hình với chữ của nó', say: 'Match the pairs!' };
    case 'speak':
      return { en: 'Say it!', vi: 'Bé nói theo nhé', say: step.word.word };
    case 'spell':
      return { en: 'Spell the word!', vi: 'Xếp chữ cái thành từ', say: step.word.word };
  }
}

const HINT: Partial<Record<Step['kind'], string>> = {
  listen: '👆 Chạm vào hình đúng',
  pick: '👆 Chạm vào chữ đúng',
  match: '👆 Chạm 1 hình, rồi chạm chữ của nó',
  spell: '👆 Chạm chữ cái theo thứ tự',
  speak: '🎤 Bấm micro rồi nói to',
};

/** The answer to show/say after a question (the word, or the letter for ABC listening). */
const answerOf = (s: Step) => (s.kind === 'match' || s.kind === 'intro' ? null : s.kind === 'listen' ? label(s.word) : s.word.word);

export default function LessonPlayer({ id }: { id: string }) {
  const node = getNode(id)!;
  const topic = units[node.unit].topic;
  const [queue, setQueue] = useState<QStep[] | null>(null);
  const [pos, setPos] = useState(0);
  const [status, setStatus] = useState<Status>('idle');
  const [cheer, setCheer] = useState('');
  const [result, setResult] = useState<LessonResult | null>(null);
  const stats = useRef({ graded: 0, good: 0, start: 0 });

  const start = useCallback(() => {
    setQueue(buildSteps(node).map((s, i) => ({ ...s, key: `s${i}` })));
    setPos(0);
    setStatus('idle');
    setResult(null);
    stats.current = { graded: 0, good: 0, start: Date.now() };
  }, [node]);
  useEffect(start, [start]);

  const step = queue?.[pos];

  // read the instruction aloud for steps that don't speak by themselves
  useEffect(() => {
    if (!step || (step.kind !== 'pick' && step.kind !== 'match')) return;
    const t = setTimeout(() => speak(promptOf(step, topic.id).say!), 350);
    return () => clearTimeout(t);
  }, [step, topic.id]);

  const finish = () => {
    const { graded, good, start: t0 } = stats.current;
    const acc = graded ? good / graded : 1;
    const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
    completeNode(node.id, stars);
    const words = new Set((queue ?? []).flatMap((s) => (s.kind === 'match' ? s.words : [s.word]).map((w) => w.id)));
    setResult({ stars, acc, secs: Math.round((Date.now() - t0) / 1000), words: words.size });
    sfx.win();
    celebrate();
    speak('Lesson complete! Great job!');
  };

  const next = () => {
    if (!queue) return;
    if (pos + 1 >= queue.length) return finish();
    setPos((p) => p + 1);
    setStatus('idle');
  };

  const onAnswer: Answer = ({ result: r, firstTry }) => {
    if (!step || status !== 'idle') return;
    if (r === 'skip') return next();
    stats.current.graded++;
    if (r === 'correct' && (firstTry ?? true)) stats.current.good++;
    const ans = answerOf(step);
    if (r === 'correct') {
      setStatus('correct');
      setCheer(pick(PRAISE_VI));
      sfx.correct();
      speak(ans ? `${pick(PRAISE_EN)} ${ans}!` : pick(PRAISE_EN));
    } else {
      setStatus('wrong');
      sfx.wrong();
      if (ans) speak(ans);
      // ask the missed question once more at the end (never for speaking)
      if (!step.retried && step.kind !== 'speak') setQueue((q) => q && [...q, { ...retry(step, topic.items), key: `${step.key}r`, retried: true }]);
    }
  };

  const canContinue = !!step && (step.kind === 'intro' || status !== 'idle');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && canContinue) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (result) return <LessonDone node={node} result={result} onAgain={start} />;
  if (!queue || !step) return <div className="fixed inset-0 z-50 bg-white" />;

  const p = promptOf(step, topic.id);
  const ans = answerOf(step);
  const progress = (pos + (status === 'idle' ? 0 : 1)) / queue.length;
  const common = { topicId: topic.id, done: status !== 'idle', onAnswer };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gradient-to-b from-white to-sky-50" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      {/* top: exit + progress */}
      <div className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 pt-3 sm:pt-5">
        <Link href="/" aria-label="Thoát bài học" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </Link>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-200">
          <motion.div
            className="relative h-full rounded-full"
            style={{ background: topic.accent }}
            initial={false}
            animate={{ width: `${Math.max(4, progress * 100)}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          >
            <div className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/40" />
          </motion.div>
        </div>
      </div>

      {/* exercise */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl px-4 pb-8 pt-3 sm:pt-6">
          <AnimatePresence mode="wait">
            <motion.div key={step.key} initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -60, opacity: 0 }} transition={{ duration: 0.25 }}>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="shrink-0">
                  <Mascot size={72} mood={status === 'correct' ? 'cheer' : 'happy'} />
                </div>
                <div className="relative min-w-0 rounded-3xl border-2 border-slate-200 bg-white px-4 py-2.5 sm:px-5 sm:py-3">
                  <span className="absolute -left-[9px] top-1/2 h-4 w-4 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-slate-200 bg-white" />
                  <div className="flex items-center gap-2">
                    <p className="font-display text-xl font-extrabold leading-tight text-slate-700 sm:text-2xl">{p.en}</p>
                    {p.say && (
                      <button type="button" onClick={() => speak(p.say!)} className="emoji h-9 w-9 shrink-0 rounded-full bg-sky-100 text-lg" aria-label="Nghe lại">
                        🔊
                      </button>
                    )}
                  </div>
                  <p className="text-sm font-bold text-slate-500">{p.vi}</p>
                </div>
              </div>
              <div className="mt-5 sm:mt-7">
                {step.kind === 'intro' && <IntroStep step={step} {...common} />}
                {step.kind === 'listen' && <ListenStep step={step} {...common} />}
                {step.kind === 'pick' && <PickStep step={step} {...common} />}
                {step.kind === 'match' && <MatchStep step={step} {...common} />}
                {step.kind === 'speak' && <SpeakStep step={step} {...common} />}
                {step.kind === 'spell' && <SpellStep step={step} {...common} />}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* bottom: hint / feedback / continue */}
      <div
        className={`border-t-2 transition-colors ${
          status === 'correct' ? 'border-emerald-200 bg-emerald-100' : status === 'wrong' ? 'border-orange-200 bg-orange-100' : 'border-slate-200 bg-white'
        }`}
        style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto flex min-h-[88px] max-w-2xl flex-col justify-center gap-3 px-4 pt-4 sm:flex-row sm:items-center sm:justify-between">
          {status === 'idle' && step.kind !== 'intro' && (
            <div className="flex items-center justify-between gap-3 sm:w-full">
              <p className="font-bold text-slate-400">{HINT[step.kind]}</p>
              {step.kind === 'speak' && (
                <button type="button" onClick={() => onAnswer({ result: 'skip' })} className="rounded-2xl border-2 border-slate-200 px-5 py-2.5 font-extrabold text-slate-500">
                  Bỏ qua
                </button>
              )}
            </div>
          )}
          {status !== 'idle' && (
            <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center gap-3">
              <span className="emoji flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-2xl">
                {status === 'correct' ? '🎉' : '💪'}
              </span>
              <div className="min-w-0">
                <p className={`font-display text-2xl font-extrabold ${status === 'correct' ? 'text-emerald-700' : 'text-orange-700'}`}>
                  {status === 'correct' ? cheer : 'Chưa đúng rồi!'}
                </p>
                {ans && (
                  <button type="button" onClick={() => speak(ans)} className={`font-bold ${status === 'correct' ? 'text-emerald-700' : 'text-orange-700'}`}>
                    {status === 'wrong' && 'Đáp án: '}
                    <b>{ans}</b> 🔊
                  </button>
                )}
              </div>
            </motion.div>
          )}
          {canContinue && (
            <motion.button
              type="button"
              onClick={next}
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              whileTap={{ scale: 0.95 }}
              className={`chunky w-full rounded-2xl py-3.5 font-display text-xl font-extrabold text-white sm:ml-auto sm:w-auto sm:px-14 ${
                status === 'wrong' ? 'bg-orange-500' : status === 'correct' ? 'bg-emerald-500' : 'bg-violet-500'
              }`}
            >
              Tiếp tục
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}
