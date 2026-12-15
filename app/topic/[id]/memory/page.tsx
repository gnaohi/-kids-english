import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import MemoryClient from '@/components/MemoryClient';
import { getTopic, topics } from '@/lib/data';

type Props = { params: { id: string } };

export function generateStaticParams() {
  return topics.map((t) => ({ id: t.id }));
}

export function generateMetadata({ params }: Props): Metadata {
  const t = getTopic(params.id);
  return { title: t ? `Lật thẻ: ${t.vi} – Happy English` : 'Happy English' };
}

export default function Page({ params }: Props) {
  if (!getTopic(params.id)) notFound();
  return <MemoryClient id={params.id} />;
}
