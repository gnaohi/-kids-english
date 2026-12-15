import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LessonClient from '@/components/LessonClient';
import { getTopic, topics } from '@/lib/data';

type Props = { params: { id: string } };

export function generateStaticParams() {
  return topics.map((t) => ({ id: t.id }));
}

export function generateMetadata({ params }: Props): Metadata {
  const t = getTopic(params.id);
  return { title: t ? `Học từ: ${t.vi} – Happy English` : 'Happy English' };
}

export default function Page({ params }: Props) {
  if (!getTopic(params.id)) notFound();
  return <LessonClient id={params.id} />;
}
