'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Mascot from './Mascot';
import { sfx } from '@/lib/sound';

export type Action = { label: string; emoji: string; href?: string; onClick?: () => void; className: string };

export default function Celebration({
  title,
  subtitle,
  stars,
  actions,
}: {
  title: string;
  subtitle: string;
  stars?: number;
  actions: Action[];
}) {
  return (
    <div className="mx-auto max-w-xl px-4 pb-32 pt-2 text-center sm:pb-40 sm:pt-4">
      <motion.div
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 12 }}
        className="card-chunky relative overflow-hidden px-5 py-6 sm:p-8"
      >
        <div
          className="absolute left-1/2 top-1/3 -z-0 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 animate-spin-slow opacity-20"
          style={{ background: 'repeating-conic-gradient(#fde047 0deg 12deg, transparent 12deg 24deg)' }}
        />
        <div className="relative">
          <Mascot size={160} mood="cheer" />
          <h1 className="mt-2 font-display text-4xl font-extrabold text-violet-600 sm:text-5xl">{title}</h1>
          <p className="mt-1 text-lg font-bold text-slate-500 sm:text-xl">{subtitle}</p>
          {stars !== undefined && (
            <div className="emoji mt-4 flex justify-center gap-2">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.4 + i * 0.25, type: 'spring', stiffness: 260, damping: 12 }}
                  className={`text-5xl sm:text-6xl ${i < stars ? '' : 'opacity-25 grayscale'}`}
                >
                  ⭐
                </motion.span>
              ))}
            </div>
          )}
          <div className="mt-7 flex flex-col flex-wrap justify-center gap-3 sm:flex-row">
            {actions.map((a) => {
              const cls = `chunky inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-lg font-extrabold text-white transition active:translate-y-1 ${a.className}`;
              const inner = (
                <>
                  <span className="emoji">{a.emoji}</span> {a.label}
                </>
              );
              return a.href ? (
                <Link key={a.label} href={a.href} onClick={() => sfx.pop()} className={cls}>
                  {inner}
                </Link>
              ) : (
                <button
                  key={a.label}
                  onClick={() => {
                    sfx.pop();
                    a.onClick?.();
                  }}
                  className={cls}
                >
                  {inner}
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
