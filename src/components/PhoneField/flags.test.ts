import { expect, it } from 'vitest';
import { flagLoaders } from './flags';

// A flag is 24 px at most, and people with that country code download it on every visit. Too heavy after a fresh
// Figma export? Run `node scripts/flags-to-modules.mjs`.
const MAX_BYTES = 20_000;

it('no flag is heavier than 20 KB', async () => {
  const sizes = await Promise.all(
    Object.entries(flagLoaders).map(async ([name, load]) => {
      const { default: svg } = await load();
      return [name, new TextEncoder().encode(svg).length] as const;
    }),
  );
  expect(sizes.length).toBeGreaterThan(250);
  expect(sizes.filter(([, size]) => size > MAX_BYTES)).toEqual([]);
});
