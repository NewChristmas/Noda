import { expect, test } from 'vitest';

// The named layers are in noda.css: `z-sticky`, `z-floating`, `z-popup`, `z-dialog`, `z-toast`. A number is for the order of
// the parts inside one component and stays below 10, under every layer.
const sources = import.meta.glob<string>(
  ['../components/**/*.{tsx,ts,css}', '!**/*.stories.tsx', '!**/*.test.{ts,tsx}'],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
);

/** `z-10`, `z-[1]`, `zIndex: 10`, `z-index: 10`. */
const written = /(?<![\w])z-(\d+|\[[^\]]+\])|z-?index['"]?\s*[:=]\s*['"]?-?(\d+)/gi;

test('layers have names, numbers are only for the parts of a component', () => {
  const found = Object.entries(sources).flatMap(([path, code]) =>
    [...code.matchAll(written)].flatMap(([text, inClass, inStyle]) =>
      Number(inClass ?? inStyle) < 10 ? [] : [`${path.replace('../components/', '')}: ${text}`],
    ),
  );
  expect(found).toEqual([]);
});
