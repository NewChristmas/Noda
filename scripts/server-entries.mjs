/**
 * Writes `dist/<entry>.server.js`, the entries React Server Components load (the `react-server` condition in package.json).
 *
 * A Server Component sees a `'use client'` module as opaque references: `<Tabs>` works, `<Tabs.List>` throws
 * "Cannot access .List on the server". So each component with dotted parts gets two small files next to it:
 *   Tabs.parts.js   ('use client') exports every part under its own name;
 *   Tabs.server.js  puts them back together as `Tabs.List`, `Tabs.Tab`…
 * Everything else is re-exported straight from the file that defines it: with `optimizePackageImports` in the app,
 * webpack then ships only the components a page uses. Runs after `vite build`.
 */
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const dist = resolve(import.meta.dirname, '../dist');
const load = (file) => import(pathToFileURL(file).href);

const isComponent = (value) =>
  typeof value === 'function' || (typeof value === 'object' && value !== null && '$$typeof' in value);
// `Tabs.List`, `PromptInput.Queue.Item`; not `toast.success` or `Context.Provider`.
const partsOf = (value) =>
  isComponent(value) && !('Provider' in value)
    ? Object.entries(value).filter(([name, part]) => /^[A-Z]/.test(name) && isComponent(part))
    : [];

// Which built file each public export comes from.
const sources = new Map();
for (const path of globSync('components/*/*.js', { cwd: dist }).sort()) {
  if (/\.(parts|server)\.js$/.test(path)) continue;
  const file = resolve(dist, path);
  const isClient = /^['"]use client['"]/.test(readFileSync(file, 'utf8'));
  for (const [name, value] of Object.entries(await load(file)))
    sources.set(value, [...(sources.get(value) ?? []), { file, name, isClient }]);
}
const sourceOf = (value, name) => {
  const found = sources.get(value);
  if (!found) throw new Error(`server-entries: no built file exports "${name}"`);
  // Plain data such as `commonCurrencies` is also re-exported by its component; from there the server can't read it.
  const best = found.some((source) => !source.isClient) ? found.filter((source) => !source.isClient) : found;
  return best.find((source) => source.name === name) ?? best[0];
};

const written = new Map();
function writeServerComponent(component, publicName) {
  if (written.has(component)) return written.get(component);
  const { file, name } = sourceOf(component, publicName);
  const base = resolve(dirname(file), name);
  const exports = [];
  const build = (value, path) => {
    const id = path.join('_');
    if (path.length > 1) exports.push(`export const ${id} = ${path.join('.')};`);
    const ref = path.length > 1 ? `parts.${id}` : 'Root';
    const parts = partsOf(value).map(([key, part]) => `${key}: ${build(part, [...path, key])}`);
    return parts.length ? `/* @__PURE__ */ withParts(${ref}, { ${parts.join(', ')} })` : ref;
  };
  const code = build(component, [name]);
  const self = `./${basename(file)}`;
  writeFileSync(`${base}.parts.js`, `'use client';\nimport { ${name} } from '${self}';\n${exports.join('\n')}\n`);
  const helper = relative(dirname(file), resolve(dist, 'utils/withParts.js'));
  writeFileSync(
    `${base}.server.js`,
    `import { ${name} as Root } from '${self}';
import * as parts from './${name}.parts.js';
import { withParts } from '${helper}';
const component = ${code};
export { component as ${name} };
`,
  );
  const result = { file: `${base}.server.js`, name };
  written.set(component, result);
  return result;
}

writeFileSync(
  resolve(dist, 'utils/withParts.js'),
  `import { jsx } from 'react/jsx-runtime';
export const withParts = (Root, parts) => Object.assign((props) => jsx(Root, props), parts);
`,
);

const { exports } = JSON.parse(readFileSync(resolve(dist, '../package.json'), 'utf8'));
for (const entry of Object.values(exports).filter((e) => e['react-server'])) {
  const file = resolve(dist, '..', entry.import);
  const lines = Object.entries(await load(file)).map(([name, value]) => {
    const source = partsOf(value).length ? writeServerComponent(value, name) : sourceOf(value, name);
    const as = source.name === name ? name : `${source.name} as ${name}`;
    return `export { ${as} } from './${relative(dist, source.file)}';`;
  });
  writeFileSync(resolve(dist, '..', entry['react-server']), `${lines.join('\n')}\n`);
}
console.log(`server entries: ${written.size} components with parts`);
