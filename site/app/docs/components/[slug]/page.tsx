import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { components, findComponent } from '@/lib/components';
import { Demo } from '@/components/Demo';
import { Playground } from '@/components/Playground';
import { ComponentDocs } from '@/components/ComponentDocs';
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
  const [first, ...rest] = stories;
  const api = c.props.filter((p) => !/^(on[A-Z]|aria-|data-)/.test(p.name));
  return (
    <div>
      <article className="min-w-0 max-w-1200 flex-1">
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
          <section className="flex flex-col gap-16">
            <h2 id={anchor(first.name)} className="scroll-mt-88 font-heading text-h4 text-primary">{first.name}</h2>
            <Playground id={first.id} sourceHtml={first.html} props={c.props} />
          </section>
          <section className="xl:me-324"><ComponentDocs folder={c.folder} /></section>
          {rest.length > 0 && <h2 id="examples" className="scroll-mt-88 font-heading text-h3 text-primary xl:me-324">All examples</h2>}
          {rest.map((s) => (
            <section key={s.id} className="flex flex-col gap-16 xl:me-324">
              <h2 id={anchor(s.name)} className="scroll-mt-88 font-heading text-h4 text-primary"><a href={`#${anchor(s.name)}`} className="no-underline">{s.name}</a></h2>
              <Demo id={s.id} sourceHtml={s.html} />
            </section>
          ))}
          {api.length > 0 && (
            <section className="flex flex-col gap-16 xl:me-324">
              <h2 id="api" className="scroll-mt-88 font-heading text-h4 text-primary">API</h2>
              <div className="overflow-x-auto rounded-20 bg-secondary p-4">
                <table className="w-full border-separate border-spacing-0 text-p3">
                  <thead><tr className="text-left text-secondary">{['Prop', 'Type', 'Default', 'Description'].map((h) => <th key={h} className="px-16 py-10 font-medium">{h}</th>)}</tr></thead>
                  <tbody>
                    {api.map((p, i) => (
                      <tr key={p.name}>
                        {[<code key="n" className="font-code text-[13px] text-primary">{p.name}{p.required ? '' : '?'}</code>, <code key="t" className="font-code text-[12px] text-secondary">{p.options ? p.options.map((o) => `'${o}'`).join(' | ') : p.type}</code>, <code key="d" className="font-code text-[12px] text-secondary">{p.default ?? '—'}</code>, <span key="x" className="text-secondary">{p.description || '—'}</span>].map((cell, j) => (
                          <td key={j} className={`border-t border-secondary bg-primary px-16 py-10 align-top ${i === 0 ? 'border-t-0' : ''} ${i === 0 && j === 0 ? 'rounded-tl-16' : ''} ${i === 0 && j === 3 ? 'rounded-tr-16' : ''} ${i === api.length - 1 && j === 0 ? 'rounded-bl-16' : ''} ${i === api.length - 1 && j === 3 ? 'rounded-br-16' : ''}`}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </article>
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
