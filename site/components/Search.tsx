'use client';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowUp, CaretRight, ArrowElbowDownLeft, MagnifyingGlass, X } from 'lucevias';
import { Dialog, Modal, ModalOverlay } from 'react-aria-components';
import { sections, type NavItem, type Section } from '../lib/nav';
import { SectionIcon } from './SectionIcon';

type Hit = { item: NavItem; how: 'title' | 'category' | 'description'; at: number };

/** Title matches first (earlier match first), then the group, then the description. */
function search(items: NavItem[], query: string): Hit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: Hit[] = [];
  for (const item of items) {
    const at = item.title.toLowerCase().indexOf(q);
    if (at > -1) hits.push({ item, how: 'title', at });
    else if (item.category.toLowerCase().includes(q)) hits.push({ item, how: 'category', at: 0 });
    else if (item.description?.toLowerCase().includes(q)) hits.push({ item, how: 'description', at: 0 });
  }
  const rank = { title: 0, category: 1, description: 2 };
  return hits.sort((a, b) => rank[a.how] - rank[b.how] || a.at - b.at || a.item.title.localeCompare(b.item.title));
}

function Mark({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (at < 0 || !query.trim()) return <>{text}</>;
  const end = at + query.trim().length;
  return (
    <>
      {text.slice(0, at)}
      <span className="text-link-default">{text.slice(at, end)}</span>
      {text.slice(end)}
    </>
  );
}

const Key = ({ children, label }: { children: ReactNode; label?: string }) => (
  <kbd aria-label={label} className="flex h-22 min-w-22 items-center justify-center rounded-6 bg-tertiary px-4 font-sans text-c3 text-secondary [&_svg]:size-12">{children}</kbd>
);

/** "Search components" in the header, with / and ⌘K: a palette that jumps to a section or to any component. */
export function Search({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const router = useRouter();
  const listRef = useRef<HTMLDivElement>(null);
  const components = items.filter((i) => i.section !== 'guide');
  const hits = useMemo(() => search(items, query), [items, query]);
  const jump = sections.map((s) => ({ ...s, count: s.id === 'all' ? components.length : components.filter((c) => c.section === s.id).length }));
  const rows = query.trim() ? hits.length : jump.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-row="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const close = () => {
    setOpen(false);
    setQuery('');
  };
  const go = (href: string) => {
    close();
    router.push(href);
  };
  const goSection = (s: Section) => go(s === 'all' ? '/docs/components' : `/docs/components?section=${s}`);
  const choose = (i: number) => (query.trim() ? hits[i] && go(hits[i].item.href) : jump[i] && goSection(jump[i].id));
  const onKeyDown = (e: React.KeyboardEvent) => {
    const cols = query.trim() ? 1 : 2;
    const move = (d: number) => {
      e.preventDefault();
      if (rows) setActive((a) => (a + d + rows) % rows);
    };
    if (e.key === 'ArrowDown') move(cols);
    else if (e.key === 'ArrowUp') move(-cols);
    else if (e.key === 'ArrowRight' && cols === 2 && !query) move(1);
    else if (e.key === 'ArrowLeft' && cols === 2 && !query) move(-1);
    else if (e.key === 'Enter') {
      e.preventDefault();
      choose(active);
    }
  };
  const optionId = (i: number) => `search-option-${i}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-36 w-240 items-center gap-8 rounded-12 bg-secondary ps-12 pe-6 text-p3 text-tertiary outline-none transition-colors duration-(--duration-fast) hover:bg-tertiary hover:text-secondary focus-visible:focus-ring max-md:w-36 max-md:justify-center max-md:px-0 [&>svg]:size-16"
        aria-label="Search components"
        aria-keyshortcuts="/ Meta+K"
      >
        <MagnifyingGlass aria-hidden />
        <span className="flex-1 text-left max-md:hidden">Search components</span>
        <span className="max-md:hidden"><Key>/</Key></span>
      </button>

      <ModalOverlay
        isOpen={open}
        onOpenChange={(o) => (o ? setOpen(true) : close())}
        isDismissable
        className="fixed inset-0 z-50 flex items-start justify-center bg-scrim px-16 pt-[12vh] backdrop-blur-[2px] data-entering:animate-[noda-fade-in_var(--duration-fast)_var(--ease-enter)] data-exiting:animate-[noda-fade-in_var(--duration-fast)_var(--ease-exit)_reverse]"
      >
        <Modal className="w-full max-w-560 data-entering:animate-[noda-pop-in_var(--duration-medium)_var(--ease-enter)] data-exiting:animate-[noda-pop-in_var(--duration-fast)_var(--ease-exit)_reverse]">
          <Dialog aria-label="Search components" className="flex max-h-[70vh] flex-col overflow-hidden rounded-24 bg-secondary shadow-4 outline-none dark:ring-1 dark:ring-(--border-color-secondary)">
            <div className="flex h-56 shrink-0 items-center gap-12 px-20">
              <MagnifyingGlass aria-hidden className="size-20 shrink-0 text-icon-secondary" />
              <input
                autoFocus
                role="combobox"
                aria-expanded
                aria-controls="search-results"
                aria-activedescendant={rows ? optionId(active) : undefined}
                aria-autocomplete="list"
                aria-label="Search components"
                placeholder="Search Noda UI…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                className="h-full min-w-0 flex-1 bg-transparent text-p1 text-primary outline-none placeholder:text-placeholder"
              />
              {query ? (
                <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="flex size-28 items-center justify-center rounded-full text-icon-secondary hover:bg-state-hover hover:text-icon-primary [&_svg]:size-16">
                  <X aria-hidden />
                </button>
              ) : (
                <Key label="Escape closes">esc</Key>
              )}
            </div>

            <div ref={listRef} id="search-results" role="listbox" aria-label={query ? 'Results' : 'Jump to'} className="mx-8 min-h-0 flex-1 overflow-y-auto rounded-20 bg-primary p-8 [scrollbar-width:thin]">
              {!query.trim() ? (
                <>
                  <p className="px-8 pt-4 pb-8 text-p3 text-tertiary">Jump to</p>
                  <div className="grid grid-cols-2 gap-4">
                    {jump.map((s, i) => (
                      <div
                        key={s.id}
                        id={optionId(i)}
                        data-row={i}
                        role="option"
                        aria-selected={i === active}
                        onPointerMove={() => setActive(i)}
                        onClick={() => choose(i)}
                        className={`flex h-48 cursor-default items-center gap-12 rounded-14 px-8 transition-colors duration-(--duration-fast) ${i === active ? 'bg-secondary' : ''}`}
                      >
                        <span className="flex size-32 items-center justify-center rounded-10 bg-tertiary text-icon-primary [&_svg]:size-18"><SectionIcon section={s.id} /></span>
                        <span className="flex-1 text-p2 font-medium text-primary">{s.id === 'all' ? 'All components' : s.label}</span>
                        <span className="text-c2 text-tertiary tabular-nums">{s.count}</span>
                        {i === active && <CaretRight aria-hidden className="size-16 text-icon-secondary" />}
                      </div>
                    ))}
                  </div>
                </>
              ) : hits.length ? (
                <>
                  <p className="px-8 pt-4 pb-8 text-p3 text-tertiary">Noda UI</p>
                  {hits.map((h, i) => (
                    <div
                      key={h.item.href}
                      id={optionId(i)}
                      data-row={i}
                      role="option"
                      aria-selected={i === active}
                      onPointerMove={() => setActive(i)}
                      onClick={() => choose(i)}
                      className={`flex h-52 cursor-default items-center gap-12 rounded-14 px-8 transition-colors duration-(--duration-fast) ${i === active ? 'bg-secondary' : ''}`}
                    >
                      <span className="flex size-32 shrink-0 items-center justify-center rounded-10 bg-tertiary text-icon-primary [&_svg]:size-18">
                        <SectionIcon section={h.item.section === 'guide' ? 'all' : h.item.section} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-p2 font-medium text-primary"><Mark text={h.item.title} query={h.how === 'title' ? query : ''} /></span>
                        <span className="truncate text-c2 text-tertiary">
                          {h.how === 'title' ? `in ${h.item.category}` : h.how === 'category' ? <>in <Mark text={h.item.category} query={query} /></> : `${h.item.category} · description match`}
                        </span>
                      </span>
                      {h.item.badge === 'New' && <span className="rounded-6 bg-tertiary px-6 py-1 text-c3 font-medium text-primary">New</span>}
                      {i === active && <CaretRight aria-hidden className="size-16 shrink-0 text-icon-secondary" />}
                    </div>
                  ))}
                </>
              ) : (
                <p className="px-8 py-24 text-center text-p2 text-tertiary">Nothing found for “{query.trim()}”.</p>
              )}
            </div>

            <div className="flex h-48 shrink-0 items-center gap-16 px-20 text-c2 text-tertiary">
              <span className="flex items-center gap-6"><Key label="Up"><ArrowUp aria-hidden /></Key><Key label="Down"><ArrowDown aria-hidden /></Key>Navigate</span>
              <span className="flex items-center gap-6"><Key label="Enter"><ArrowElbowDownLeft aria-hidden /></Key>Open</span>
              {query.trim() && <span className="ms-auto tabular-nums" aria-live="polite">{hits.length} {hits.length === 1 ? 'result' : 'results'}</span>}
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </>
  );
}
