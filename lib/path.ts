import { useEffect, useState } from 'react';
import { allNodes } from './course';

/** Progress on the adventure map: stars earned per node (chest = 2 bonus stars). */
export type PathState = { done: Record<string, number>; free: boolean };

const KEY = 'ke-path-v1';
const EVT = 'ke-path';

export function loadPath(): PathState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    return { done: s?.done ?? {}, free: !!s?.free };
  } catch {
    return { done: {}, free: false };
  }
}

function save(s: PathState) {
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event(EVT));
}

export function completeNode(id: string, stars: number) {
  const s = loadPath();
  s.done[id] = Math.max(s.done[id] ?? 0, stars);
  save(s);
}

export function setFreeMode(free: boolean) {
  save({ ...loadPath(), free });
}

export const pathStars = (s: PathState) => Object.values(s.done).reduce((a, b) => a + b, 0);

/** The first node not finished yet — where the child should go next. */
export const currentNode = (s: PathState) => allNodes.find((n) => !(n.id in s.done));

export const isUnlocked = (s: PathState, id: string) => s.free || id in s.done || currentNode(s)?.id === id;

export function usePath(): PathState & { ready: boolean } {
  const [s, setS] = useState<PathState & { ready: boolean }>({ done: {}, free: false, ready: false });
  useEffect(() => {
    const sync = () => setS({ ...loadPath(), ready: true });
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return s;
}
