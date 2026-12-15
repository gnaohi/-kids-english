'use client';
import Link from 'next/link';
import { sfx } from '@/lib/sound';

export default function BackButton({ href, label = 'Quay lại' }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      onClick={() => sfx.pop()}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 font-extrabold text-slate-600 shadow-sm transition hover:bg-white active:scale-95"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
      {label}
    </Link>
  );
}
