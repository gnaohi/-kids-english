import { useEffect, useState } from 'react';

export type TopicProgress = { learned?: boolean; quiz?: number; memory?: boolean };
export type Progress = Record<string, TopicProgress>;

const KEY = 'ke-progress-v1';
const EVT = 'ke-progress';
export const MAX_STARS = 5; // learned (1) + quiz (up to 3) + memory (1)

export function loadProgress(): Progress {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}

export function updateProgress(topicId: string, patch: TopicProgress) {
  const all = loadProgress();
  const cur = all[topicId] ?? {};
  all[topicId] = {
    learned: !!(cur.learned || patch.learned),
    memory: !!(cur.memory || patch.memory),
    quiz: Math.max(cur.quiz ?? 0, patch.quiz ?? 0),
  };
  localStorage.setItem(KEY, JSON.stringify(all));
  window.dispatchEvent(new Event(EVT));
}

export const starsOf = (p?: TopicProgress) =>
  p ? (p.learned ? 1 : 0) + (p.quiz ?? 0) + (p.memory ? 1 : 0) : 0;

export function useProgress(): Progress {
  const [p, setP] = useState<Progress>({});
  useEffect(() => {
    const sync = () => setP(loadProgress());
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return p;
}
