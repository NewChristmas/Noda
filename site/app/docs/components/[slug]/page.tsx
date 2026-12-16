import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { components, findComponent } from '@/lib/components';
import { Demo } from '@/components/Demo';
import { Toc } from '@/components/Toc';
import { highlight } from '@/lib/highlight';

type Props = { params: Promise<{ slug: string }> };

const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default async function ComponentPage({ params }: Props) {
  const { slug } = await params;
  const c = findComponent(slug);
  if (!c) notFound();
  const i = components.findIndex((x) => x.slug === slug);
  const sorted = components;
  const prev = sorted[i - 1];
  const next = sorted[i + 1];
  const stories = await Promise.all(c.stories.map(async (s) => ({ ...s, html: await highlight(s.source) })));
  const toc = stories.map((s) => ({ id: anchor(s.name), title: s.name, depth: 2 }));
  return (
    <div className="flex gap-48">
      <article className="min-w-0 max-w-880 flex-1">
        <div className="flex items-start justify-between gap-16">
          <h1 className="font-heading text-[40px] leading-48 text-primary">{c.title}</h1>
          <div className="flex shrink-0 gap-8 pt-6">
            {prev && <Link aria-label={`Previous: ${prev.title}`} href={`/docs/components/${prev.slug}`} className="flex size-36 items-center justify-center rounded-full bg-secondary text-icon-secondary no-underline hover:text-icon-primary">←</Link>}
            {next && <Link aria-label={`Next: ${next.title}`} href={`/docs/components/${next.slug}`} className="flex size-36 items-center justify-center rounded-full bg-secondary text-icon-secondary no-underline hover:text-icon-primary">→</Link>}
          </div>
        </div>
        {c.description && <p className="mt-12 max-w-720 text-p1 text-secondary">{c.description}</p>}
        <div className="mt-16 flex items-center gap-8">
          {c.status && <span className="rounded-full bg-status-success-subtle px-10 py-4 text-c2 capitalize text-status-success">{c.status}</span>}
          <a href={`https://newchristmas.github.io/Noda/?path=/docs/${c.stories[0].id.split('--')[0]}--docs`} className="rounded-full bg-secondary px-12 py-4 text-p3 text-secondary no-underline hover:text-primary">Storybook</a>
        </div>
        <div className="mt-48 flex flex-col gap-56">
          {stories.map((s) => (
            <section key={s.id} className="flex flex-col gap-16">
              <h2 id={anchor(s.name)} className="scroll-mt-88 font-heading text-h4 text-primary"><a href={`#${anchor(s.name)}`} className="no-underline">{s.name}</a></h2>
              <Demo id={s.id} sourceHtml={s.html} />
            </section>
          ))}
        </div>
      </article>
      <aside className="sticky top-104 hidden h-fit w-200 shrink-0 xl:block"><Toc items={toc} /></aside>
    </div>
  );
}

export function generateStaticParams() {
  return components.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = findComponent((await params).slug);
  return c ? { title: c.title, description: c.description } : {};
}
