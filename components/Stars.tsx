import { MAX_STARS } from '@/lib/progress';

const PATH = 'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z';

export default function Stars({ count, max = MAX_STARS, size = 18, className = '' }: { count: number; max?: number; size?: number; className?: string }) {
  return (
    <div className={`flex gap-0.5 ${className}`} aria-label={`${count}/${max} sao`}>
      {Array.from({ length: max }, (_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
          <path
            d={PATH}
            fill={i < count ? '#facc15' : 'rgba(255,255,255,.35)'}
            stroke={i < count ? '#fff' : 'rgba(255,255,255,.7)'}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  );
}
