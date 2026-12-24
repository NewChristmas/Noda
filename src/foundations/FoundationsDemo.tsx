import css from '../styles/tokens.css?raw';
import { DocTable, Token } from '../../.storybook/blocks';
import { Button } from '../components/Button/Button';
import { TextField } from '../components/TextField/TextField';
import { Badge } from '../components/Badge/Badge';

// Every table here is read from tokens.css, so the pages cannot drift from the Figma export.
const block = (selector: string) => {
  const i = css.indexOf(`${selector} {`);
  return css.slice(i, css.indexOf('\n}', i));
};
const vars = (b: string, prefix: string) =>
  [...b.matchAll(/--([\w-]+):\s*([^;]+);/g)]
    .filter((m) => m[1].startsWith(prefix))
    .map((m) => [m[1], m[2].trim()] as const);
const theme = block('@theme static');
const light = Object.fromEntries(vars(theme, ''));
const dark = Object.fromEntries(vars(block('[data-theme="dark"], .dark'), ''));
/** `var(--noda-blue-600)` → `blue-600`; anything else as written. */
const short = (v = '—') =>
  v.replace(/var\(--noda-([\w-]+)\)/g, '$1').replace(/color-mix\(in srgb, (\S+) (\d+%), transparent\)/, '$1 at $2');

/** The values are written out: on a dark page a nested `data-theme="light"` would still show the dark ones. */
function Swatch({ name, mode }: { name: string; mode: 'light' | 'dark' }) {
  const valueOf = (token: string) => (mode === 'dark' && dark[token]) || light[token];
  return (
    <span
      className="inline-flex size-32 shrink-0 rounded-8 p-4"
      style={{ background: valueOf('background-color-primary') }}
    >
      <span
        className="size-full rounded-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,currentColor_12%,transparent)]"
        style={{ background: valueOf(name), color: valueOf('text-color-primary') }}
      />
    </span>
  );
}

const groups = {
  'background-color': ['bg', 'bg-'],
  'text-color': ['text', 'text-'],
  'border-color': ['border', 'border-'],
  'color-icon': ['icon', 'text-icon-'],
} as const;

/** Semantic colors of one group with both themes side by side. */
export function SemanticColors({ group }: { group: keyof typeof groups }) {
  const [, cls] = groups[group];
  return (
    <DocTable
      head={['Light', 'Dark', 'Class', 'Light value', 'Dark value']}
      kinds={['text', 'text', 'text', 'muted', 'muted']}
      rows={vars(theme, `${group}-`).map(([name, value]) => {
        return [
          <Swatch name={name} mode="light" />,
          <Swatch name={name} mode="dark" />,
          <span className="whitespace-nowrap">
            <Token>{cls + name.slice(group.length + 1)}</Token>
          </span>,
          short(value),
          short(dark[name]),
        ];
      })}
    />
  );
}

