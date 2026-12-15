'use client';
import { motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getTopic, label, questionText, type Item } from '@/lib/data';
import { burstAt, celebrate } from '@/lib/confetti';
import { updateProgress } from '@/lib/progress';
import { sfx } from '@/lib/sound';
import { speak } from '@/lib/speech';
import { pick, shuffle } from '@/lib/utils';
import BackButton from './BackButton';
import Celebration from './Celebration';
import { RIllustration } from './Illustration';
import Mascot from './Mascot';
import ProgressBar from './ProgressBar';

type Round = { target: Item; options: Item[] };
const PRAISE = ['Great!', 'Awesome!', 'Super!', 'Well done!', 'Yay!', 'Excellent!'];
const PRAISE_VI = ['Đúng rồi! 🎉', 'Giỏi quá! 🌟', 'Tuyệt vời! 💯', 'Xuất sắc! 🏆'];

function buildRounds(items: Item[], n: number): Round[] {
  return shuffle(items)
    .slice(0, n)
    .map((target) => ({
      target,
      options: shuffle([target, ...shuffle(items.filter((i) => i.id !== target.id)).slice(0, 3)]),
    }));
}

const starsFor = (score: number, total: number) => (score / total >= 0.85 ? 3 : score / total >= 0.5 ? 2 : 1);

