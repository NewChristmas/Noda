'use client';
import { useEffect, useState } from 'react';

export type TocItem = { id: string; title: string; depth: number };

/** "On this page", the section in view highlighted. */
export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const read = () => {
      const passed = items.filter((i) => (document.getElementById(i.id)?.getBoundingClientRect().top ?? 1e9) < 140);
      setActive(passed.at(-1)?.id ?? items[0]?.id);
    };
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, [items]);
  if (items.length < 2) return null;
  return (
    <nav aria-label="On this page" className="flex flex-col gap-8">
      <p className="mb-4 text-p3 font-medium text-tertiary">On this page</p>
      {items.map((i) => (
        <a key={i.id} href={`#${i.id}`} className={`text-p3 no-underline transition-colors duration-(--duration-fast) hover:text-primary ${i.depth > 2 ? 'ps-12' : ''} ${i.id === active ? 'font-medium text-primary' : 'text-secondary'}`}>{i.title}</a>
      ))}
    </nav>
  );
}