/** The primitive palette, one row per hue. Internal: components never use these directly. */
export function Palette() {
  const prims = vars(block(':root'), 'noda-').filter(([n]) => /-\d+$/.test(n));
  const step = (n: string) => Number(n.match(/\d+$/)?.[0]);
  const hues = [...new Set(prims.map(([n]) => n.replace(/^noda-|-\d+$/g, '')))];
  return (
    <div className="sb-unstyled flex flex-col gap-12">
      {hues.map((hue) => (
        <div key={hue} className="flex items-center gap-12">
          <span className="w-80 shrink-0 text-p2 text-secondary">{hue}</span>
          <div className="flex flex-1 gap-4">
            {prims
              .filter(([n]) => n.replace(/^noda-|-\d+$/g, '') === hue)
              .sort(([a], [b]) => step(a) - step(b))
              .map(([n, v]) => (
                <span
                  key={n}
                  title={`${n.slice(5)} ${v}`}
                  className="h-40 flex-1 rounded-8 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--noda-neutral-900)_8%,transparent)]"
                  style={{ background: v }}
                />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Text styles: a live sample at its size, then the numbers. */
export function TypeScale() {
  const styles = vars(theme, 'text-').filter(([n]) => /^text-[hpc]\d$/.test(n));
  return (
    <DocTable
      head={['Sample', 'Class', 'Size / line', 'Weight']}
      kinds={['text', 'token', 'muted', 'muted']}
      rows={styles.map(([n, size]) => {
        const get = (k: string) => vars(theme, `${n}--${k}`)[0]?.[1];
        const sample = (
          <span className={`${n} ${n.startsWith('text-h') ? 'font-heading' : ''} text-primary`}>
            {n.startsWith('text-h') ? 'Payments' : 'Paid to Coffee Lab, $12.40'}
          </span>
        );
        return [sample, n, `${size} / ${get('line-height')}`, get('font-weight') ?? '400'];
      })}
    />
  );
}

/** Spacing steps from the Figma `spacing` collection. In code 1 unit = 1 px: `p-16`, `gap-8`. */
const spacing = [0, 2, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 64, 80];
export function SpacingScale() {
  return (
    <DocTable
      head={['Step', 'Figma', 'Class', 'Size']}
      kinds={['text', 'token', 'token', 'text']}
      rows={spacing.map((s) => [
        `${s}`,
        `spacing/${s}`,
        `p-${s}, gap-${s}`,
        <span className="block h-12 rounded-2 bg-(--noda-neutral-900)" style={{ width: Math.max(s, 1) * 2 }} />,
      ])}
    />
  );
}

export function RadiusScale() {
  return (
    <div className="sb-unstyled grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-16">
      {vars(theme, 'radius-')
        .filter(([n]) => n !== 'radius-*')
        .map(([n, v]) => (
          <div key={n} className="flex flex-col gap-8">
            <span className="h-64 border border-primary bg-secondary" style={{ borderRadius: `min(${v}, 32px)` }} />
            <Token>{n.replace('radius-', 'rounded-')}</Token>
            <span className="text-p3 text-tertiary">{v === '9999px' ? 'full' : v}</span>
          </div>
        ))}
    </div>
  );
}

export function ElevationLevels() {
  return (
    <div className="sb-unstyled grid grid-cols-2 gap-24 rounded-24 bg-secondary p-32 md:grid-cols-4">
      {vars(theme, 'shadow-')
        .filter(([n]) => n !== 'shadow-*')
        .map(([n]) => (
          <div key={n} className={`flex h-112 flex-col justify-end gap-4 rounded-16 bg-primary p-16 ${n}`}>
            <span className="text-p2 font-medium text-primary">Level {n.slice(7)}</span>
            <Token>{n}</Token>
          </div>
        ))}
    </div>
  );
}

/** The same three components in every shape mode. Shape is set per subtree with `data-shape`. */
export function ShapeModes() {
  return (
    <div className="sb-unstyled grid grid-cols-1 gap-16 md:grid-cols-2">
      {['default', 'sharp', 'rounded', 'pill'].map((s) => (
        <div key={s} data-shape={s} className="flex flex-col gap-16 rounded-24 bg-secondary p-24">
          <Token>{`data-shape="${s}"`}</Token>
          <TextField label="Card number" defaultValue="4276 1600 1234 5678" />
          <div className="flex items-center gap-12">
            <Button variant="primary">Pay $12.40</Button>
            <Button variant="secondary">Cancel</Button>
            <Badge color="success">Paid</Badge>
          </div>
        </div>
      ))}
    </div>
  );
}

/** "Figma → code" line, the docs' signature detail. */
export function Mapping({ figma, code }: { figma: string; code: string }) {
  return (
    <span className="sb-unstyled inline-flex items-center gap-8 font-code text-p2">
      <span className="text-secondary">{figma}</span>
      <span aria-hidden className="text-tertiary">
        →
      </span>
      <span className="text-primary">{code}</span>
    </span>
  );
}
