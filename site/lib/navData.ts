import { source } from './source';
import { groupedComponents } from './components';
import type { NavGroup, NavItem } from './nav';

/** Sidebar groups and the flat list for search, from the guides and the generated component list. */
export function navData() {
  const guides: NavItem[] = [
    ...source.getPages().map((p) => ({ title: p.data.title as string, href: p.url, category: 'Getting started', section: 'guide' as const, description: (p.data.description as string) ?? '' })),
    { title: 'Changelog', href: '/docs/changelog', category: 'Getting started', section: 'guide' },
  ];
  const groups: NavGroup[] = [
    { title: 'Getting started', items: guides },
    ...groupedComponents().map(({ category, items }) => ({
      title: category,
      items: items.map((c): NavItem => ({ title: c.title, href: `/docs/components/${c.slug}`, category, section: c.section, description: c.description, badge: c.isNew ? 'New' : c.status === 'beta' ? 'Beta' : undefined })),
    })),
  ];
  return { groups, items: groups.flatMap((g) => g.items) };
}
