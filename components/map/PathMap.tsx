'use client';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { allNodes, nodeTitle, units, type PathNode, type Unit } from '@/lib/course';
import { burstAt } from '@/lib/confetti';
import { completeNode, currentNode, isUnlocked, setFreeMode, type PathState } from '@/lib/path';
import { sfx } from '@/lib/sound';
import { speak } from '@/lib/speech';
import Illustration from '../Illustration';
import Mascot from '../Mascot';
import TopicIcon from '../TopicIcon';

const ROW = 126; // vertical distance between stops
const AMP = 70; // how far the path swings left/right
const WAVE = [0, 0.75, 1.1, 0.75, 0, -0.75, -1.1, -0.75];
const TOP = 36; // room above the first stop for its "Bắt đầu!" bubble

type NodeState = 'done' | 'current' | 'open' | 'locked';

/** Darker shade of a hex colour for the 3D button edge. */
function shade(hex: string, f = 0.72) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(v * f).toString(16).padStart(2, '0');
  return `#${c(n >> 16)}${c((n >> 8) & 255)}${c(n & 255)}`;
}

function MiniStars({ n }: { n: number }) {
  return (
    <div className="mt-1.5 flex justify-center gap-0.5" aria-label={`${n}/3 sao`}>
      {[0, 1, 2].map((i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" aria-hidden>
          <path
            d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"
            fill={i < n ? '#facc15' : '#e2e8f0'}
            stroke="#fff"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  );
}

function NodeIcon({ node, state }: { node: PathNode; state: NodeState }) {
  const locked = state === 'locked';
  const inner =
    node.kind === 'chest' ? (
      <motion.span
        className="emoji block text-4xl"
        animate={state === 'current' ? { rotate: [0, -12, 12, -8, 8, 0] } : {}}
        transition={{ repeat: Infinity, duration: 1, repeatDelay: 1.2 }}
      >
        {state === 'done' ? '✨' : '🎁'}
      </motion.span>
    ) : node.kind === 'review' ? (
      <span className="emoji text-4xl">🏆</span>
    ) : (
      <Illustration item={node.words[0]} px={44} />
    );
  return <span className={locked ? 'opacity-50 grayscale' : ''}>{inner}</span>;
}

function UnitSection({
  unit,
  index,
  start,
  path,
  open,
  setOpen,
}: {
  unit: Unit;
  index: number;
  start: number;
  path: PathState;
  open: string | null;
  setOpen: (id: string | null) => void;
}) {
  const t = unit.topic;
  const cur = currentNode(path);
  const lessons = unit.nodes.filter((n) => n.kind !== 'chest');
  const doneCount = lessons.filter((n) => n.id in path.done).length;
  const pts = unit.nodes.map((_, i) => ({ x: WAVE[(start + i) % WAVE.length] * AMP, y: TOP + i * ROW + ROW / 2 }));
  const h = TOP + unit.nodes.length * ROW;
  const d = pts
    .map((p, i) =>
      i === 0 ? `M ${200 + p.x} ${p.y}` : `C ${200 + pts[i - 1].x} ${pts[i - 1].y + ROW / 2} ${200 + p.x} ${p.y - ROW / 2} ${200 + p.x} ${p.y}`,
    )
    .join(' ');

  const stateOf = (n: PathNode): NodeState =>
    n.id in path.done ? 'done' : cur?.id === n.id ? 'current' : isUnlocked(path, n.id) ? 'open' : 'locked';

  const openChest = (n: PathNode, el: HTMLElement | null) => {
    completeNode(n.id, 2);
    sfx.win();
    burstAt(el, 60);
    speak('Wow! Two bonus stars!');
    setOpen(null);
  };

  const openIdx = unit.nodes.findIndex((n) => n.id === open);
  const openNode = openIdx >= 0 ? unit.nodes[openIdx] : null;

  return (
    <section className="relative mb-4">
      {/* island banner — sticks under the top bar while scrolling through this island */}
      <div className="sticky top-[60px] z-20 pb-2 sm:top-[72px]">
        <div className={`chunky flex items-center gap-3 rounded-3xl bg-gradient-to-br px-4 py-3 text-white ${t.gradient}`}>
          <div className="shrink-0">
            <TopicIcon topic={t} px={44} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold opacity-90 sm:text-sm">
              Đảo {index + 1} · {doneCount}/{lessons.length} bài
            </p>
            <h2 className="truncate font-display text-2xl font-extrabold leading-tight drop-shadow">
              {t.title} <span className="text-base font-bold opacity-90">· {t.vi}</span>
            </h2>
          </div>
          <Link
            href={`/topic/${t.id}`}
            onClick={() => sfx.pop()}
            className="shrink-0 rounded-2xl bg-white/25 px-3 py-2 text-sm font-extrabold transition hover:bg-white/35"
          >
            <span className="emoji">🎮</span> <span className="hidden min-[400px]:inline">Luyện thêm</span>
          </Link>
        </div>
      </div>

      <div className="relative" style={{ height: h }}>
        <svg className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2" width={400} height={h} viewBox={`0 0 400 ${h}`} aria-hidden>
          <path d={d} fill="none" stroke={t.accent} strokeOpacity={0.35} strokeWidth={12} strokeLinecap="round" strokeDasharray="0.1 24" />
        </svg>

        {unit.nodes.map((n, i) => {
          const st = stateOf(n);
          const { x, y } = pts[i];
          const size = n.kind === 'review' ? 86 : 76;
          const side = x > 0 ? -1 : 1;
          return (
            <div key={n.id}>
              {/* Ollie stands next to the stop the child should do next */}
              {st === 'current' && (
                <div className="pointer-events-none absolute left-1/2 z-[1]" style={{ top: y, transform: `translate(calc(-50% + ${side * 138}px), -55%)` }}>
                  <Mascot size={84} />
                </div>
              )}
              {/* a few floating pictures from the island decorate the way */}
              {st !== 'current' && n.kind === 'lesson' && i % 3 === 1 && n.words[1] && (
                <div className="pointer-events-none absolute left-1/2 opacity-90" style={{ top: y, transform: `translate(calc(-50% + ${side * 140}px), -50%)` }}>
                  <motion.div animate={{ rotate: [0, 6, -6, 0], y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 4 + i }}>
                    <Illustration item={n.words[1]} px={52} />
                  </motion.div>
                </div>
              )}

              <div id={`node-${n.id}`} className="absolute left-1/2 z-[2]" style={{ top: y, transform: `translate(calc(-50% + ${x}px), -50%)` }}>
                {st === 'current' && (
                  <motion.div
                    className="absolute -top-11 left-1/2 whitespace-nowrap rounded-2xl border-2 border-slate-200 bg-white px-3 py-1 font-display text-base font-extrabold"
                    style={{ color: t.accent, x: '-50%' }}
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.4 }}
                  >
                    {n.kind === 'chest' ? 'Mở quà!' : 'Bắt đầu!'}
                    <span className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-slate-200 bg-white" />
                  </motion.div>
                )}
                <motion.button
                  type="button"
                  data-keep-open
                  onClick={() => {
                    sfx.pop();
                    setOpen(open === n.id ? null : n.id);
                  }}
                  whileTap={{ scale: 0.92, y: 4 }}
                  className="relative flex items-center justify-center rounded-full"
                  style={{
                    width: size,
                    height: size,
                    background: st === 'locked' ? '#e2e8f0' : t.accent,
                    boxShadow: `0 8px 0 ${st === 'locked' ? '#cbd5e1' : shade(t.accent)}, inset 0 -6px 0 rgba(0,0,0,.08)`,
                  }}
                  aria-label={`${t.title} ${nodeTitle(n)}${st === 'locked' ? ' (đang khoá)' : st === 'done' ? ' (đã xong)' : ''}`}
                >
                  {st === 'current' && (
                    <motion.span
                      className="absolute -inset-2 rounded-full border-4"
                      style={{ borderColor: t.accent }}
                      animate={{ scale: [1, 1.18], opacity: [0.7, 0] }}
                      transition={{ repeat: Infinity, duration: 1.4 }}
                    />
                  )}
                  <span className="flex h-[78%] w-[78%] items-center justify-center rounded-full bg-white/25">
                    <NodeIcon node={n} state={st} />
                  </span>
                  {st === 'locked' && <span className="emoji absolute -bottom-1 -right-1 rounded-full bg-white px-1 text-sm shadow">🔒</span>}
                  {st === 'done' && n.kind !== 'chest' && (
                    <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-sm font-extrabold text-white shadow">
                      ✓
                    </span>
                  )}
                </motion.button>
                {st === 'done' && n.kind !== 'chest' && <MiniStars n={path.done[n.id]} />}
              </div>
            </div>
          );
        })}

        {/* popover for the tapped stop */}
        <AnimatePresence>
          {openNode && (
            <Popover
              key={openNode.id}
              node={openNode}
              state={stateOf(openNode)}
              accent={t.accent}
              x={pts[openIdx].x}
              top={pts[openIdx].y + (openNode.kind === 'review' ? 43 : 38) + 22}
              onChest={openChest}
            />
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function Popover({
  node,
  state,
  accent,
  x,
  top,
  onChest,
}: {
  node: PathNode;
  state: NodeState;
  accent: string;
  x: number;
  top: number;
  onChest: (n: PathNode, el: HTMLElement | null) => void;
}) {
  const locked = state === 'locked';
  const bg = locked ? '#94a3b8' : accent;
  const topic = units[node.unit].topic;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 26 }}
      className="absolute left-1/2 z-30 w-[min(320px,calc(100vw-32px))] rounded-3xl p-4 text-white shadow-xl"
      style={{ top, background: bg, x: '-50%' }}
      data-keep-open
    >
      <span className="absolute -top-2 h-4 w-4 rotate-45" style={{ left: `calc(50% + ${x}px - 8px)`, background: bg }} />
      <p className="font-display text-xl font-extrabold">
        {topic.title} · {nodeTitle(node)}
      </p>
      {node.kind === 'lesson' && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {node.words.map((w) => (
            <span key={w.id} className="flex items-center gap-1 rounded-full bg-white/25 py-0.5 pl-1 pr-2.5 text-sm font-bold">
              <Illustration item={w} px={22} />
              {w.word}
            </span>
          ))}
        </div>
      )}
      {node.kind === 'review' && <p className="mt-1 font-bold opacity-95">Ôn lại các từ của đảo {topic.vi.toLowerCase()} để nhận cúp!</p>}
      {node.kind === 'chest' && <p className="mt-1 font-bold opacity-95">Mở rương để nhận 2 ⭐ thưởng!</p>}

      {locked ? (
        <p className="mt-3 rounded-2xl bg-white/20 px-3 py-2 text-sm font-bold">🔒 Hoàn thành bài trước để mở khoá nhé!</p>
      ) : node.kind === 'chest' ? (
        state === 'done' ? (
          <p className="mt-3 rounded-2xl bg-white/20 px-3 py-2 text-sm font-bold">✨ Bé đã mở rương này rồi!</p>
        ) : (
          <button
            type="button"
            onClick={(e) => onChest(node, e.currentTarget)}
            className="mt-3 w-full rounded-2xl bg-white py-3 font-display text-lg font-extrabold shadow-[0_5px_0_rgba(0,0,0,.15)] active:translate-y-1"
            style={{ color: accent }}
          >
            🎁 Mở rương
          </button>
        )
      ) : (
        <Link
          href={`/lesson/${node.id}`}
          onClick={() => sfx.pop()}
          className="mt-3 block w-full rounded-2xl bg-white py-3 text-center font-display text-lg font-extrabold shadow-[0_5px_0_rgba(0,0,0,.15)] active:translate-y-1"
          style={{ color: accent }}
        >
          {state === 'done' ? '🔄 Học lại' : 'Bắt đầu · +3 ⭐'}
        </Link>
      )}
    </motion.div>
  );
}

export default function PathMap({ path }: { path: PathState & { ready: boolean } }) {
  const [open, setOpen] = useState<string | null>(null);
  const cur = currentNode(path);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('[data-keep-open]')) setOpen(null);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  // after a lesson (/?focus=...) or on return, bring the next stop into view
  useEffect(() => {
    if (!path.ready) return;
    const focus = new URLSearchParams(window.location.search).get('focus');
    if (focus) window.history.replaceState(null, '', '/');
    if (!cur || (!focus && cur.id === allNodes[0].id)) return;
    const t = setTimeout(() => document.getElementById(`node-${cur.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path.ready]);

  let start = 0;
  return (
    <div className="relative mx-auto max-w-xl">
      {units.map((u, i) => {
        const s = start;
        start += u.nodes.length;
        return <UnitSection key={u.topic.id} unit={u} index={i} start={s} path={path} open={open} setOpen={setOpen} />;
      })}

      {!cur && (
        <div className="card-chunky mx-auto mt-4 max-w-sm p-6 text-center">
          <div className="emoji text-6xl">🏆</div>
          <p className="mt-2 font-display text-2xl font-extrabold text-violet-600">Bé đã đi hết bản đồ!</p>
          <p className="font-bold text-slate-500">Vào “Luyện thêm” ở mỗi đảo để chơi tiếp nhé.</p>
        </div>
      )}

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => setFreeMode(!path.free)}
          className="rounded-full bg-white/85 px-4 py-2 text-sm font-bold text-slate-600 shadow-sm"
        >
          {path.free ? '🔓 Đang mở tất cả bài · bấm để khoá lại' : '🔒 Bố mẹ: mở tất cả bài'}
        </button>
      </div>
    </div>
  );
}
