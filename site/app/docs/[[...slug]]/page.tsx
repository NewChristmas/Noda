import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { source } from '@/lib/source';
import { Toc } from '@/components/Toc';
import { mdxComponents } from '@/components/mdx';

type Props = { params: Promise<{ slug?: string[] }> };

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const page = source.getPage(slug);
  if (!page) notFound();
  const MDX = page.data.body;
  const toc = (page.data.toc ?? []).map((t: { url: string; title: unknown; depth: number }) => ({ id: t.url.slice(1), title: String(t.title), depth: t.depth }));
  return (
    <div className="flex gap-48">
      <article className="min-w-0 max-w-880 flex-1">
        <h1 className="mb-12 font-heading text-[40px] leading-48 text-primary">{page.data.title}</h1>
        {page.data.description && <p className="mb-40 max-w-720 text-p1 text-secondary">{page.data.description}</p>}
        <div className="doc-prose"><MDX components={mdxComponents} /></div>
      </article>
      <aside className="sticky top-104 hidden h-fit w-200 shrink-0 xl:block"><Toc items={toc} /></aside>
    </div>
  );
}

export function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = source.getPage((await params).slug);
  return page ? { title: page.data.title, description: page.data.description } : {};
}
