import { describe, expect, test } from 'vitest';
import css from './tokens.css?raw';

/**
 * WCAG contrast of every text color on every background it is meant for, in both themes: at least 4.5:1.
 * Two sources of pairs: the table below, by the meaning of the tokens, and the classes that stand together in a component
 * (`bg-accent text-on-color`). axe checks the same on the stories, but only the pairs and states a story happens to show.
 */
const MIN = 4.5;

const surfaces = ['primary', 'secondary', 'tertiary', 'overlay', 'accent-subtle', 'accent-muted'];
const subtle = ['info', 'success', 'warning', 'danger'].map((s) => `status-${s}-subtle`);
const muted = ['info', 'success', 'warning', 'danger'].map((s) => `status-${s}-muted`);
const states = ['state-hover', 'state-pressed', 'state-selected'];
/** The surface under the pointer, held, or selected: the translucent state layer on top of it. */
const withStates = (names: string[]) => names.flatMap((name) => [name, ...states.map((state) => `${name} + ${state}`)]);

/** Text token → backgrounds it stands on. A new text token needs a line here. */
const table: Record<string, string[]> = {
  primary: [...withStates(surfaces), 'strong', ...subtle, ...muted],
  secondary: [...withStates(surfaces), ...subtle],
  tertiary: [
    ...withStates(['primary', 'overlay']),
    'secondary',
    'secondary + state-hover',
    'secondary + state-pressed',
  ],
  // A field is hovered, never pressed or selected.
  placeholder: ['primary', 'secondary', 'overlay'].flatMap((name) => [name, `${name} + state-hover`]),
  accent: withStates(surfaces),
  inverse: ['inverse'],
  'on-color': [
    'accent',
    'state-accent-hover',
    'state-accent-pressed',
    ...['info', 'success', 'danger'].flatMap((s) => [`status-${s}`, `state-${s}-hover`, `state-${s}-pressed`]),
  ],
  'on-warning': ['status-warning'],
  'on-warning-strong': ['status-warning-strong'],
  'link-default': [...surfaces, ...subtle],
  'link-hover': [...surfaces, ...subtle],
  'link-pressed': [...surfaces, ...subtle],
  'link-visited': [...surfaces, ...subtle],
  'link-muted': surfaces,
  'link-inverse': ['inverse'],
  'status-info': [...surfaces, 'status-info-subtle'],
  'status-success': [...surfaces, 'status-success-subtle'],
  'status-warning': [...surfaces, 'status-warning-subtle'],
  'status-danger': [...surfaces, 'status-danger-subtle'],
  'status-inverse-success': ['inverse'],
  'status-inverse-warning': ['inverse'],
  'status-inverse-danger': ['inverse'],
};

/** Not checked: WCAG has no contrast requirement for the text of a disabled control. */
const exempt = ['disabled'];

/** Classes that stand together, but the text is not visible on that background. */
const notShown = [
  // The label fades out when the hold is done; the green is behind a check mark.
  'primary on status-success',
];

/**
 * Below the norm today, waiting for a decision on the colors. A line goes away together with its problem: the test fails when
 * a pair here gets better or worse. Don't add a line for a new pair: choose another color.
 */
const known = [
  'light: tertiary on secondary + state-pressed = 4.19',
  'light: status-danger on accent-subtle = 4.47',
  'light: status-danger on accent-muted = 4.47',
  'light: status-danger on status-danger-subtle + state-hover = 4.15 (Button, IconButton)',
  'light: status-danger on status-danger-subtle + state-pressed = 3.84 (Button, IconButton)',
];

type Rgba = [number, number, number, number];
type Tokens = Record<string, string>;

const block = (selector: string): Tokens => {
  const start = css.indexOf(`\n${selector} {`);
  if (start < 0) throw new Error(`tokens.css has no block "${selector}"`);
  const body = css.slice(start, css.indexOf('\n}', start));
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]));
};
const light = { ...block(':root'), ...block('@theme static') };
const themes: Record<string, Tokens> = { light, dark: { ...light, ...block('[data-theme="dark"], .dark') } };

