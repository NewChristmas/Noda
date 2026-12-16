'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MagnifyingGlass, SquaresFour, X } from 'lucevias';
import { Tooltip, TooltipProvider } from '../../src/components/Tooltip/Tooltip';
import { sections, type NavGroup, type Section } from '../lib/nav';
import { SectionIcon } from './SectionIcon';

const clean = (href: string) => href.replace(/\/$/, '');

/** The floating side panel: all components, section tabs, a filter with a count, and the groups. */
export function Sidebar({ groups }: { groups: NavGroup[] }) {
  const path = clean(usePathname());
  const current = groups.flatMap((g) => g.items).find((i) => clean(i.href) === path);
  const pageSection = current && current.section !== 'guide' ? current.section : null;
  const [section, setSection] = useState<Section>(pageSection ?? 'components');
  const [query, setQuery] = useState('');
  const list = useRef<HTMLDivElement>(null);

  // Opening a page from another section switches the tab to it.
  useEffect(() => {
    if (pageSection && section !== pageSection) setSection(pageSection);
  }, [pageSection]);
  // Keep the current page in view.
  useEffect(() => {
    list.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
  }, [path]);

  const q = query.trim().toLowerCase();
  const inSection = (s: NavGroup['items'][number]['section']) => s === 'guide' || section === 'all' || s === section;
  const shown = useMemo(
    () =>
      groups
        .map((g) => ({ ...g, items: g.items.filter((i) => inSection(i.section) && (!q || i.title.toLowerCase().includes(q))) }))
        .filter((g) => g.items.length),
    [groups, section, q],
  );
  const count = groups.flatMap((g) => g.items).filter((i) => i.section !== 'guide' && inSection(i.section)).length;
  const label = sections.find((s) => s.id === section)!.label;
  const noun = section === 'all' || section === 'components' ? 'components' : label.toLowerCase();

  return (
    <TooltipProvider>
      <nav aria-label="Documentation" className="flex h-full flex-col gap-8 rounded-24 bg-secondary p-8">
        <Link href="/docs/components" className="flex h-44 shrink-0 items-center gap-10 rounded-16 bg-primary px-14 text-p2 font-medium text-primary no-underline outline-none transition-colors duration-(--duration-fast) hover:bg-state-hover focus-visible:focus-ring [&_svg]:size-18 [&_svg]:text-icon-secondary">
          <SquaresFour aria-hidden />
          Browse all components
        </Link>

        <div role="tablist" aria-label="Section" className="flex h-40 shrink-0 items-stretch gap-4 rounded-14 bg-primary p-4">
          {sections.filter((s) => s.id !== 'all').map((s) => {
            const on = s.id === section;
            return (
              <Tooltip key={s.id} content={s.label}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-label={s.label}
                  onClick={() => setSection(s.id)}
                  className={`flex flex-1 items-center justify-center rounded-10 outline-none transition-[background-color,color,scale] duration-(--duration-fast) ease-standard active:scale-[0.94] focus-visible:focus-ring motion-reduce:transition-none [&_svg]:size-18 ${on ? 'bg-tertiary text-icon-primary shadow-1' : 'text-icon-secondary hover:bg-state-hover hover:text-icon-primary'}`}
                >
                  <SectionIcon section={s.id} />
                </button>
              </Tooltip>
            );
          })}
        </div>

        <label className="relative flex h-44 shrink-0 items-center rounded-16 bg-primary transition-shadow duration-(--duration-fast) focus-within:ring-2 focus-within:ring-(--border-color-focus)">
          <span className="sr-only">Filter sidebar navigation</span>
          <MagnifyingGlass aria-hidden className="pointer-events-none absolute left-14 size-16 text-icon-tertiary" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
            placeholder={`Filter ${count} ${noun}…`}
            className="h-full w-full rounded-16 bg-transparent ps-38 pe-36 text-p2 text-primary outline-none placeholder:text-placeholder [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" aria-label="Clear filter" onClick={() => setQuery('')} className="absolute right-8 flex size-28 items-center justify-center rounded-full text-icon-tertiary hover:bg-state-hover hover:text-icon-primary [&_svg]:size-14">
              <X aria-hidden />
            </button>
          )}
        </label>

        <div ref={list} className="-me-4 min-h-0 flex-1 overflow-y-auto pe-4 pt-8 pb-16 [scrollbar-width:thin]">
          {shown.length ? (
            <div className="flex flex-col gap-24">
              {shown.map((g) => (
                <div key={g.title} className="flex flex-col">
                  <p className="mb-4 px-12 text-p3 text-tertiary">{g.title}</p>
                  {g.items.map((i) => {
                    const active = clean(i.href) === path;
                    return (
                      <Link
                        key={i.href}
                        href={i.href}
                        aria-current={active ? 'page' : undefined}
                        className={`flex h-34 shrink-0 items-center justify-between gap-8 rounded-12 px-12 text-p2 no-underline outline-none transition-colors duration-(--duration-fast) focus-visible:focus-ring ${active ? 'bg-primary font-medium text-primary' : 'text-secondary hover:bg-state-hover hover:text-primary'}`}
                      >
                        <span className="truncate">{i.title}</span>
                        {i.badge && <span className={`shrink-0 rounded-6 px-6 py-1 text-c3 font-medium ${i.badge === 'New' ? 'bg-tertiary text-primary' : 'text-tertiary'}`}>{i.badge}</span>}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : (
            <p className="px-12 py-8 text-p3 text-tertiary">{q ? `Nothing matches “${query}”.` : `No ${noun} yet.`}</p>
          )}
        </div>
      </nav>
    </TooltipProvider>
  );
}
