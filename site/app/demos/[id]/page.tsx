import { notFound } from 'next/navigation';
import { components, findStory } from '@/lib/components';
import { DemoRenderer } from '@/components/DemoRenderer';

type Props = { params: Promise<{ id: string }> };

/** The page a demo frame loads: one story, nothing else. ?theme=light|dark, ?shape=… */
export default async function DemoPage({ params }: Props) {
  const { id } = await params;
  const hit = findStory(id);
  if (!hit) notFound();
  return <DemoRenderer id={id} folder={hit.component.folder} exportName={hit.story.exportName} />;
}

export function generateStaticParams() {
  return components.flatMap((c) => c.stories.map((s) => ({ id: s.id })));
}

export const metadata = { robots: { index: false } };
