'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { sections, type NavGroup, type Section } from '../lib/nav';
import { SectionIcon } from './SectionIcon';

/** Every component as a card, by group, with the same section tabs as the side panel. */
export function Browse({ groups }: { groups: NavGroup[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const section = (sections.find((s) => s.id === params.get('section'))?.id ?? 'all') as Section;
  const shown = groups.map((g) => ({ ...g, items: g.items.filter((i) => section === 'all' || i.section === section) })).filter((g) => g.items.length);
  const total = shown.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="flex flex-col gap-32">
      <header className="flex flex-col gap-12">
        <h1 className="font-heading text-h3 font-semibold text-primary">{section === 'all' ? 'All components' : sections.find((s) => s.id === section)!.label}</h1>
        <p className="text-p1 text-secondary">{total} in Noda UI, each with a live sandbox, specs, guidelines and accessibility notes.</p>
        <div role="tablist" aria-label="Section" className="flex w-fit gap-4 rounded-16 bg-secondary p-4">
          {sections.map((s) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={s.id === section}
              onClick={() => router.replace(s.id === 'all' ? '/docs/components' : `/docs/components?section=${s.id}`, { scroll: false })}
              className={`flex h-36 items-center gap-8 rounded-12 px-12 text-p3 font-medium outline-none transition-colors duration-(--duration-fast) focus-visible:focus-ring [&_svg]:size-16 ${s.id === section ? 'bg-primary text-primary shadow-1' : 'text-secondary hover:text-primary'}`}
            >
              <SectionIcon section={s.id} />
              {s.label}
            </button>
          ))}
        </div>
      </header>
      {shown.length ? (
        shown.map((g) => (
          <section key={g.title} className="flex flex-col gap-12">
            <h2 className="text-p3 text-tertiary">{g.title}</h2>
            <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
              {g.items.map((i) => (
                <Link key={i.href} href={i.href} className="group flex flex-col gap-4 rounded-20 bg-secondary p-16 no-underline outline-none transition-[background-color,translate] duration-(--duration-fast) ease-standard hover:-translate-y-1 hover:bg-tertiary focus-visible:focus-ring motion-reduce:transition-none">
                  <span className="flex items-center justify-between gap-8 text-p1 font-medium text-primary">
                    {i.title}
                    {i.badge && <span className={`rounded-6 px-6 py-1 text-c3 font-medium ${i.badge === 'New' ? 'bg-primary text-primary' : 'text-tertiary'}`}>{i.badge}</span>}
                  </span>
                  <span className="line-clamp-2 text-p3 text-secondary">{i.description}</span>
                </Link>
              ))}
            </div>
          </section>
        ))
      ) : (
        <p className="text-p2 text-tertiary">No {sections.find((s) => s.id === section)!.label.toLowerCase()} yet.</p>
      )}
    </div>
  );
}
