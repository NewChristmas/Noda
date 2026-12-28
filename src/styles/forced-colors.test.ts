import { expect, test } from 'vitest';
import noda from './noda.css?raw';
import tokens from './tokens.css?raw';

// High contrast mode: every token with a meaning takes one of the user's colors there (see the end of noda.css).
// A new token needs a line in that block, or here with a reason.
const kept = [
  // A page color on top of these fills is what the browser does by itself, and their text has the page's text color.
  /^background-color-status-\w+-(subtle|muted)$/,
  // Translucent layers over another fill.
  /^background-color-(state-(hover|pressed|selected|disabled)|scrim)$/,
  // Not used by the components.
  /^background-color-control-off$/,
];

const theme = tokens.slice(tokens.indexOf('@theme static'), tokens.indexOf('[data-theme="dark"]'));
const meaning = [
  ...new Set(
    [...theme.matchAll(/--((?:background-color|text-color|border-color|color-icon)-[\w-]+):/g)].map(([, n]) => n),
  ),
];
const [block] = noda.slice(noda.lastIndexOf('@media (forced-colors: active) {\n  :root')).split('@utility');
const mapped = new Map([...block.matchAll(/--([\w-]+): (\w+);/g)].map(([, name, color]) => [name, color]));

test('every token has a color in high contrast mode', () => {
  expect(meaning.length).toBeGreaterThan(80);
  expect(meaning.filter((name) => !mapped.has(name) && !kept.some((rule) => rule.test(name)))).toEqual([]);
});

test('and there is no line for a token that is gone', () => {
  const known = new Set([...theme.matchAll(/--([\w-]+):/g)].map(([, name]) => name));
  expect([...mapped.keys()].filter((name) => !known.has(name))).toEqual([]);
});
