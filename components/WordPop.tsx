'use client';
import { motion } from 'framer-motion';
import { colorFor } from '@/lib/utils';

/** A word whose letters pop in one by one, each in a different colour. */
export default function WordPop({ word, className = 'text-[2.6rem] sm:text-6xl' }: { word: string; className?: string }) {
  return (
    <div className={`bubbly-text mt-1 flex flex-wrap justify-center font-display font-extrabold leading-tight sm:mt-2 ${className}`} aria-label={word}>
      {Array.from(word).map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block"
          style={{ color: colorFor(i) }}
          initial={{ y: 40, opacity: 0, scale: 0.4 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ delay: 0.25 + i * 0.06, type: 'spring', stiffness: 500, damping: 14 }}
        >
          {ch === ' ' ? ' ' : ch}
        </motion.span>
      ))}
    </div>
  );
}
