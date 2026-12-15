import type { Item, ShapeKind } from '@/lib/data';
import { colorFor } from '@/lib/utils';
import KawaiiFace from './KawaiiFace';

const SIZES = { xl: 220, lg: 160, md: 100, sm: 60, xs: 44 } as const;
export type IllustrationSize = keyof typeof SIZES;

function starPoints(cx: number, cy: number, R: number, r: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const rad = i % 2 === 0 ? R : r;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

function ShapeArt({ kind, fill, px }: { kind: ShapeKind; fill: string; px: number }) {
  const common = { fill, stroke: fill, strokeWidth: 6, strokeLinejoin: 'round' as const };
  let el: JSX.Element;
  let face = { cx: 50, cy: 52, s: 1 };
  switch (kind) {
    case 'circle':
      el = <circle cx={50} cy={50} r={42} {...common} />;
      break;
    case 'square':
      el = <rect x={10} y={10} width={80} height={80} rx={8} {...common} />;
      break;
    case 'triangle':
      el = <polygon points="50,10 92,88 8,88" {...common} />;
      face = { cx: 50, cy: 64, s: 0.85 };
      break;
    case 'star':
      el = <polygon points={starPoints(50, 54, 46, 20)} {...common} />;
      face = { cx: 50, cy: 57, s: 0.72 };
      break;
    case 'heart':
      el = <path d="M50 88 C 22 70 6 52 8 32 C 10 14 34 8 50 26 C 66 8 90 14 92 32 C 94 52 78 70 50 88 Z" {...common} />;
      face = { cx: 50, cy: 46, s: 0.9 };
      break;
    case 'rectangle':
      el = <rect x={4} y={24} width={92} height={52} rx={8} {...common} />;
      break;
    case 'oval':
      el = <ellipse cx={50} cy={50} rx={45} ry={30} {...common} />;
      break;
    case 'diamond':
      el = <polygon points="50,6 92,50 50,94 8,50" {...common} />;
      face = { cx: 50, cy: 52, s: 0.85 };
      break;
  }
  return (
    <svg width={px} height={px} viewBox="0 0 100 100" className="overflow-visible drop-shadow-md">
      {el}
      <KawaiiFace {...face} />
    </svg>
  );
}

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 90;
};

function ColorBlob({ color, px }: { color: string; px: number }) {
  const dark = isDark(color);
  const white = color.toLowerCase() === '#ffffff';
  const stroke = white ? '#d1d5db' : color;
  return (
    <svg width={px} height={px} viewBox="0 0 100 100" className="overflow-visible drop-shadow-md">
      <path
        d="M50 6 C 74 4 94 22 94 46 C 95 72 78 94 52 94 C 26 95 6 78 6 52 C 5 26 24 7 50 6 Z"
        fill={color}
        stroke={stroke}
        strokeWidth={white ? 3 : 0}
      />
      <circle cx={14} cy={88} r={5} fill={color} stroke={stroke} strokeWidth={white ? 2 : 0} />
      <circle cx={90} cy={14} r={3.5} fill={color} stroke={stroke} strokeWidth={white ? 2 : 0} />
      <ellipse cx={30} cy={27} rx={10} ry={6} fill="#fff" opacity={dark ? 0.25 : 0.5} transform="rotate(-30 30 27)" />
      <KawaiiFace cx={50} cy={54} s={1.1} dark={dark} />
    </svg>
  );
}

function NumberArt({ n, emoji, px }: { n: number; emoji: string; px: number }) {
  const showDots = px >= 100;
  const f = px * (n <= 2 ? 0.3 : n <= 4 ? 0.2 : n <= 6 ? 0.15 : 0.12);
  const perRow = n <= 3 ? n : n === 4 ? 2 : 5;
  return (
    <div style={{ width: px, height: px }} className="flex flex-col items-center justify-center">
      <span
        className="bubbly-text font-display font-extrabold leading-none"
        style={{ fontSize: px * (showDots ? 0.46 : 0.8), color: colorFor(n) }}
      >
        {n}
      </span>
      {showDots && (
        <div className="emoji mt-1 flex flex-wrap justify-center leading-tight" style={{ fontSize: f, maxWidth: f * 1.3 * perRow }}>
          {Array.from({ length: n }, (_, i) => (
            <span key={i}>{emoji}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function LetterArt({ letter, emoji, px }: { letter: string; emoji: string; px: number }) {
  const c = colorFor(letter.charCodeAt(0));
  if (px < 100) {
    return (
      <span className="bubbly-text font-display font-extrabold leading-none" style={{ fontSize: px * 0.75, color: c }}>
        {letter}
      </span>
    );
  }
  return (
    <div style={{ width: px, height: px }} className="relative flex items-center justify-center">
      <span className="bubbly-text font-display font-extrabold leading-none" style={{ fontSize: px * 0.52, color: c }}>
        {letter}
        <span style={{ fontSize: px * 0.34 }}>{letter.toLowerCase()}</span>
      </span>
      <span className="emoji absolute -bottom-1 -right-3" style={{ fontSize: px * 0.3 }}>
        {emoji}
      </span>
    </div>
  );
}

/** Picture for a vocabulary item: emoji, kawaii shape, colour blob, counting or letter art. */
export default function Illustration({ item, size = 'lg', px: custom }: { item: Item; size?: IllustrationSize; px?: number }) {
  const px = custom ?? SIZES[size];
  if (item.shape) return <ShapeArt kind={item.shape} fill={item.fill ?? '#60a5fa'} px={px} />;
  if (item.color) return <ColorBlob color={item.color} px={px} />;
  if (item.count) return <NumberArt n={item.count} emoji={item.emoji ?? '⭐'} px={px} />;
  if (item.letter) return <LetterArt letter={item.letter} emoji={item.emoji ?? ''} px={px} />;
  return (
    <span className="emoji inline-block select-none leading-none" style={{ fontSize: px * 0.78 }}>
      {item.emoji}
    </span>
  );
}

/** Smaller picture on phones, bigger from the sm breakpoint (640px) up. */
export function RIllustration({ item, mobile, desktop }: { item: Item; mobile: IllustrationSize; desktop: IllustrationSize }) {
  return (
    <>
      <span className="sm:hidden">
        <Illustration item={item} size={mobile} />
      </span>
      <span className="hidden sm:block">
        <Illustration item={item} size={desktop} />
      </span>
    </>
  );
}
