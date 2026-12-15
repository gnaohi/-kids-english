'use client';
import { AnimatePresence, motion } from 'framer-motion';

type Mood = 'happy' | 'cheer';

/** Ollie the owl — our mascot. Bobs, blinks and waves. */
export default function Mascot({
  size = 180,
  message,
  mood = 'happy',
  onClick,
}: {
  size?: number;
  message?: string;
  mood?: Mood;
  onClick?: () => void;
}) {
  const cheer = mood === 'cheer';
  return (
    <div className="relative inline-flex flex-col items-center">
      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={message}
            initial={{ scale: 0, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 18 }}
            className="relative mb-2 max-w-[220px] rounded-3xl bg-white px-3 py-1.5 text-center font-display text-base sm:max-w-[240px] sm:px-4 sm:py-2 sm:text-lg font-bold text-violet-700 shadow-lg"
          >
            {message}
            <span className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-white" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.svg
        viewBox="0 0 200 230"
        style={{ width: `min(${size}px, 34vw)`, height: 'auto' }}
        className={onClick ? 'cursor-pointer' : ''}
        onClick={onClick}
        whileTap={onClick ? { scale: 0.92 } : undefined}
        animate={{ y: cheer ? [0, -22, 0] : [0, -8, 0] }}
        transition={{ duration: cheer ? 0.7 : 2.2, repeat: Infinity, ease: 'easeInOut' }}
        role="img"
        aria-label="Ollie the owl"
      >
        {/* ear tufts */}
        <path d="M50 62 L40 18 L84 46 Z" fill="#7c3aed" />
        <path d="M150 62 L160 18 L116 46 Z" fill="#7c3aed" />
        {/* body */}
        <ellipse cx={100} cy={130} rx={72} ry={85} fill="#8b5cf6" />
        <ellipse cx={100} cy={160} rx={46} ry={52} fill="#f5f3ff" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${82 + i * 12} ${150 + (i % 2) * 14} q6 7 12 0`} stroke="#c4b5fd" strokeWidth={3} fill="none" strokeLinecap="round" />
        ))}
        {/* wings */}
        <motion.path
          d="M32 112 C10 140 14 180 40 196 C46 170 48 140 46 116 Z"
          fill="#7c3aed"
          style={{ originX: 0.8, originY: 0.05 }}
          animate={{ rotate: cheer ? [0, 50, 0] : [0, 0, 35, 10, 35, 0, 0] }}
          transition={{ duration: cheer ? 0.35 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M168 112 C190 140 186 180 160 196 C154 170 152 140 154 116 Z"
          fill="#7c3aed"
          style={{ originX: 0.2, originY: 0.05 }}
          animate={{ rotate: cheer ? [0, -50, 0] : 0 }}
          transition={{ duration: 0.35, repeat: cheer ? Infinity : 0, ease: 'easeInOut' }}
        />
        {/* eyes */}
        {[72, 128].map((x) => (
          <g key={x}>
            <circle cx={x} cy={100} r={31} fill="#fde68a" />
            <motion.g
              style={{ originX: 0.5, originY: 0.5 }}
              animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
              transition={{ duration: 4, repeat: Infinity, times: [0, 0.46, 0.5, 0.54, 1] }}
            >
              <circle cx={x} cy={100} r={24} fill="#fff" />
              <circle cx={x + (x < 100 ? 3 : -3)} cy={103} r={13} fill="#1e1b4b" />
              <circle cx={x + (x < 100 ? 7 : 1)} cy={98} r={4.5} fill="#fff" />
            </motion.g>
          </g>
        ))}
        {/* beak + blush */}
        <path d="M91 124 L109 124 L100 140 Z" fill="#fb923c" stroke="#fb923c" strokeWidth={4} strokeLinejoin="round" />
        <ellipse cx={50} cy={134} rx={10} ry={6} fill="#f9a8d4" opacity={0.8} />
        <ellipse cx={150} cy={134} rx={10} ry={6} fill="#f9a8d4" opacity={0.8} />
        {/* feet */}
        <ellipse cx={80} cy={214} rx={14} ry={7} fill="#fb923c" />
        <ellipse cx={120} cy={214} rx={14} ry={7} fill="#fb923c" />
        {/* graduation cap */}
        <g transform="rotate(-8 100 36)">
          <rect x={78} y={34} width={44} height={16} rx={3} fill="#334155" />
          <polygon points="100,12 152,30 100,48 48,30" fill="#1e293b" />
          <path d="M100 30 L142 38 L144 56" stroke="#facc15" strokeWidth={3} fill="none" strokeLinecap="round" />
          <circle cx={144} cy={59} r={5} fill="#facc15" />
        </g>
      </motion.svg>
    </div>
  );
}
