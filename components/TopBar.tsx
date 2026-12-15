'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { starsOf, useProgress } from '@/lib/progress';
import { pathStars, usePath } from '@/lib/path';
import { isMuted, setMuted } from '@/lib/settings';

export default function TopBar() {
  const progress = useProgress();
  const path = usePath();
  const total = Object.values(progress).reduce((s, p) => s + starsOf(p), 0) + pathStars(path);
  const [muted, setM] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => setM(isMuted()), []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 transition-colors duration-300 ${
        scrolled ? 'bg-sky-100/80 shadow-[0_6px_20px_rgba(14,116,144,.12)] backdrop-blur-md' : ''
      }`}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-3">
        <Link href="/" className="flex items-center gap-2 rounded-full bg-white/85 py-1.5 pl-2 pr-4 shadow-sm backdrop-blur">
          <motion.span
            className="emoji text-2xl sm:text-3xl"
            animate={{ rotate: [0, -12, 12, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2 }}
          >
            🦉
          </motion.span>
          <span className="hidden font-display text-lg font-extrabold text-violet-600 min-[370px]:inline sm:text-xl">Happy English</span>
        </Link>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/practice"
            className="flex h-11 items-center gap-1 rounded-full bg-white/85 px-3 font-extrabold text-slate-600 shadow-sm backdrop-blur transition active:scale-95"
            aria-label="Góc luyện tập"
          >
            <span className="emoji text-xl">🎮</span>
            <span className="hidden sm:inline">Luyện tập</span>
          </Link>
          <motion.div
            key={total}
            initial={{ scale: 1.5 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 12 }}
            className="flex h-11 items-center gap-1 rounded-full bg-white/85 px-3 text-lg font-extrabold text-amber-500 shadow-sm backdrop-blur sm:px-4"
            title="Tổng số sao"
          >
            <span className="emoji">⭐</span> {total}
          </motion.div>
          <button
            onClick={() => {
              const v = !muted;
              setMuted(v);
              setM(v);
            }}
            className="emoji h-11 w-11 rounded-full bg-white/85 text-xl shadow-sm backdrop-blur transition active:scale-90"
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>
    </header>
  );
}
