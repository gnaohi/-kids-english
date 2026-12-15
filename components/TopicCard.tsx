'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Topic } from '@/lib/data';
import { sfx } from '@/lib/sound';
import Stars from './Stars';
import TopicIcon from './TopicIcon';

export default function TopicCard({ topic, stars, index }: { topic: Topic; stars: number; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.15 + index * 0.07, type: 'spring', stiffness: 200, damping: 16 }}
    >
      <Link href={`/topic/${topic.id}`} onClick={() => sfx.pop()} className="block">
        <motion.div
          whileHover={{ y: -8, rotate: index % 2 ? 2 : -2 }}
          whileTap={{ scale: 0.95 }}
          className={`chunky relative h-40 overflow-hidden rounded-[1.6rem] bg-gradient-to-br text-white sm:h-48 sm:rounded-[2rem] ${topic.gradient}`}
        >
          <div className="absolute -bottom-8 -right-8 h-36 w-36 rounded-full bg-white/20" />
          <div className="absolute -top-8 right-16 h-20 w-20 rounded-full bg-white/15" />
          <motion.div
            className="absolute right-3 top-3 drop-shadow-lg sm:right-5 sm:top-4"
            animate={{ y: [0, -8, 0], rotate: [0, 6, 0] }}
            transition={{ duration: 2.4 + (index % 3) * 0.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="sm:hidden">
              <TopicIcon topic={topic} px={52} />
            </span>
            <span className="hidden sm:block">
              <TopicIcon topic={topic} px={72} />
            </span>
          </motion.div>
          <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5">
            <div className="text-xs font-bold opacity-90 sm:text-sm">{topic.items.length} từ</div>
            <h3 className="font-display text-2xl font-extrabold leading-tight drop-shadow sm:text-3xl">{topic.title}</h3>
            <p className="text-sm font-bold opacity-95 sm:text-base">{topic.vi}</p>
            <Stars count={stars} size={15} className="mt-1 sm:hidden" />
            <Stars count={stars} size={20} className="mt-1 hidden sm:flex" />
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
