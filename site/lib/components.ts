import { components, type ComponentEntry } from '../.generated/stories';

export { components };
export type { ComponentEntry };

/** Sidebar order of the component groups, as in Storybook. */
export const categoryOrder = ['Buttons', 'Forms', 'Selection', 'Date & Time', 'Color', 'Navigation', 'Overlays', 'Feedback', 'Data Display', 'Charts', 'Layout', 'Media', 'AI', 'Animation'];

export function groupedComponents() {
  const groups = new Map<string, ComponentEntry[]>();
  for (const c of components) groups.set(c.category, [...(groups.get(c.category) ?? []), c]);
  const rank = (k: string) => (categoryOrder.indexOf(k) + 1 || 99);
  return [...groups.entries()].sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].localeCompare(b[0])).map(([category, items]) => ({ category, items: items.sort((a, b) => a.title.localeCompare(b.title)) }));
}

export const findComponent = (slug: string) => components.find((c) => c.slug === slug);
export const findStory = (id: string) => {
  for (const c of components) for (const s of c.stories) if (s.id === id) return { component: c, story: s };
  return undefined;
};
export const withBase = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${path}`;
