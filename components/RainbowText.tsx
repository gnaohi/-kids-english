'use client';
import { motion } from 'framer-motion';
import { colorFor } from '@/lib/utils';

/** Letters drop in one by one, then keep gently waving. */
export default function RainbowText({ text, offset = 0, className = '' }: { text: string; offset?: number; className?: string }) {
  return (
    <span className={`bubbly-text block font-display font-extrabold leading-tight ${className}`} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block"
          initial={{ y: -80, opacity: 0, rotate: -20 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          transition={{ delay: (i + offset) * 0.05, type: 'spring', stiffness: 300, damping: 14 }}
        >
          <motion.span
            className="inline-block"
            style={{ color: colorFor(i + offset) }}
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: 1 + (i + offset) * 0.1, ease: 'easeInOut' }}
          >
            {ch === ' ' ? ' ' : ch}
          </motion.span>
        </motion.span>
      ))}
    </span>
  );
}
