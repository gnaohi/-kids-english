import type { CSSProperties } from 'react';
import KawaiiFace from './KawaiiFace';

function Cloud({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 200 100" className={`cloud ${className}`} style={style}>
      <path d="M50 82 C 18 82 12 50 40 46 C 40 20 78 14 90 36 C 102 12 142 16 144 44 C 174 40 186 82 150 82 Z" fill="white" />
    </svg>
  );
}

const SPARKLES = [
  { top: '14%', left: '8%', d: '0s' },
  { top: '30%', left: '45%', d: '0.8s' },
  { top: '52%', left: '88%', d: '1.6s' },
  { top: '70%', left: '20%', d: '0.4s' },
  { top: '10%', left: '62%', d: '1.2s' },
];

/** Animated sky: spinning sun with a face, drifting clouds, twinkles and hills. */
export default function SkyBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-sky-300 via-sky-100 to-amber-50">
      <div className="absolute -right-8 -top-8 hidden h-40 w-40 sm:block md:right-8 md:top-16">
        <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow">
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={48} y={2} width={4} height={14} rx={2} fill="#fbbf24" transform={`rotate(${i * 30} 50 50)`} />
          ))}
        </svg>
        <svg viewBox="0 0 100 100" className="absolute inset-0">
          <circle cx={50} cy={50} r={28} fill="#fde047" stroke="#facc15" strokeWidth={3} />
          <KawaiiFace cx={50} cy={50} s={0.85} />
        </svg>
      </div>

      <Cloud className="top-[9%] w-40" style={{ animationDuration: '60s', animationDelay: '-10s' }} />
      <Cloud className="top-[24%] w-56 opacity-90" style={{ animationDuration: '85s', animationDelay: '-45s' }} />
      <Cloud className="top-[42%] w-32 opacity-80" style={{ animationDuration: '50s', animationDelay: '-25s' }} />
      <Cloud className="top-[62%] w-48 opacity-70" style={{ animationDuration: '95s', animationDelay: '-70s' }} />

      {SPARKLES.map((s, i) => (
        <span key={i} className="absolute animate-twinkle text-2xl text-white" style={{ top: s.top, left: s.left, animationDelay: s.d }}>
          ✦
        </span>
      ))}

      <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="absolute bottom-0 h-28 w-full md:h-40">
        <path d="M0 120 C 240 40 480 40 720 110 C 960 180 1200 60 1440 100 L1440 200 L0 200 Z" fill="#bbf7d0" />
        <path d="M0 160 C 300 100 520 130 760 160 C 1000 190 1240 120 1440 150 L1440 200 L0 200 Z" fill="#86efac" />
      </svg>
    </div>
  );
}
