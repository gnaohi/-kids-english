import type { Topic } from '@/lib/data';
import { topics } from '@/lib/data';
import Illustration from './Illustration';

const BLOCKS = ['#ef4444', '#3b82f6', '#22c55e'];
const TILT = [-10, 5, -4];
const LIFT = [0, -0.18, 0.04];

/** Toy blocks: three white tiles with coloured letters/digits. Sized by font-size. */
function Blocks({ chars }: { chars: string[] }) {
  return (
    <div className="flex items-end" aria-hidden>
      {chars.map((c, i) => (
        <span
          key={c}
          className="-ml-[0.08em] flex h-[0.62em] w-[0.62em] items-center justify-center rounded-[0.14em] bg-white shadow-md first:ml-0"
          style={{ transform: `rotate(${TILT[i]}deg) translateY(${LIFT[i]}em)`, boxShadow: `inset 0 -0.06em 0 ${BLOCKS[i]}33, 0 4px 8px rgba(0,0,0,.15)` }}
        >
          <span className="font-display font-extrabold leading-none" style={{ color: BLOCKS[i], fontSize: '0.46em' }}>
            {c}
          </span>
        </span>
      ))}
    </div>
  );
}

const shapes = topics.find((t) => t.id === 'shapes')!.items;
const heart = shapes.find((s) => s.shape === 'heart')!;
const star = shapes.find((s) => s.shape === 'star')!;

/** Cover picture for a topic — custom art where emoji look dull, emoji otherwise. */
export default function TopicIcon({ topic, px }: { topic: Topic; px: number }) {
  switch (topic.id) {
    case 'alphabet':
      return (
        <div style={{ fontSize: px * 1.15 }}>
          <Blocks chars={['A', 'B', 'C']} />
        </div>
      );
    case 'numbers':
      return (
        <div style={{ fontSize: px * 1.15 }}>
          <Blocks chars={['1', '2', '3']} />
        </div>
      );
    case 'shapes':
      return (
        <div className="relative" style={{ width: px * 1.25, height: px }}>
          <span className="absolute bottom-0 left-0">
            <Illustration item={heart} px={px * 0.7} />
          </span>
          <span className="absolute right-0 top-0">
            <Illustration item={star} px={px * 0.75} />
          </span>
        </div>
      );
    default:
      return (
        <span className="emoji block leading-none" style={{ fontSize: px * 0.95 }}>
          {topic.emoji}
        </span>
      );
  }
}
