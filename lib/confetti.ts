import confetti from 'canvas-confetti';

const COLORS = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff', '#ff9f1c'];

export function burstAt(el?: HTMLElement | null, count = 36) {
  let x = 0.5;
  let y = 0.5;
  if (el) {
    const r = el.getBoundingClientRect();
    x = (r.left + r.width / 2) / window.innerWidth;
    y = (r.top + r.height / 2) / window.innerHeight;
  }
  confetti({ particleCount: count, spread: 70, startVelocity: 32, origin: { x, y }, colors: COLORS, scalar: 1.1 });
}

export function celebrate() {
  const end = Date.now() + 1300;
  (function frame() {
    confetti({ particleCount: 6, angle: 60, spread: 65, origin: { x: 0, y: 0.75 }, colors: COLORS });
    confetti({ particleCount: 6, angle: 120, spread: 65, origin: { x: 1, y: 0.75 }, colors: COLORS });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}
