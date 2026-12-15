'use client';
import Link from 'next/link';
import { useState } from 'react';
import { allNodes, lessonCount, nodeTitle, units } from '@/lib/course';
import { currentNode, usePath } from '@/lib/path';
import { sfx } from '@/lib/sound';
import { speak } from '@/lib/speech';
import PathMap from './map/PathMap';
import Mascot from './Mascot';
import RainbowText from './RainbowText';

const GREETINGS = [
  { say: "Hello! I'm Ollie the owl. Let's go on an English adventure!", show: "I'm Ollie! 🦉" },
  { say: 'Follow the path and collect stars!', show: 'Đi theo con đường nhé! ⭐' },
  { say: 'You are a super star!', show: 'You are a super star! 🌟' },
];

export default function HomeClient() {
  const path = usePath();
  const cur = currentNode(path);
  const done = allNodes.filter((n) => n.kind !== 'chest' && n.id in path.done).length;
  const [g, setG] = useState(-1);
  const greet = () => {
    const next = (g + 1) % GREETINGS.length;
    setG(next);
    speak(GREETINGS[next].say);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-36 sm:pb-44">
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-2 pb-6 pt-1 sm:flex-row sm:gap-8 sm:pt-4">
        <Mascot size={160} message={g < 0 ? 'Hello! Bấm vào tớ nhé 👋' : GREETINGS[g].show} onClick={greet} />
        <div className="text-center sm:text-left">
          <h1 className="text-[2.4rem] sm:text-5xl md:text-6xl">
            <RainbowText text="Bé Vui Học" />
            <RainbowText text="Tiếng Anh!" offset={10} />
          </h1>
          <p className="mt-1 font-bold text-slate-600">
            Đã học {done}/{lessonCount} bài · đi hết bản đồ để thành siêu sao 🌟
          </p>
          {cur && (
            cur.kind === 'chest' ? (
              <button
                type="button"
                onClick={() => document.getElementById(`node-${cur.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                className="chunky mt-3 inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 font-display text-lg font-extrabold text-white transition active:translate-y-1"
              >
                🎁 Có rương quà đang chờ!
              </button>
            ) : (
              <Link
                href={`/lesson/${cur.id}`}
                onClick={() => sfx.pop()}
                className="chunky mt-3 inline-flex items-center gap-2 rounded-2xl bg-violet-500 px-6 py-3 font-display text-lg font-extrabold text-white transition active:translate-y-1"
              >
                ▶ {done ? 'Học tiếp' : 'Bắt đầu'}: {units[cur.unit].topic.title} · {nodeTitle(cur)}
              </Link>
            )
          )}
        </div>
      </section>
      <PathMap path={path} />
    </div>
  );
}
