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
import { resolve } from 'node:path';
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

/** The icons in `weights` as a module of their own, taken from the code of `lucevias`. `ast` is the parsed `code`. */
export function pickIcons(code, ast, weights) {
  const source = (node) => code.slice(node.start, node.end);
  const declared = new Map();
  const locals = new Map();
  for (const node of ast.body) {
    if (node.type === 'VariableDeclaration') for (const { id, init } of node.declarations) declared.set(id.name, init);
    if (node.type === 'ExportNamedDeclaration')
      for (const { local, exported } of node.specifiers) locals.set(exported.name, local.name);
  }
  // Without the mark a bundler keeps every icon in the app, used or not.
  const lines = new Map();
  const declare = (name, value) => lines.set(name, `const ${name} = /* #__PURE__ */ ${value};`);
  for (const [icon, keep] of weights) {
    const name = locals.get(icon);
    if (!name) throw new Error(`own-icons: lucevias has no icon ${icon}`);
    // Every icon is `forwardRef((props, ref) => jsx(Icon, { ref, viewBox, variants: drawings, ...props }))`.
    const component = source(declared.get(name));
    const [, base, drawings] = /\((\w+), \{[^}]*\bvariants: ([\w$]+)/.exec(component) ?? [];
    const all = declared.get(drawings);
    if (!declared.has(base) || all?.type !== 'ObjectExpression')
      throw new Error(`own-icons: can't read ${icon}, the code of lucevias has changed`);
    const kept = all.properties.filter(({ key }) => keep.has(key.name));
    if (kept.length !== keep.size) throw new Error(`own-icons: ${icon} has no weight ${[...keep].join(' or ')}`);
    declare(base, source(declared.get(base)));
    lines.set(drawings, `const ${drawings} = { ${kept.map(source).join(', ')} };`);
    declare(name, component);
  }
  const imports = ast.body.filter(({ type }) => type === 'ImportDeclaration').map(source);
  const exports = [...weights.keys()].map((icon) => `${locals.get(icon)} as ${icon}`);
  return [...imports, ...lines.values(), `export { ${exports.join(', ')} };`].join('\n');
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
    const code = readFileSync(fileURLToPath(import.meta.resolve('lucevias')), 'utf8');
    return { code: pickIcons(code, this.parse(code), findWeights(files)), map: null, moduleSideEffects: false };
  },
});
