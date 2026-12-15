'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getTopic, sayText } from '@/lib/data';
import { celebrate } from '@/lib/confetti';
import { updateProgress } from '@/lib/progress';
import { sfx } from '@/lib/sound';
import { speak } from '@/lib/speech';
import BackButton from './BackButton';
import Celebration from './Celebration';
import Illustration, { RIllustration } from './Illustration';
import ProgressBar from './ProgressBar';
import WordPop from './WordPop';

const variants = {
  enter: (d: number) => ({ x: d * 320, opacity: 0, rotate: d * 12, scale: 0.8 }),
  center: { x: 0, opacity: 1, rotate: 0, scale: 1 },
  exit: (d: number) => ({ x: d * -320, opacity: 0, rotate: d * -12, scale: 0.8 }),
};

const Arrow = ({ dir }: { dir: 'left' | 'right' }) => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={dir === 'left' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
  </svg>
);

export default function LessonClient({ id }: { id: string }) {
  const topic = getTopic(id)!;
  const items = topic.items;
  const [[index, dir], setPage] = useState<[number, number]>([0, 1]);
  const [done, setDone] = useState(false);
  const [showVi, setShowVi] = useState(true);
  const [tap, setTap] = useState(0);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const item = items[index];

  // Read each new card aloud.
  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => speak(sayText(item)), 450);
    // Center the active thumbnail without scrolling the whole page.
    const el = thumbs.current[index];
    const strip = el?.parentElement;
    if (el && strip) strip.scrollTo({ left: el.offsetLeft - strip.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
    return () => clearTimeout(t);
  }, [index, done, item]);

  const go = useCallback(
    (d: number) => {
      const n = index + d;
      if (n < 0) return;
      if (n >= items.length) {
        setDone(true);
        updateProgress(id, { learned: true });
        sfx.win();
        celebrate();
        speak('Great job! You learned all the words!');
        return;
      }
      sfx.pop();
      setPage([n, d]);
    },
    [index, items.length, id],
  );

  const hear = () => {
    speak(sayText(item));
    setTap((t) => t + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  if (done) {
    return (
      <Celebration
        title="Giỏi quá!"
        subtitle={`Bé đã học xong ${items.length} từ về ${topic.vi.toLowerCase()} 🎉`}
        actions={[
          { label: 'Chơi đố vui', emoji: '🎯', href: `/topic/${id}/quiz`, className: 'bg-gradient-to-r from-amber-400 to-orange-500' },
          { label: 'Học lại', emoji: '🔄', onClick: () => { setPage([0, 1]); setDone(false); }, className: 'bg-gradient-to-r from-sky-400 to-blue-500' },
          { label: 'Chủ đề khác', emoji: '🎮', href: '/practice', className: 'bg-gradient-to-r from-fuchsia-400 to-pink-500' },
        ]}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-32 sm:pb-44">
      <div className="flex items-center gap-3">
        <BackButton href={`/topic/${id}`} />
        <ProgressBar value={(index + 1) / items.length} color={topic.accent} />
        <span className="rounded-full bg-white/85 px-3 py-1 font-extrabold text-slate-600">
          {index + 1}/{items.length}
        </span>
      </div>

      <div className="relative mt-3 flex h-[360px] items-center justify-center sm:mt-5 sm:h-[440px]">
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={index}
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={(_, info) => {
              if (info.offset.x < -90) go(1);
              else if (info.offset.x > 90) go(-1);
            }}
            onTap={hear}
            className="card-chunky absolute flex w-full max-w-md cursor-grab touch-pan-y select-none flex-col items-center overflow-hidden px-4 py-5 active:cursor-grabbing sm:p-8"
          >
            <div className={`absolute inset-x-0 top-0 h-32 bg-gradient-to-br opacity-25 ${topic.gradient}`} />
            <motion.div
              key={tap}
              animate={tap ? { rotate: [0, -12, 12, -6, 6, 0], scale: [1, 1.15, 1] } : {}}
              transition={{ duration: 0.6 }}
              className="relative flex h-[170px] items-center justify-center sm:h-[230px]"
            >
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}>
                <RIllustration item={item} mobile="lg" desktop="xl" />
              </motion.div>
            </motion.div>
            <WordPop word={item.word} />
            <AnimatePresence>
              {showVi && (
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-1 rounded-full bg-amber-100 px-4 py-0.5 text-lg font-bold text-amber-700 sm:mt-2 sm:py-1 sm:text-xl"
                >
                  {item.vi}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="mt-2 text-xs font-bold text-slate-500 sm:mt-3 sm:text-sm">👆 Chạm để nghe · 👉 Vuốt để đổi thẻ</div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-1 flex items-center justify-center gap-5 sm:mt-2">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => go(-1)}
          disabled={index === 0}
          className="chunky flex h-16 w-16 items-center justify-center rounded-full bg-slate-400 transition disabled:opacity-40"
          aria-label="Thẻ trước"
        >
          <Arrow dir="left" />
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.88 }}
          animate={{ scale: [1, 1.07, 1] }}
          transition={{ repeat: Infinity, duration: 1.6 }}
          onClick={hear}
          className="chunky emoji h-20 w-20 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 text-4xl"
          aria-label="Nghe lại"
        >
          🔊
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => go(1)}
          className="chunky flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500"
          aria-label={index === items.length - 1 ? 'Hoàn thành' : 'Thẻ tiếp'}
        >
          {index === items.length - 1 ? <span className="emoji text-3xl">🏁</span> : <Arrow dir="right" />}
        </motion.button>
      </div>

      <div className="mt-3 flex justify-center sm:mt-4">
        <button onClick={() => setShowVi((v) => !v)} className="rounded-full bg-white/85 px-4 py-1.5 font-bold text-slate-600 shadow-sm">
          {showVi ? '🙈 Ẩn nghĩa tiếng Việt' : '👀 Hiện nghĩa tiếng Việt'}
        </button>
      </div>

      <div className="no-scrollbar relative mt-3 flex gap-2 sm:mt-5 overflow-x-auto px-3 pb-3 pt-2">
        {items.map((it, i) => (
          <button
            key={it.id}
            ref={(el) => {
              thumbs.current[i] = el;
            }}
            onClick={() => {
              if (i === index) return;
              sfx.pop();
              setPage([i, i > index ? 1 : -1]);
            }}
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm transition ${
              i === index ? 'scale-110 ring-4 ring-violet-400' : 'opacity-70 hover:opacity-100'
            }`}
            aria-label={it.word}
          >
            <Illustration item={it} size="xs" />
          </button>
        ))}
      </div>
    </div>
  );
}
