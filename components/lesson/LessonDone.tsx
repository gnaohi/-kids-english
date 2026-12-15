'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { nodeTitle, units, type PathNode } from '@/lib/course';
import { sfx } from '@/lib/sound';
import Mascot from '../Mascot';

export type LessonResult = { stars: number; acc: number; secs: number; words: number };

const TITLES = ['Cố lên nhé!', 'Hoàn thành bài học!', 'Giỏi lắm!', 'Xuất sắc!'];

export default function LessonDone({ node, result, onAgain }: { node: PathNode; result: LessonResult; onAgain: () => void }) {
  const topic = units[node.unit].topic;
  const mins = Math.floor(result.secs / 60);
  const secs = String(result.secs % 60).padStart(2, '0');
  const stats = [
    { label: node.kind === 'review' ? 'Từ đã ôn' : 'Từ mới', value: String(result.words), color: 'border-amber-300 text-amber-600', bar: 'bg-amber-300' },
    { label: 'Chính xác', value: `${Math.round(result.acc * 100)}%`, color: 'border-emerald-300 text-emerald-600', bar: 'bg-emerald-300' },
    { label: 'Thời gian', value: `${mins}:${secs}`, color: 'border-sky-300 text-sky-600', bar: 'bg-sky-300' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-violet-50 to-white">
      <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-4 py-8 text-center">
        <Mascot size={150} mood="cheer" />
        <motion.h1
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 14 }}
          className="mt-2 font-display text-4xl font-extrabold text-violet-600 sm:text-5xl"
        >
          {TITLES[result.stars]}
        </motion.h1>
        <p className="mt-1 font-bold text-slate-500">
          {topic.title} · {nodeTitle(node)}
        </p>

        <div className="emoji mt-4 flex gap-2">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.35 + i * 0.25, type: 'spring', stiffness: 260, damping: 12 }}
              className={`text-5xl sm:text-6xl ${i < result.stars ? '' : 'opacity-25 grayscale'}`}
            >
              ⭐
            </motion.span>
          ))}
        </div>

        <div className="mt-6 grid w-full grid-cols-3 gap-3">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1 + i * 0.12 }}
              className={`overflow-hidden rounded-2xl border-2 bg-white ${s.color}`}
            >
              <div className={`py-1 text-xs font-extrabold text-white ${s.bar}`}>{s.label}</div>
              <div className="py-2 font-display text-2xl font-extrabold">{s.value}</div>
            </motion.div>
          ))}
        </div>

        <Link
          href={`/?focus=${node.id}`}
          onClick={() => sfx.pop()}
          className="chunky mt-8 w-full rounded-2xl bg-violet-500 py-3.5 font-display text-xl font-extrabold text-white transition active:translate-y-1"
        >
          Tiếp tục
        </Link>
        <button type="button" onClick={onAgain} className="mt-3 rounded-2xl px-6 py-2.5 font-extrabold text-violet-500">
          🔄 Học lại bài này
        </button>
      </div>
    </div>
  );
}
