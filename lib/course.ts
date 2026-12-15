import { getTopic, type Item, type Topic } from './data';

export type NodeKind = 'lesson' | 'chest' | 'review';

/** One stop on the adventure map. */
export interface PathNode {
  id: string;
  kind: NodeKind;
  /** index of the unit (island) */
  unit: number;
  topicId: string;
  /** lesson number inside the island (0 for chest / review) */
  n: number;
  words: Item[];
}

export interface Unit {
  topic: Topic;
  nodes: PathNode[];
}

/** Island order: concrete, picture-friendly topics first, letters last. */
const ORDER = ['animals', 'colors', 'numbers', 'fruits', 'shapes', 'body', 'vehicles', 'feelings', 'alphabet'];

/** Split into `parts` groups of near-equal size (bigger groups first). */
function split<T>(arr: T[], parts: number): T[][] {
  const out: T[][] = [];
  let start = 0;
  for (let i = 0; i < parts; i++) {
    const size = Math.ceil((arr.length - start) / (parts - i));
    out.push(arr.slice(start, start + size));
    start += size;
  }
  return out;
}

export const units: Unit[] = ORDER.map((id, u) => {
  const topic = getTopic(id)!;
  const groups = split(topic.items, Math.ceil(topic.items.length / 5));
  const nodes: PathNode[] = groups.map((words, i) => ({ id: `${id}-${i + 1}`, kind: 'lesson', unit: u, topicId: id, n: i + 1, words }));
  // a treasure chest after the second lesson, a review at the end of the island
  nodes.splice(Math.min(2, nodes.length), 0, { id: `${id}-chest`, kind: 'chest', unit: u, topicId: id, n: 0, words: [] });
  nodes.push({ id: `${id}-review`, kind: 'review', unit: u, topicId: id, n: 0, words: topic.items });
  return { topic, nodes };
});

export const allNodes = units.flatMap((u) => u.nodes);
export const getNode = (id: string) => allNodes.find((n) => n.id === id);
export const lessonCount = allNodes.filter((n) => n.kind !== 'chest').length;

export const nodeTitle = (node: PathNode) =>
  node.kind === 'review' ? 'Ôn tập cả đảo' : node.kind === 'chest' ? 'Rương quà' : `Bài ${node.n}`;
