'use client';
import { motion } from 'framer-motion';

export default function ProgressBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-5 flex-1 overflow-hidden rounded-full bg-white/70 shadow-inner">
      <motion.div
        className="relative h-full rounded-full"
        style={{ background: color }}
        initial={false}
        animate={{ width: `${Math.max(6, value * 100)}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      >
        <div className="absolute inset-x-2 top-1 h-1.5 rounded-full bg-white/40" />
      </motion.div>
    </div>
  );
}
