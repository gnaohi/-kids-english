import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LessonPlayer from '@/components/lesson/LessonPlayer';
import { allNodes, getNode, nodeTitle, units } from '@/lib/course';

type Props = { params: { id: string } };

export function generateStaticParams() {
  return allNodes.filter((n) => n.kind !== 'chest').map((n) => ({ id: n.id }));
}

export function generateMetadata({ params }: Props): Metadata {
  const n = getNode(params.id);
  return { title: n ? `${units[n.unit].topic.title} · ${nodeTitle(n)} – Happy English` : 'Happy English' };
}

export default function Page({ params }: Props) {
  const n = getNode(params.id);
  if (!n || n.kind === 'chest') notFound();
  return <LessonPlayer id={params.id} />;
}
