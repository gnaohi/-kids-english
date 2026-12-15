import type { PathNode } from './course';
import { getTopic, type Item } from './data';
import { pick, shuffle } from './utils';

export type Step =
  | { kind: 'intro'; word: Item }
  | { kind: 'listen'; word: Item; options: Item[] } // hear it -> tap the picture
  | { kind: 'pick'; word: Item; options: Item[] } // see the picture -> tap the word
  | { kind: 'match'; words: Item[] } // pair pictures with words
  | { kind: 'speak'; word: Item } // say it into the mic
  | { kind: 'spell'; word: Item; tiles: string[] }; // build the word from letter tiles

const others = (w: Item, pool: Item[], n: number) => shuffle(pool.filter((p) => p.id !== w.id)).slice(0, n);
const listen = (w: Item, pool: Item[]): Step => ({ kind: 'listen', word: w, options: shuffle([w, ...others(w, pool, 3)]) });
const pickWord = (w: Item, pool: Item[]): Step => ({ kind: 'pick', word: w, options: shuffle([w, ...others(w, pool, 2)]) });

export const canSpell = (w: Item) => /^[A-Za-z]{2,7}$/.test(w.word);
const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');
const spell = (w: Item): Step => {
  const letters = w.word.toLowerCase().split('');
  const extra = shuffle(ABC.filter((c) => !letters.includes(c))).slice(0, 2);
  return { kind: 'spell', word: w, tiles: shuffle([...letters, ...extra]) };
};

/** A fresh copy of a missed question (new option order) to retry at the end. */
export function retry(step: Step, pool: Item[]): Step {
  switch (step.kind) {
    case 'listen':
      return listen(step.word, pool);
    case 'pick':
      return pickWord(step.word, pool);
    case 'spell':
      return spell(step.word);
    default:
      return step;
  }
}

/** Mixed exercises for one map node: ~12–15 short steps, about 3–5 minutes. */
export function buildSteps(node: PathNode): Step[] {
  const pool = getTopic(node.topicId)!.items;

  if (node.kind === 'review') {
    const ws = shuffle(pool);
    const at = (i: number) => ws[i % ws.length];
    const steps: Step[] = [
      listen(at(0), pool),
      pickWord(at(1), pool),
      listen(at(2), pool),
      { kind: 'match', words: ws.slice(3, 7) },
      pickWord(at(7), pool),
      listen(at(8), pool),
    ];
    const sp = ws.find(canSpell);
    if (sp) steps.push(spell(sp));
    steps.push({ kind: 'speak', word: at(1) }, pickWord(at(0), pool));
    return steps;
  }

  const ws = node.words;
  const steps: Step[] = [];
  // introduce two words, then practise them straight away
  for (let i = 0; i < ws.length; i += 2) {
    const pair = ws.slice(i, i + 2);
    pair.forEach((w) => steps.push({ kind: 'intro', word: w }));
    pair.forEach((w, j) => steps.push(j === 0 ? listen(w, pool) : pickWord(w, pool)));
  }
  if (ws.length >= 3) steps.push({ kind: 'match', words: shuffle(ws).slice(0, 4) });
  steps.push({ kind: 'speak', word: pick(ws) });
  const spellable = ws.filter(canSpell);
  if (spellable.length) steps.push(spell(pick(spellable)));
  steps.push(listen(pick(ws), pool));
  return steps;
}
