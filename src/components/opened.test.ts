import { expect, test } from 'vitest';

// axe checks a story as `play` leaves it, so a component with an overlay needs a story that ends with it open.
const sources = import.meta.glob<string>(['./*/*.tsx', '!**/*.stories.tsx', '!**/*.test.tsx'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
const stories = import.meta.glob<string>('./*/*.stories.tsx', { query: '?raw', import: 'default', eager: true });

const byComponent = (files: Record<string, string>) => {
  const code = new Map<string, string>();
  for (const [path, text] of Object.entries(files)) {
    const name = path.split('/')[1];
    code.set(name, (code.get(name) ?? '') + text);
  }
  return code;
};

const overlay = /<(\w*Popover(Surface)?|ModalOverlay|Modal|Sheet|Drawer|Dropdown\.Menu)\b/;
/** `opened('menu')`, or an overlay that is open from the start: `isOpen`, `defaultOpen`, `defaultPoint`. */
const leavesOpen = /\bopened\(|\b(isOpen|defaultOpen|defaultPoint)\b/;

test('every component with an overlay has a story that leaves it open', () => {
  const written = byComponent(stories);
  const missing = [...byComponent(sources)]
    .filter(([name, code]) => overlay.test(code) && !leavesOpen.test(written.get(name) ?? ''))
    .map(([name]) => name);
  expect(missing).toEqual([]);
});
