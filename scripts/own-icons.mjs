/**
 * Vite plugin: the icons Noda's components draw come with the package, each only in the weights the components use.
 *
 * An icon of `lucevias` holds all six weights, and an app downloads all six even when a component always draws one.
 * So `import { X } from 'lucevias'` in a component leads to `dist/utils/icons.js`: the same icons, taken from the installed
 * `lucevias`, without the weights no component asks for. Icons an app imports itself are not touched.
 *
 * The weights are read from the source, so nothing has to be listed here. `weight` on an icon must be a plain string
 * (`<X weight="light" />`); anything else stops the build, because the plugin can't know what to keep.
 */
import { globSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const components = resolve(import.meta.dirname, '../src/components');
const iconsFile = resolve(import.meta.dirname, '../src/utils/icons.js');
// Stories, tests and .mdx pages show icons the way an app does, so they keep the whole of `lucevias`.
const isComponentFile = (file) =>
  file.startsWith(components) && /\.tsx?$/.test(file) && !/\.(stories|test)\./.test(file);

/** Which weights the components draw: `{ X: Set { 'regular', 'light' } }`. */
export function findWeights(files) {
  const weights = new Map();
  for (const { path, code } of files) {
    const names = new Map();
    for (const [, list] of code.matchAll(/import\s*\{([^}]*)\}\s*from 'lucevias'/g))
      for (const item of list.split(',').map((part) => part.trim())) {
        if (!item || item.startsWith('type ')) continue;
        const [icon, local = icon] = item.split(/\s+as\s+/);
        names.set(local, icon);
        if (!weights.has(icon)) weights.set(icon, new Set(['regular']));
      }
    if (names.size === 0) continue;
    const found = [...code.matchAll(/<(\w+)\b[^<>]*?\sweight="(\w+)"/g)].filter(([, tag]) => names.has(tag));
    for (const [, tag, weight] of found) weights.get(names.get(tag)).add(weight);
    if (found.length !== [...code.matchAll(/\sweight=/g)].length)
      throw new Error(`own-icons: ${path} has a \`weight\` that is not a plain string on an icon of lucevias`);
  }
  return weights;
}

/**
 * The icons in `weights` as a module of their own, taken from the code of `lucevias`: its index lists the icons, each with
 * a drawing per weight, and the drawings are in the file the index imports. Both come as `{ code, ast }`.
 */
export function pickIcons(index, drawings, weights) {
  const source = ({ code }, node) => code.slice(node.start, node.end);
  const inIndex = readModule(index.ast);
  const inDrawings = readModule(drawings.ast);
  // Without the mark a bundler keeps every icon in the app, used or not.
  const lines = new Map();
  /** Copies what the index calls `name` from the file with the drawings, and returns its name there. */
  const copy = (name) => {
    const local = inDrawings.exported.get(inIndex.imported.get(name));
    const value = inDrawings.declared.get(local);
    if (value) lines.set(local, `const ${local} = /* #__PURE__ */ ${source(drawings, value)};`);
    return value && local;
  };
  const icons = [];
  for (const [icon, keep] of weights) {
    const component = inIndex.declared.get(inIndex.exported.get(icon));
    if (!component) throw new Error(`own-icons: lucevias has no icon ${icon}`);
    // Every icon is `forwardRef((props, ref) => jsx(Icon, { ref, viewBox, variants, ...props }))`.
    const [, base, viewBox, variants] =
      /\(([\w$]+), \{[^}]*\bviewBox: ("[^"]*"),\s*variants: ([\w$]+)/.exec(source(index, component)) ?? [];
    const all = inIndex.declared.get(variants);
    const baseName = copy(base);
    if (!baseName || all?.type !== 'ObjectExpression')
      throw new Error(`own-icons: can't read ${icon}, the code of lucevias has changed`);
    const kept = all.properties.filter(({ key }) => keep.has(key.name));
    if (kept.length !== keep.size) throw new Error(`own-icons: ${icon} has no weight ${[...keep].join(' or ')}`);
    const drawn = kept.map(({ key, value }) => {
      const drawing = copy(value.name);
      if (!drawing) throw new Error(`own-icons: can't find the ${key.name} drawing of ${icon}`);
      return `${key.name}: ${drawing}`;
    });
    icons.push(
      `const own${icon} = /* #__PURE__ */ ownRef((props, ref) => ownJsx(${baseName}, { ref, viewBox: ${viewBox}, variants: own${icon}Drawings, ...props }));`,
    );
    lines.set(`own${icon}`, `const own${icon}Drawings = { ${drawn.join(', ')} };`);
  }
  return [
    "import { forwardRef as ownRef } from 'react';",
    "import { jsx as ownJsx } from 'react/jsx-runtime';",
    ...drawings.ast.body.filter(({ type }) => type === 'ImportDeclaration').map((node) => source(drawings, node)),
    ...lines.values(),
    ...icons,
    `export { ${[...weights.keys()].map((icon) => `own${icon} as ${icon}`).join(', ')} };`,
  ].join('\n');
}

/** What a module declares, imports and exports, by name. */
function readModule(ast) {
  const declared = new Map();
  const imported = new Map();
  const exported = new Map();
  for (const node of ast.body) {
    if (node.type === 'VariableDeclaration') for (const { id, init } of node.declarations) declared.set(id.name, init);
    if (node.type === 'ImportDeclaration' && node.source.value.startsWith('.'))
      for (const item of node.specifiers) imported.set(item.local.name, item.imported.name);
    if (node.type === 'ExportNamedDeclaration')
      for (const { local, exported: name } of node.specifiers) exported.set(name.name, local.name);
  }
  return { declared, imported, exported };
}

export const ownIcons = () => ({
  name: 'noda-own-icons',
  apply: 'build',
  enforce: 'pre',
  resolveId: (id, importer) => (id === 'lucevias' && importer && isComponentFile(importer) ? iconsFile : null),
  load(id) {
    if (id !== iconsFile) return null;
    const files = globSync('**/*.{ts,tsx}', { cwd: components })
      .map((path) => resolve(components, path))
      .filter(isComponentFile)
      .map((path) => ({ path, code: readFileSync(path, 'utf8') }));
    const read = (path) => {
      const code = readFileSync(path, 'utf8');
      return { code, ast: this.parse(code) };
    };
    const indexFile = fileURLToPath(import.meta.resolve('lucevias'));
    const index = read(indexFile);
    const own = index.ast.body.filter((node) => node.type === 'ImportDeclaration' && node.source.value.startsWith('.'));
    if (own.length !== 1)
      throw new Error('own-icons: the drawings of lucevias are not in one file, its code has changed');
    const drawings = read(resolve(dirname(indexFile), own[0].source.value));
    return { code: pickIcons(index, drawings, findWeights(files)), map: null, moduleSideEffects: false };
  },
});
