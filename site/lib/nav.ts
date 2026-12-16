import type { ComponentEntry } from '../.generated/stories';

export type Section = 'all' | ComponentEntry['section'];
export type NavItem = { title: string; href: string; category: string; section: ComponentEntry['section'] | 'guide'; description?: string; badge?: 'New' | 'Beta' };
export type NavGroup = { title: string; items: NavItem[] };

export const sections: { id: Section; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'components', label: 'Components' },
  { id: 'animations', label: 'Animations' },
  { id: 'backgrounds', label: 'Backgrounds' },
];
