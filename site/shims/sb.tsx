'use client';
// Stand-ins for the Storybook doc blocks the component pages import. The site renders examples itself.
import { toId, storyNameFromExport } from 'storybook/internal/csf';

type CsfModule = Record<string, unknown> & { default?: { title?: string } };
let current: CsfModule | null = null;

/** `<Meta of={Stories} />`: remembers the page's stories module, so later blocks can name a story by its id. */
export function Meta({ of }: { of: CsfModule }) {
  current = of;
  return null;
}

/** The story id of a story export of the current page. */
export function storyIdOf(story: unknown): string | undefined {
  if (!current?.default?.title) return undefined;
  const name = Object.entries(current).find(([k, v]) => k !== 'default' && v === story)?.[0];
  return name ? toId(current.default.title, storyNameFromExport(name)) : undefined;
}

// The props panel beside the playground replaces Controls; the rest are not used by the site's blocks.
export const Controls = () => null;
export const Canvas = () => null;
export const Story = () => null;
export const Source = () => null;
export const useOf = (of: unknown) => ({ type: 'story' as const, story: { id: storyIdOf(of) ?? '' } });
export const usePageNav = () => ({}) as { prev?: { id: string; title: string; type: string }; next?: { id: string; title: string; type: string } };
export const pageHref = (e: { id: string }) => `#${e.id}`;
export const pageName = (e: { title: string }) => e.title.split('/').pop()!;
