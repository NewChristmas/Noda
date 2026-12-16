'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type NavGroup = { title: string; items: { title: string; href: string; badge?: string }[] };

export function Sidebar({ groups }: { groups: NavGroup[] }) {
  const path = usePathname().replace(/\/$/, '');
  return (
    <nav aria-label="Documentation" className="flex flex-col gap-24 pb-48">
      {groups.map((g) => (
        <div key={g.title} className="flex flex-col gap-2">
          <p className="mb-4 px-12 text-c3 font-medium uppercase tracking-[0.06em] text-tertiary">{g.title}</p>
          {g.items.map((i) => {
            const active = path === i.href.replace(/\/$/, '');
            return (
              <Link
                key={i.href}
                href={i.href}
                aria-current={active ? 'page' : undefined}
                className={`flex h-32 items-center justify-between rounded-10 px-12 text-p2 no-underline outline-none transition-colors duration-(--duration-fast) focus-visible:focus-ring ${active ? 'bg-secondary font-medium text-primary' : 'text-secondary hover:bg-state-hover hover:text-primary'}`}
              >
                {i.title}
                {i.badge && <span className="text-c3 uppercase text-tertiary">{i.badge}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
