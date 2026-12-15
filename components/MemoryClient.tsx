'use client';
import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getTopic, label, type Item } from '@/lib/data';
import { celebrate } from '@/lib/confetti';
import { updateProgress } from '@/lib/progress';
import { sfx } from '@/lib/sound';
import { speak } from '@/lib/speech';
import { shuffle } from '@/lib/utils';
import BackButton from './BackButton';
import Celebration from './Celebration';
import { RIllustration } from './Illustration';

type Card = { key: string; item: Item; kind: 'pic' | 'word' };
const PAIRS = 6;

export default function MemoryClient({ id }: { id: string }) {
  const topic = getTopic(id)!;
  const [cards, setCards] = useState<Card[] | null>(null);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const start = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const chosen = shuffle(topic.items).slice(0, PAIRS);
    setCards(
      shuffle(
        chosen.flatMap((item): Card[] => [
          { key: `${item.id}-pic`, item, kind: 'pic' },
          { key: `${item.id}-word`, item, kind: 'word' },
        ]),
      ),
    );
    setOpen([]);
    setMatched([]);
    setMoves(0);
    setBusy(false);
    setFinished(false);
  }, [topic.items]);

  useEffect(() => {
    start();
    return () => timers.current.forEach(clearTimeout);
  }, [start]);

  const flip = (i: number) => {
    if (!cards || busy) return;
    const c = cards[i];
    if (open.includes(i) || matched.includes(c.item.id)) return;
    sfx.flip();
    speak(c.kind === 'word' ? c.item.word : label(c.item));
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;

    setMoves((m) => m + 1);
    const [a, b] = next.map((k) => cards[k]);
    setBusy(true);
    if (a.item.id === b.item.id) {
      later(() => {
        sfx.correct();
        const m = [...matched, a.item.id];
        setMatched(m);
        setOpen([]);
        setBusy(false);
        if (m.length === PAIRS) {
          later(() => {
            setFinished(true);
            updateProgress(id, { memory: true });
            sfx.win();
            celebrate();
            speak('Wonderful! You found them all!');
          }, 700);
        }
      }, 450);
    } else {
      later(() => {
        setOpen([]);
        setBusy(false);
      }, 1100);
    }
  };

  if (finished) {
    const stars = moves <= 8 ? 3 : moves <= 12 ? 2 : 1;
    return (
      <Celebration
        title="Tuyệt vời!"
        subtitle={`Bé tìm được ${PAIRS} cặp trong ${moves} lượt`}
        stars={stars}
        actions={[
          { label: 'Chơi lại', emoji: '🔄', onClick: start, className: 'bg-gradient-to-r from-fuchsia-400 to-pink-500' },
          { label: 'Đố vui', emoji: '🎯', href: `/topic/${id}/quiz`, className: 'bg-gradient-to-r from-amber-400 to-orange-500' },
          { label: 'Chủ đề khác', emoji: '🎮', href: '/practice', className: 'bg-gradient-to-r from-sky-400 to-blue-500' },
        ]}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-32 sm:pb-44">
      <div className="flex flex-wrap items-center gap-2">
        <BackButton href={`/topic/${id}`} />
        <div className="flex-1" />
        <span className="rounded-full bg-white/85 px-3 py-1.5 text-sm font-extrabold text-slate-600 sm:px-4 sm:text-base">Lượt: {moves}</span>
        <span className="rounded-full bg-white/85 px-3 py-1.5 text-sm font-extrabold text-emerald-600 sm:px-4 sm:text-base">
          Cặp: {matched.length}/{PAIRS}
        </span>
        <button onClick={start} className="emoji h-9 w-9 rounded-full bg-white/85 text-lg font-extrabold text-slate-600" aria-label="Chơi lại">
          🔄
        </button>
      </div>

      <p className="mt-3 text-center text-sm font-bold text-slate-600 sm:mt-4 sm:text-lg">
        Lật 2 thẻ để tìm cặp <span className="text-violet-600">hình</span> và <span className="text-pink-600">chữ</span> giống nhau nhé! 🃏
      </p>

      <div className="mx-auto mt-3 grid max-w-[640px] grid-cols-3 gap-2.5 sm:mt-4 sm:grid-cols-4 sm:gap-3 md:gap-4">
        {cards?.map((c, i) => {
          const isMatched = matched.includes(c.item.id);
          const faceUp = open.includes(i) || isMatched;
          const long = c.item.word.length > 7;
          return (
            <motion.button
              key={c.key}
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: i * 0.04, type: 'spring', stiffness: 260, damping: 18 }}
              whileHover={!faceUp ? { y: -5 } : undefined}
              onClick={() => flip(i)}
              className="relative aspect-[4/5] [perspective:1000px] sm:aspect-square"
              aria-label={faceUp ? c.item.word : 'Thẻ úp'}
            >
              <motion.div
                className="preserve-3d absolute inset-0"
                initial={false}
                animate={{ rotateY: faceUp ? 180 : 0, scale: isMatched ? [1, 1.1, 1] : 1 }}
                transition={{ duration: 0.45 }}
              >
                <div className={`chunky backface-hidden absolute inset-0 flex items-center justify-center rounded-2xl bg-gradient-to-br sm:rounded-3xl ${topic.gradient}`}>
                  <div className="absolute inset-1.5 rounded-xl border-[3px] border-dashed border-white/50 sm:inset-2 sm:rounded-2xl sm:border-4" />
                  <span className="font-display text-4xl font-extrabold text-white drop-shadow sm:text-5xl">?</span>
                </div>
                <div
                  className={`chunky backface-hidden absolute inset-0 flex items-center justify-center rounded-2xl bg-white p-1.5 [transform:rotateY(180deg)] sm:rounded-3xl sm:p-2 ${
                    isMatched ? 'ring-4 ring-emerald-400' : ''
                  }`}
                >
                  {c.kind === 'pic' ? (
                    <RIllustration item={c.item} mobile="sm" desktop="md" />
                  ) : (
                    <span
                      className={`break-words text-center font-display font-extrabold leading-tight ${long ? 'text-base sm:text-xl md:text-2xl' : 'text-xl sm:text-2xl md:text-3xl'}`}
                      style={{ color: topic.accent }}
                    >
                      {c.item.word}
                    </span>
                  )}
                  {isMatched && <span className="emoji absolute right-2 top-1 text-xl">✨</span>}
                </div>
              </motion.div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