export default function QuizClient({ id }: { id: string }) {
  const topic = getTopic(id)!;
  const total = Math.min(8, topic.items.length);
  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [r, setR] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState<number | null>(null);
  const [cheer, setCheer] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const start = useCallback(() => {
    setRounds(buildRounds(topic.items, total));
    setR(0);
    setWrong([]);
    setSolved(false);
    setScore(0);
    setStars(null);
  }, [topic.items, total]);

  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
  }, [start]);

  const round = rounds?.[r];
  const ask = useCallback(() => {
    if (round) speak(questionText(id, round.target));
  }, [round, id]);

  useEffect(() => {
    if (!round || stars !== null) return;
    const t = setTimeout(ask, 500);
    return () => clearTimeout(t);
  }, [round, stars, ask]);

  const choose = (opt: Item, el: HTMLElement) => {
    if (!round || solved) return;
    if (opt.id === round.target.id) {
      const firstTry = wrong.length === 0;
      const newScore = score + (firstTry ? 1 : 0);
      setSolved(true);
      setScore(newScore);
      setCheer(pick(PRAISE_VI));
      sfx.correct();
      burstAt(el);
      speak(`${pick(PRAISE)} ${label(round.target)}!`);
      timer.current = setTimeout(() => {
        if (r + 1 >= total) {
          const s = starsFor(newScore, total);
          setStars(s);
          updateProgress(id, { quiz: s });
          sfx.win();
          celebrate();
          speak('Hooray! You finished the quiz!');
        } else {
          setR(r + 1);
          setWrong([]);
          setSolved(false);
        }
      }, 1600);
    } else if (!wrong.includes(opt.id)) {
      setWrong((w) => [...w, opt.id]);
      sfx.wrong();
      speak(`Oops! That's ${label(opt)}. Try again!`);
    }
  };

  if (stars !== null) {
    return (
      <Celebration
        title={stars === 3 ? 'Xuất sắc!' : stars === 2 ? 'Giỏi lắm!' : 'Cố lên nhé!'}
        subtitle={`Bé trả lời đúng ngay lần đầu ${score}/${total} câu`}
        stars={stars}
        actions={[
          { label: 'Chơi lại', emoji: '🔄', onClick: start, className: 'bg-gradient-to-r from-amber-400 to-orange-500' },
          { label: 'Lật thẻ', emoji: '🃏', href: `/topic/${id}/memory`, className: 'bg-gradient-to-r from-fuchsia-400 to-pink-500' },
          { label: 'Chủ đề khác', emoji: '🎮', href: '/practice', className: 'bg-gradient-to-r from-sky-400 to-blue-500' },
        ]}
      />
    );
  }

  if (!round) return <div className="py-20 text-center text-2xl font-bold text-slate-500">Đang chuẩn bị... 🎲</div>;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-32 sm:pb-44">
      <div className="flex items-center gap-3">
        <BackButton href={`/topic/${id}`} />
        <ProgressBar value={(r + (solved ? 1 : 0)) / total} color={topic.accent} />
        <span className="rounded-full bg-white/85 px-3 py-1 font-extrabold text-amber-500">
          <span className="emoji">⭐</span> {score}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-center gap-1 sm:mt-4 md:gap-4">
        <div className="shrink-0">
          <Mascot size={100} mood={solved ? 'cheer' : 'happy'} />
        </div>
        <motion.div
          key={r}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 16 }}
          className="card-chunky min-w-0 !rounded-3xl px-4 py-3 sm:px-5 sm:py-4 md:px-7"
        >
          <p className="text-xs font-bold text-slate-500 sm:text-base">
            {solved ? cheer : `Câu ${r + 1}/${total} · Nghe và chọn hình đúng nhé!`}
          </p>
          <div className="mt-1 flex items-center gap-3">
            <span className="font-display text-2xl font-extrabold leading-tight sm:text-4xl md:text-5xl" style={{ color: topic.accent }}>
              {questionText(id, round.target)}
            </span>
            <motion.button
              whileTap={{ scale: 0.85 }}
              animate={{ rotate: [0, -10, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, repeatDelay: 1.5 }}
              onClick={ask}
              className="chunky emoji h-11 w-11 shrink-0 rounded-full bg-amber-300 text-xl sm:h-12 sm:w-12 sm:text-2xl"
              aria-label="Nghe lại câu hỏi"
            >
              🔊
            </motion.button>
          </div>
        </motion.div>
      </div>

      <div className="mx-auto mt-5 grid max-w-2xl grid-cols-2 gap-3 sm:mt-7 sm:gap-4 md:gap-6">
        {round.options.map((opt, i) => {
          const isWrong = wrong.includes(opt.id);
          const isRight = solved && opt.id === round.target.id;
          return (
            <motion.button
              key={`${r}-${opt.id}`}
              initial={{ scale: 0, rotate: i % 2 ? 12 : -12 }}
              animate={
                isWrong
                  ? { scale: 0.92, rotate: 0, x: [0, -14, 14, -10, 10, 0], opacity: 0.5 }
                  : isRight
                    ? { scale: [1, 1.15, 1.05], rotate: [0, -6, 6, 0], opacity: 1 }
                    : { scale: 1, rotate: 0, opacity: solved ? 0.45 : 1 }
              }
              transition={isWrong || isRight ? { duration: 0.5 } : { type: 'spring', stiffness: 300, damping: 18, delay: i * 0.08 }}
              whileHover={!solved && !isWrong ? { y: -6 } : undefined}
              whileTap={!solved ? { scale: 0.94 } : undefined}
              onClick={(e) => choose(opt, e.currentTarget)}
              className={`card-chunky relative flex aspect-square flex-col items-center justify-center gap-1 !rounded-3xl sm:!rounded-[2rem] md:aspect-[4/3] ${
                isRight ? 'ring-8 ring-emerald-400' : isWrong ? 'ring-4 ring-rose-300' : ''
              }`}
              aria-label={`Lựa chọn ${i + 1}`}
            >
              <RIllustration item={opt} mobile="md" desktop="lg" />
              {(isWrong || isRight) && <span className="font-display text-xl font-extrabold text-slate-600 sm:text-2xl">{label(opt)}</span>}
              {isRight && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="emoji absolute -right-2 -top-2 text-4xl sm:-right-3 sm:-top-3 sm:text-5xl">
                  ✅
                </motion.span>
              )}
              {isWrong && <span className="emoji absolute -right-1 -top-1 text-3xl sm:-right-2 sm:-top-2 sm:text-4xl">❌</span>}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
