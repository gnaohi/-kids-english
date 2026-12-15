import type { Metadata } from 'next';
import PracticeClient from '@/components/PracticeClient';

export const metadata: Metadata = { title: 'Góc luyện tập – Happy English' };

export default function Page() {
  return <PracticeClient />;
}
