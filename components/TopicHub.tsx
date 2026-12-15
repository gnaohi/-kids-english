'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { getTopic, sayText } from '@/lib/data';
import { starsOf, useProgress } from '@/lib/progress';
import { sfx } from '@/lib/sound';
import { speak } from '@/lib/speech';
import BackButton from './BackButton';
import Illustration from './Illustration';
import Stars from './Stars';
import TopicIcon from './TopicIcon';

export default function TopicHub({ id }: { id: string }) {
  const topic = getTopic(id)!;
  const p = useProgress()[id];

  const acts = [
    { href: `/topic/${id}/learn`, emoji: '📖', title: 'Học từ mới', en: 'Learn', desc: 'Xem thẻ hình & nghe phát âm', gradient: 'from-sky-400 to-blue-500', done: !!p?.learned },
    { href: `/topic/${id}/quiz`, emoji: '🎯', title: 'Đố vui', en: 'Quiz', desc: 'Nghe và chọn hình đúng', gradient: 'from-amber-400 to-orange-500', done: (p?.quiz ?? 0) > 0 },
    { href: `/topic/${id}/memory`, emoji: '🃏', title: 'Lật thẻ', en: 'Memory', desc: 'Tìm cặp hình và chữ', gradient: 'from-fuchsia-400 to-pink-500', done: !!p?.memory },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 pb-36 sm:pb-44">
      <BackButton href="/practice" label="Luyện tập" />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        className={`chunky relative mt-3 flex items-center gap-4 overflow-hidden rounded-[2rem] bg-gradient-to-br p-5 text-white sm:mt-4 sm:gap-5 sm:rounded-[2.5rem] md:p-8 ${topic.gradient}`}
      >
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/15" />
        <motion.div
          className="shrink-0 drop-shadow-lg"
          animate={{ rotate: [0, -10, 10, 0], y: [0, -6, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <span className="sm:hidden">
            <TopicIcon topic={topic} px={64} />
          </span>
          <span className="hidden sm:block">
            <TopicIcon topic={topic} px={96} />
          </span>
        </motion.div>
        <div className="relative">
          <h1 className="font-display text-4xl font-extrabold leading-tight drop-shadow md:text-6xl">{topic.title}</h1>
          <p className="text-lg font-bold opacity-95 sm:text-xl md:text-2xl">{topic.vi}</p>
          <Stars count={starsOf(p)} size={22} className="mt-1" />
        </div>
      </motion.div>

      <div className="mt-4 grid gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4">
        {acts.map((a, i) => (
          <motion.div key={a.href} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.1 }}>
            <Link href={a.href} onClick={() => sfx.pop()} className="block h-full">
              <motion.div
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                className={`chunky relative flex h-full items-center gap-4 rounded-[1.6rem] bg-gradient-to-br p-4 text-white sm:block sm:rounded-[2rem] sm:p-5 ${a.gradient}`}
              >
                {a.done && <span className="emoji absolute right-4 top-4 rounded-full bg-white/90 px-2 py-0.5 text-sm">✅</span>}
                <motion.div className="emoji shrink-0 text-5xl sm:text-6xl" animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}>
                  {a.emoji}
                </motion.div>
                <div>
                  <div className="font-display text-2xl font-extrabold sm:mt-2 sm:text-3xl">{a.title}</div>
                  <div className="text-sm font-bold opacity-90 sm:text-base">
                    {a.en} · {a.desc}
                  </div>
                </div>
              </motion.div>
            </Link>
          </motion.div>
        ))}
      </div>

      <h2 className="mb-3 mt-6 font-display text-xl font-extrabold text-slate-700 sm:mt-8 sm:text-2xl">
        <span className="emoji">👀</span> Các từ trong bài <span className="text-base font-bold text-slate-500">(bấm để nghe)</span>
      </h2>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {topic.items.map((item, i) => (
          <motion.button
            key={item.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 + i * 0.03, type: 'spring', stiffness: 300, damping: 16 }}
            whileHover={{ scale: 1.08, rotate: -3 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => speak(sayText(item))}
            className="card-chunky flex min-w-0 flex-col items-center gap-1 !rounded-3xl p-2 sm:p-3"
          >
            <div className="flex h-[64px] items-center">
              <Illustration item={item} size="sm" />
            </div>
            <span className="max-w-full truncate font-display text-base font-bold text-slate-700 sm:text-lg">{item.word}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
