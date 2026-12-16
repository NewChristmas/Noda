// Builds site/.generated/stories.ts from src/components/*/*.stories.tsx: one entry per component with its stories,
// their Storybook ids, display names and the source text of each story export (shown in the Code tab).
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { toId, storyNameFromExport } from 'storybook/internal/csf';
import { parse as parseDocs, builtinResolvers } from 'react-docgen';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const compDir = join(root, 'src', 'components');
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase();

// Props of the story's component (meta.component), read with react-docgen like Storybook's Controls.
const literals = (raw) => {
  const parts = raw.split('|').map((p) => p.trim()).filter(Boolean);
  return parts.length > 1 && parts.every((p) => /^'[^']*'$/.test(p)) ? parts.map((p) => p.slice(1, -1)) : null;
};
function propsOf(storiesSrc, dir) {
  const comp = storiesSrc.match(/\bcomponent:\s*(\w+)/)?.[1];
  if (!comp) return [];
  const from = storiesSrc.match(new RegExp(`import\\s*\\{[^}]*\\b${comp}\\b[^}]*\\}\\s*from\\s*'(\\./[^']+)'`))?.[1];
  if (!from) return [];
  const file = [join(dir, `${from}.tsx`), join(dir, `${from}.ts`)].find(existsSync);
  if (!file) return [];
  const text = readFileSync(file, 'utf8');
  let docs = [];
  try { docs = parseDocs(text, { filename: file, resolver: new builtinResolvers.FindAllDefinitionsResolver() }); } catch { return []; }
  // Compound components (`export const Map = Object.assign(MapRoot, {…})`) are documented on their root; otherwise
  // the definition whose props best match the meta args. Never a sub-part's props (Map.MarkerDot's `color` is not Map's).
  const root = text.match(new RegExp(`export const ${comp}\\s*=\\s*Object\\.assign\\(\\s*(\\w+)`))?.[1];
  const argKeys = [...(storiesSrc.match(/\bargs:\s*\{([^}]*)\}/)?.[1] ?? '').matchAll(/['"]?([\w-]+)['"]?\s*:/g)].map((m) => m[1]);
  const score = (d) => argKeys.filter((k) => k in (d.props ?? {})).length;
  const best = [...docs].sort((a, b) => score(b) - score(a))[0];
  const doc = docs.find((d) => d.displayName === comp) ?? docs.find((d) => d.displayName === root) ?? docs.find((d) => d.displayName === `${comp}Root`) ?? (best && score(best) > 0 ? best : undefined);
  const aliases = Object.fromEntries([...text.matchAll(/export type (\w+)\s*=\s*([^;]+);/g)].map((m) => [m[1], m[2].replace(/\s+/g, ' ')]));
  return Object.entries(doc?.props ?? {}).map(([name, p]) => {
    let raw = p.tsType?.raw ?? p.tsType?.name ?? '';
    const expanded = raw.split('|').map((x) => aliases[x.trim()] ?? x.trim()).join(' | ');
    const options = literals(expanded);
    return { name, type: raw, options, kind: options ? 'enum' : raw === 'boolean' ? 'boolean' : raw === 'string' ? 'string' : raw === 'number' ? 'number' : 'other', default: p.defaultValue?.value ?? null, description: p.description ?? '', required: !!p.required };
  });
}

// Components added since the last release get a "New" badge in the sidebar.
let released = null;
try {
  const rel = execSync("git log -1 --format=%H --grep='^Release noda-ui'", { encoding: 'utf8' }).trim();
  if (rel) released = new Set(execSync(`git ls-tree --name-only ${rel} src/components/`, { encoding: 'utf8' }).split('\n').map((l) => l.split('/').pop()).filter(Boolean));
} catch {}
// Sections of the sidebar and search: components, animations, backgrounds (by the Storybook group).
const sectionOf = (category) => (/^Animations?$|^Motion$/.test(category) ? 'animations' : /^Backgrounds?$/.test(category) ? 'backgrounds' : 'components');

const components = [];
for (const name of readdirSync(compDir).sort()) {
  const file = join(compDir, name, `${name}.stories.tsx`);
  if (!existsSync(file)) continue;
  const src = readFileSync(file, 'utf8');
  // The meta title ("Group/Name"); story data can have its own `title:` fields earlier in the file.
  const title = src.match(/\bconst meta\b[\s\S]*?\btitle:\s*'([^']+)'/)?.[1] ?? [...src.matchAll(/\btitle:\s*'([^']+\/[^']+)'/g)][0]?.[1];
  if (!title) continue;
  const [category, ...rest] = title.split('/');
  const mdx = join(compDir, name, `${name}.mdx`);
  const mdxText = existsSync(mdx) ? readFileSync(mdx, 'utf8') : '';
  const description = mdxText.match(/<Hero[\s\S]*?description="([^"]+)"/)?.[1] ?? '';
  const status = mdxText.match(/<Hero[\s\S]*?status="([^"]+)"/)?.[1] ?? '';
  // Top-level story exports, in file order, each with its own statement text.
  const re = /^export const ([A-Z]\w*)(?::\s*\w*Story(?:Obj)?(?:<[^=\n]*>)?)?\s*=/gm;
  const marks = [...src.matchAll(re)];
  const stories = marks.map((m, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].index : src.length;
    let text = src.slice(m.index, end);
    // Drop trailing helpers that are not part of this story (lines after the statement's closing `;` at column 0).
    const stop = text.search(/;\s*\n(?=\S)/);
    if (stop > -1) text = text.slice(0, stop + 1);
    return { exportName: m[1], name: storyNameFromExport(m[1]), id: toId(title, storyNameFromExport(m[1])), source: text.trim() };
  });
  if (!stories.length) continue;
  components.push({ folder: name, slug: kebab(name), title: rest.join(' / ') || name, category, section: sectionOf(category), isNew: released ? !released.has(name) : false, description, status, props: propsOf(src, join(compDir, name)), stories });
}

