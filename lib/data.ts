export type ShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'star'
  | 'heart'
  | 'rectangle'
  | 'oval'
  | 'diamond';

export interface Item {
  id: string;
  word: string;
  vi: string;
  emoji?: string;
  /** colors topic: the swatch colour */
  color?: string;
  /** shapes topic */
  shape?: ShapeKind;
  fill?: string;
  /** numbers topic */
  count?: number;
  /** alphabet topic */
  letter?: string;
  /** custom sentence to speak on the flashcard */
  phrase?: string;
}

export interface Topic {
  id: string;
  title: string;
  vi: string;
  emoji: string;
  /** tailwind gradient classes, e.g. "from-rose-400 to-pink-500" */
  gradient: string;
  accent: string;
  items: Item[];
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const it = (word: string, vi: string, emoji: string, extra: Partial<Item> = {}): Item => ({
  id: slug(word),
  word,
  vi,
  emoji,
  ...extra,
});

const abc = (letter: string, word: string, vi: string, emoji: string, phrase?: string) =>
  it(word, vi, emoji, { letter, phrase: phrase ?? `${letter}. ${letter} is for ${word}.` });

export const topics: Topic[] = [
  {
    id: 'alphabet',
    title: 'ABC',
    vi: 'Bảng chữ cái',
    emoji: '🔤',
    gradient: 'from-rose-400 to-pink-500',
    accent: '#ec4899',
    items: [
      abc('A', 'Apple', 'quả táo', '🍎'),
      abc('B', 'Ball', 'quả bóng', '⚽'),
      abc('C', 'Cat', 'con mèo', '🐱'),
      abc('D', 'Dog', 'con chó', '🐶'),
      abc('E', 'Elephant', 'con voi', '🐘'),
      abc('F', 'Fish', 'con cá', '🐟'),
      abc('G', 'Giraffe', 'hươu cao cổ', '🦒'),
      abc('H', 'House', 'ngôi nhà', '🏠'),
      abc('I', 'Ice cream', 'cây kem', '🍦'),
      abc('J', 'Juice', 'nước ép', '🧃'),
      abc('K', 'Kite', 'cái diều', '🪁'),
      abc('L', 'Lion', 'sư tử', '🦁'),
      abc('M', 'Moon', 'mặt trăng', '🌙'),
      abc('N', 'Noodles', 'mì sợi', '🍜'),
      abc('O', 'Owl', 'cú mèo', '🦉'),
      abc('P', 'Panda', 'gấu trúc', '🐼'),
      abc('Q', 'Queen', 'nữ hoàng', '👸'),
      abc('R', 'Rainbow', 'cầu vồng', '🌈'),
      abc('S', 'Sun', 'mặt trời', '☀️'),
      abc('T', 'Tiger', 'con hổ', '🐯'),
      abc('U', 'Umbrella', 'cái ô', '☂️'),
      abc('V', 'Violin', 'đàn vi-ô-lông', '🎻'),
      abc('W', 'Whale', 'cá voi', '🐳'),
      abc('X', 'Fox', 'con cáo (chữ X ở cuối)', '🦊', 'X. X is in fox.'),
      abc('Y', 'Yo-yo', 'con quay yo-yo', '🪀'),
      abc('Z', 'Zebra', 'ngựa vằn', '🦓'),
    ],
  },
  {
    id: 'numbers',
    title: 'Numbers',
    vi: 'Số đếm',
    emoji: '🔢',
    gradient: 'from-sky-400 to-indigo-500',
    accent: '#6366f1',
    items: [
      it('One', 'một', '🍎', { count: 1 }),
      it('Two', 'hai', '🐱', { count: 2 }),
      it('Three', 'ba', '🎈', { count: 3 }),
      it('Four', 'bốn', '⭐', { count: 4 }),
      it('Five', 'năm', '🍓', { count: 5 }),
      it('Six', 'sáu', '🐟', { count: 6 }),
      it('Seven', 'bảy', '🌸', { count: 7 }),
      it('Eight', 'tám', '🐞', { count: 8 }),
      it('Nine', 'chín', '🍪', { count: 9 }),
      it('Ten', 'mười', '🦋', { count: 10 }),
    ],
  },
  {
    id: 'colors',
    title: 'Colors',
    vi: 'Màu sắc',
    emoji: '🎨',
    gradient: 'from-pink-400 via-purple-400 to-sky-400',
    accent: '#a855f7',
    items: [
      it('Red', 'màu đỏ', '', { color: '#ff5a5f' }),
      it('Blue', 'màu xanh dương', '', { color: '#3b82f6' }),
      it('Yellow', 'màu vàng', '', { color: '#facc15' }),
      it('Green', 'màu xanh lá', '', { color: '#22c55e' }),
      it('Orange', 'màu cam', '', { color: '#fb923c' }),
      it('Purple', 'màu tím', '', { color: '#a855f7' }),
      it('Pink', 'màu hồng', '', { color: '#f472b6' }),
      it('Brown', 'màu nâu', '', { color: '#a16207' }),
      it('Black', 'màu đen', '', { color: '#1f2937' }),
      it('White', 'màu trắng', '', { color: '#ffffff' }),
    ],
  },
  {
    id: 'animals',
    title: 'Animals',
    vi: 'Con vật',
    emoji: '🐼',
    gradient: 'from-orange-400 to-amber-600',
    accent: '#f97316',
    items: [
      it('Cat', 'con mèo', '🐱'),
      it('Dog', 'con chó', '🐶'),
      it('Rabbit', 'con thỏ', '🐰'),
      it('Elephant', 'con voi', '🐘'),
      it('Lion', 'sư tử', '🦁'),
      it('Monkey', 'con khỉ', '🐵'),
      it('Duck', 'con vịt', '🦆'),
      it('Cow', 'con bò', '🐮'),
      it('Frog', 'con ếch', '🐸'),
      it('Penguin', 'chim cánh cụt', '🐧'),
      it('Bear', 'con gấu', '🐻'),
      it('Pig', 'con lợn', '🐷'),
    ],
  },
  {
    id: 'fruits',
    title: 'Fruits',
    vi: 'Trái cây',
    emoji: '🍓',
    gradient: 'from-green-400 to-emerald-600',
    accent: '#16a34a',
    items: [
      it('Apple', 'quả táo', '🍎'),
      it('Banana', 'quả chuối', '🍌'),
      it('Grapes', 'quả nho', '🍇'),
      it('Orange', 'quả cam', '🍊'),
      it('Strawberry', 'dâu tây', '🍓'),
      it('Watermelon', 'dưa hấu', '🍉'),
      it('Pineapple', 'quả dứa', '🍍'),
      it('Mango', 'quả xoài', '🥭'),
      it('Cherry', 'anh đào', '🍒'),
      it('Peach', 'quả đào', '🍑'),
      it('Lemon', 'chanh vàng', '🍋'),
      it('Coconut', 'quả dừa', '🥥'),
    ],
  },
  {
    id: 'shapes',
    title: 'Shapes',
    vi: 'Hình khối',
    emoji: '🔷',
    gradient: 'from-cyan-400 to-blue-500',
    accent: '#3b82f6',
    items: [
      it('Circle', 'hình tròn', '', { shape: 'circle', fill: '#f87171' }),
      it('Square', 'hình vuông', '', { shape: 'square', fill: '#60a5fa' }),
      it('Triangle', 'hình tam giác', '', { shape: 'triangle', fill: '#34d399' }),
      it('Star', 'ngôi sao', '', { shape: 'star', fill: '#fbbf24' }),
      it('Heart', 'trái tim', '', { shape: 'heart', fill: '#f472b6' }),
      it('Rectangle', 'hình chữ nhật', '', { shape: 'rectangle', fill: '#a78bfa' }),
      it('Oval', 'hình bầu dục', '', { shape: 'oval', fill: '#fb923c' }),
      it('Diamond', 'hình thoi', '', { shape: 'diamond', fill: '#22d3ee' }),
    ],
  },
  {
    id: 'vehicles',
    title: 'Vehicles',
    vi: 'Xe cộ',
    emoji: '🚗',
    gradient: 'from-red-400 to-rose-600',
    accent: '#e11d48',
    items: [
      it('Car', 'ô tô', '🚗'),
      it('Bus', 'xe buýt', '🚌'),
      it('Train', 'tàu hỏa', '🚂'),
      it('Airplane', 'máy bay', '✈️'),
      it('Boat', 'con thuyền', '⛵'),
      it('Bicycle', 'xe đạp', '🚲'),
      it('Scooter', 'xe máy', '🛵'),
      it('Truck', 'xe tải', '🚚'),
      it('Helicopter', 'trực thăng', '🚁'),
      it('Rocket', 'tên lửa', '🚀'),
      it('Fire truck', 'xe cứu hỏa', '🚒'),
    ],
  },
  {
    id: 'body',
    title: 'My Body',
    vi: 'Cơ thể bé',
    emoji: '🧒',
    gradient: 'from-teal-400 to-emerald-500',
    accent: '#0d9488',
    items: [
      it('Face', 'khuôn mặt', '😊'),
      it('Eye', 'con mắt', '👁️'),
      it('Ear', 'cái tai', '👂'),
      it('Nose', 'cái mũi', '👃'),
      it('Mouth', 'cái miệng', '👄'),
      it('Tooth', 'cái răng', '🦷'),
      it('Hand', 'bàn tay', '✋'),
      it('Arm', 'cánh tay', '💪'),
      it('Leg', 'cái chân', '🦵'),
      it('Foot', 'bàn chân', '🦶'),
    ],
  },
  {
    id: 'feelings',
    title: 'Feelings',
    vi: 'Cảm xúc',
    emoji: '😄',
    gradient: 'from-violet-400 to-purple-600',
    accent: '#7c3aed',
    items: [
      it('Happy', 'vui vẻ', '😄'),
      it('Sad', 'buồn', '😢'),
      it('Angry', 'tức giận', '😠'),
      it('Sleepy', 'buồn ngủ', '😴'),
      it('Scared', 'sợ hãi', '😨'),
      it('Surprised', 'ngạc nhiên', '😲'),
      it('Silly', 'nghịch ngợm', '🤪'),
      it('Sick', 'bị ốm', '🤒'),
      it('Cool', 'ngầu', '😎'),
    ],
  },
];

export const getTopic = (id: string) => topics.find((t) => t.id === id);

/** What the child should recognise: the letter for ABC, otherwise the word. */
export const label = (item: Item) => item.letter ?? item.word;

/** Sentence spoken on a flashcard. */
export const sayText = (item: Item) => item.phrase ?? item.word;

/** Spoken question in the quiz. */
export function questionText(topicId: string, item: Item) {
  switch (topicId) {
    case 'alphabet':
      return `Find the letter ${item.letter}`;
    case 'numbers':
      return `Find number ${item.word.toLowerCase()}`;
    case 'colors':
      return `Find the color ${item.word.toLowerCase()}`;
    case 'feelings':
      return `Who is ${item.word.toLowerCase()}?`;
    default:
      return `Where is the ${item.word.toLowerCase()}?`;
  }
}
