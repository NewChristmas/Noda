import { expect, test } from 'vitest';

// Every new component comes with edge cases: the minimum, the maximum, long text, a narrow screen.
const folders = (files: Record<string, unknown>) => Object.keys(files).map((path) => path.split('/')[1]);
const components = folders(import.meta.glob('./*/*.mdx'));
const covered = new Set(folders(import.meta.glob('./*/*.edge.stories.tsx')));

// Providers draw nothing of their own, so there is nothing to check.
const withoutLook = ['LocaleProvider'];

test('every component has edge cases', () => {
  expect(components.filter((c) => !covered.has(c) && !withoutLook.includes(c))).toEqual([]);
});