const out = join(here, '..', '.generated');
mkdirSync(out, { recursive: true });
const lines = [
  '// Generated by site/scripts/gen-stories.mjs. Do not edit.',
  'export type StoryEntry = { exportName: string; name: string; id: string; source: string };',
  'export type PropEntry = { name: string; type: string; options: string[] | null; kind: \'enum\' | \'boolean\' | \'string\' | \'number\' | \'other\'; default: string | null; description: string; required: boolean };',
  'export type ComponentEntry = { folder: string; slug: string; title: string; category: string; section: "components" | "animations" | "backgrounds"; isNew: boolean; description: string; status: string; props: PropEntry[]; stories: StoryEntry[] };',
  `export const components: ComponentEntry[] = ${JSON.stringify(components, null, 1)};`,
  '',
];
writeFileSync(join(out, 'stories.ts'), lines.join('\n'));
// Client-side loaders: one dynamic import per stories module, so a demo page loads only its own component.
const loaders = [
  "'use client';",
  '// Generated by site/scripts/gen-stories.mjs. Do not edit.',
  'export const loaders: Record<string, () => Promise<Record<string, unknown>>> = {',
  ...components.map((c) => `  ${JSON.stringify(c.folder)}: () => import('../../src/components/${c.folder}/${c.folder}.stories'),`),
  '};',
  '',
];
writeFileSync(join(out, 'loaders.ts'), loaders.join('\n'));
// The documentation kit blocks (.storybook/blocks.tsx) for the site: Storybook imports point at the site's
// stand-ins, the page header is the site's own, and a Frame of a story is a sandbox (demo frame).
let blocks = readFileSync(join(root, '.storybook', 'blocks.tsx'), 'utf8')
  .replace("from '@storybook/addon-docs/blocks';", "from '../shims/sb';")
  .replace("from './container';", "from '../shims/sb';")
  .replace(/from '\.\.\/src\//g, "from '../../src/")
  .replace("from './apca';", "from '../../.storybook/apca';")
  .replace('export function Hero(', 'function StorybookHero(')
  .replace('export function Frame(', 'function StorybookFrame(');
blocks = `'use client';\n// Generated by site/scripts/gen-stories.mjs from .storybook/blocks.tsx. Do not edit.\n/* eslint-disable */\n// @ts-nocheck\n${blocks}
import { Demo } from '../components/Demo';
import { storyIdOf } from '../shims/sb';
import { storySources } from './sources';

/** The site shows its own header and playground, so the page header block renders nothing. */
export function Hero(_: Parameters<typeof StorybookHero>[0]) {
  void StorybookHero;
  return null;
}

/** A story becomes a sandbox; a frame of plain children stays the documentation canvas. */
export function Frame(props: Parameters<typeof StorybookFrame>[0]) {
  const id = props.of ? storyIdOf(props.of) : undefined;
  if (!id) return <StorybookFrame {...props} of={undefined} />;
  return (
    <figure className="sb-unstyled m-0 flex flex-col gap-12">
      <Demo id={id} sourceHtml="" sourceText={storySources[id]} />
      {props.caption && <figcaption className="text-p2 text-secondary">{props.caption}</figcaption>}
    </figure>
  );
}
`;
writeFileSync(join(out, 'blocks.tsx'), blocks);
writeFileSync(join(out, 'sources.ts'), `// Generated. Story source text by story id, for the Code tab of sandboxes inside docs pages.\nexport const storySources: Record<string, string> = ${JSON.stringify(Object.fromEntries(components.flatMap((c) => c.stories.map((st) => [st.id, st.source]))))};\n`);
// Docs pages (MDX) per component, loaded on the client.
writeFileSync(join(out, 'docs.ts'), [
  "'use client';",
  '// Generated by site/scripts/gen-stories.mjs. Do not edit.',
  'export const docs: Record<string, () => Promise<{ default: import("react").ComponentType }>> = {',
  ...components.filter((c) => existsSync(join(compDir, c.folder, `${c.folder}.mdx`))).map((c) => `  ${JSON.stringify(c.folder)}: () => import('../../src/components/${c.folder}/${c.folder}.mdx'),`),
  '};',
  '',
].join('\n'));
console.log(`gen-stories: ${components.length} components, ${components.reduce((n, c) => n + c.stories.length, 0)} stories`);

// Vite-style `?url` import of the MapLibre worker (Map stories and docs): serve the file from
// public/ and resolve the import to its URL.
const vendor = join(here, '..', 'public', 'vendor');
mkdirSync(vendor, { recursive: true });
copyFileSync(join(here, '..', '..', 'node_modules', 'maplibre-gl', 'dist', 'maplibre-gl-worker.mjs'), join(vendor, 'maplibre-gl-worker.mjs'));

// The site's theme switch uses the library's ThemeToggle and circular reveal where this checkout has them.
const hasToggle = existsSync(join(compDir, 'ThemeToggle', 'useThemeTransition.ts'));
writeFileSync(join(out, 'theme-toggle.tsx'), hasToggle
  ? "// Generated.\nexport { ThemeToggle } from '../../src/components/ThemeToggle/ThemeToggle';\nexport { useThemeTransition } from '../../src/components/ThemeToggle/useThemeTransition';\nexport const hasLibraryToggle = true;\n"
  : "// Generated.\nexport { FallbackToggle as ThemeToggle, useInstantTheme as useThemeTransition } from '../components/ThemeFallback';\nexport const hasLibraryToggle = false;\n");
