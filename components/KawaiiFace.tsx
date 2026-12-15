/** Cute face (eyes + smile + blush) drawn inside a 100×100 SVG. */
export default function KawaiiFace({ cx, cy, s = 1, dark = false }: { cx: number; cy: number; s?: number; dark?: boolean }) {
  const ink = dark ? '#ffffff' : '#3b2a2a';
  const shine = dark ? '#3b2a2a' : '#ffffff';
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <g className="blink">
        <circle cx={-12} cy={0} r={5} fill={ink} />
        <circle cx={12} cy={0} r={5} fill={ink} />
        <circle cx={-10.3} cy={-1.8} r={1.8} fill={shine} />
        <circle cx={13.7} cy={-1.8} r={1.8} fill={shine} />
      </g>
      <path d="M -6 7 Q 0 13 6 7" stroke={ink} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <ellipse cx={-21} cy={7} rx={5.5} ry={3.2} fill="#ff7aa2" opacity={0.6} />
      <ellipse cx={21} cy={7} rx={5.5} ry={3.2} fill="#ff7aa2" opacity={0.6} />
    </g>
  );
}
