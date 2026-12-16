import Link from 'next/link';
import type { ReactNode } from 'react';
import { GithubLogo } from 'lucevias';
import { source } from '@/lib/source';
import { groupedComponents } from '@/lib/components';
import { Sidebar, type NavGroup } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function DocsLayout({ children }: { children: ReactNode }) {
  const guides = source.getPages().map((p) => ({ title: p.data.title as string, href: p.url }));
  const groups: NavGroup[] = [
    { title: 'Getting started', items: [...guides, { title: 'Changelog', href: '/docs/changelog' }] },
    ...groupedComponents().map(({ category, items }) => ({ title: category, items: items.map((c) => ({ title: c.title, href: `/docs/components/${c.slug}` })) })),
  ];
  return (
    <div className="min-h-dvh bg-primary">
      <header className="sticky top-0 z-30 flex h-64 items-center gap-16 border-b border-secondary bg-primary/90 px-24 backdrop-blur">
        <Link href="/docs" className="flex items-center gap-8 no-underline">
          <span aria-hidden className="flex size-28 items-center justify-center rounded-8 bg-accent font-heading text-p2 font-semibold text-on-color">N</span>
          <span className="font-heading text-p1 font-semibold text-primary">Noda UI</span>
        </Link>
        <span className="rounded-8 bg-secondary px-6 py-2 text-c3 text-secondary">0.2</span>
        <div className="ms-auto flex items-center gap-4">
          <a href="https://newchristmas.github.io/Noda/" className="rounded-full px-12 py-6 text-p3 text-secondary no-underline hover:bg-state-hover hover:text-primary">Storybook</a>
          <a href="https://github.com/NewChristmas/Noda" aria-label="GitHub" className="flex size-36 items-center justify-center rounded-full text-icon-secondary hover:bg-state-hover hover:text-icon-primary [&_svg]:size-18"><GithubLogo aria-hidden /></a>
          <ThemeToggle />
        </div>
      </header>
      <div className="mx-auto flex max-w-1440">
        <aside className="sticky top-64 hidden h-[calc(100dvh-64px)] w-264 shrink-0 overflow-y-auto px-12 pt-24 md:block">
          <Sidebar groups={groups} />
        </aside>
        <main className="min-w-0 flex-1 px-24 pt-40 pb-96 md:px-48">{children}</main>
      </div>
    </div>
  );
}
