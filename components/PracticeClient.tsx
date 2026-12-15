'use client';
import { motion } from 'framer-motion';
import { topics } from '@/lib/data';
import { starsOf, useProgress } from '@/lib/progress';
import BackButton from './BackButton';
import TopicCard from './TopicCard';

export default function PracticeClient() {
  const progress = useProgress();
  return (
    <div className="mx-auto max-w-6xl px-4 pb-36 sm:pb-44">
      <BackButton href="/" label="Bản đồ" />
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 mt-3">
        <h1 className="font-display text-3xl font-extrabold text-slate-700 sm:text-4xl">
          <span className="emoji">🎮</span> Góc luyện tập
        </h1>
        <p className="font-bold text-slate-600">Chọn chủ đề để xem thẻ từ, chơi đố vui và lật thẻ tự do.</p>
      </motion.div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {topics.map((t, i) => (
          <TopicCard key={t.id} topic={t} index={i} stars={starsOf(progress[t.id])} />
        ))}
      </div>
    </div>
  );
}