function resolve(tokens: Tokens, value: string | undefined): Rgba {
  const ref = value?.match(/^var\((--[\w-]+)\)$/);
  if (ref) return resolve(tokens, tokens[ref[1]]);
  const mix = value?.match(/^color-mix\(in srgb, (.+) (\d+)%, transparent\)$/);
  if (mix) {
    const [r, g, b] = resolve(tokens, mix[1]);
    return [r, g, b, Number(mix[2]) / 100];
  }
  const hex = value?.match(/^#(\w\w)(\w\w)(\w\w)(\w\w)?$/);
  if (!hex) throw new Error(`Cannot read the color "${value}"`);
  const [r, g, b, a = 255] = hex.slice(1).flatMap((part) => (part ? [Number.parseInt(part, 16)] : []));
  return [r, g, b, a / 255];
}

const over = (top: Rgba, under: Rgba): Rgba => {
  const mix = (i: 0 | 1 | 2) => top[i] * top[3] + under[i] * (1 - top[3]);
  return [mix(0), mix(1), mix(2), 1];
};
const luminance = (color: Rgba) => {
  const [r, g, b] = color.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: Rgba, b: Rgba) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

/** `name` or `name/60` (60% opaque), as in a Tailwind class. */
const color = (tokens: Tokens, group: 'text' | 'background', name: string): Rgba => {
  const [token, percent] = name.split('/');
  const [r, g, b, a] = resolve(tokens, tokens[`--${group}-color-${token}`]);
  return [r, g, b, percent ? (a * Number(percent)) / 100 : a];
};

/** Contrast of a pair. Layers of the background are joined with " + ", and the page is under them all. */
function ratio(theme: string, text: string, background: string) {
  const tokens = themes[theme];
  const surface = background
    .split(' + ')
    .reduce((under, name) => over(color(tokens, 'background', name), under), color(tokens, 'background', 'primary'));
  return contrast(over(color(tokens, 'text', text), surface), surface);
}

const names = (group: string) =>
  Object.keys(light).flatMap((name) => (name.startsWith(`--${group}-color-`) ? [name.split('-color-')[1]] : []));
const textNames = names('text');
const backgroundNames = names('background');

/** A quiet fill is its usual token, or on a grey surface one of the others (`data-surface` in noda.css). */
const fills: Record<string, string[]> = {
  'fill-secondary': ['secondary', 'primary'],
  'fill-tertiary': ['tertiary', 'primary'],
  'fill-track': ['secondary', 'accent-muted'],
  'fill-selected': ['accent-subtle', 'accent-muted'],
};

/** Pairs in one class string. A state changes only what it names: in `bg-primary text-link-default hover:bg-secondary` the text stays. */
function pairsIn(classes: string) {
  const byState = new Map<string, { text?: string; background?: string; layer?: string }>();
  for (const word of classes.split(/\s+/)) {
    // The `state-hover` and `state-pressed` utilities lie on top of the background instead of replacing it.
    const [, on, layer] = word.match(/^(.*:)?(state-(?:hover|pressed))$/) ?? [];
    if (layer) byState.set(on ?? '', { ...byState.get(on ?? ''), layer });
    const [, state, kind, name] = word.match(/^(.*:)?(text|bg)-([a-z-]+(?:\/\d+)?)!?$/) ?? [];
    const key = kind === 'text' ? 'text' : 'background';
    if (
      !name ||
      !(kind === 'text' ? textNames : [...backgroundNames, ...Object.keys(fills)]).includes(name.split('/')[0])
    )
      continue;
    byState.set(state ?? '', { ...byState.get(state ?? ''), [key]: name });
  }
  const base = byState.get('');
  return [...byState.values()].flatMap((own) => {
    const { text, background, layer } = { ...base, ...own };
    if (!text || !background) return [];
    return (fills[background] ?? [background]).map((bg) => `${text} on ${bg}${layer ? ` + ${layer}` : ''}`);
  });
}

const sources = import.meta.glob<string>(['../components/**/*.tsx', '!**/*.stories.tsx', '!**/*.test.tsx'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
/** Pair → components that use it. */
const used = new Map<string, Set<string>>();
for (const [path, code] of Object.entries(sources))
  for (const [, , string] of code.matchAll(/(["'`])((?:(?!\1)[^\\\n])*)\1/g))
    for (const pair of pairsIn(string))
      used.set(pair, (used.get(pair) ?? new Set()).add(path.split('/').at(-1)!.replace('.tsx', '')));

const pairs = new Set([
  ...Object.entries(table).flatMap(([text, backgrounds]) => backgrounds.map((bg) => `${text} on ${bg}`)),
  ...used.keys(),
]);

describe('text contrast', () => {
  test('every text token says what it stands on', () => {
    expect(textNames.filter((name) => name !== '*' && !table[name] && !exempt.includes(name))).toEqual([]);
  });

  test.each(Object.keys(themes))('%s theme: at least 4.5:1', (theme) => {
    const low = [...pairs].flatMap((pair) => {
      const [text, background] = pair.split(' on ');
      if (exempt.includes(text) || notShown.includes(pair)) return [];
      const value = ratio(theme, text, background);
      const where = used.get(pair);
      return value < MIN
        ? [`${theme}: ${pair} = ${value.toFixed(2)}${where ? ` (${[...where].join(', ')})` : ''}`]
        : [];
    });
    expect(low).toEqual(known.filter((line) => line.startsWith(theme)));
  });
});
