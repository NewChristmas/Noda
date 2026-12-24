/**
 * Writes `dist/tailwind.css`, for apps that use Tailwind CSS v4 themselves: Noda's theme, variants and utilities as
 * source, not as compiled classes. The app's own Tailwind then makes every class, for its code and for the components.
 * `styles.css` can't do that: it holds only the classes the components use, so any other class silently does nothing.
 *
 * Then builds a stylesheet from it the way an app does and compares the result with `styles.css`: the components must
 * look the same with either file. Runs after `vite build`.
 */
import { globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(join(root, path), 'utf8');

const sources = ['components/**/*.js', 'utils/**/*.js'];
const componentCss = globSync('src/components/*/*.css', { cwd: root }).sort();

const tokensImport = '@import "./tokens.css";\n';
const noda = read('src/styles/noda.css');
if (!noda.includes(tokensImport)) throw new Error('tailwind-entry: noda.css no longer imports tokens.css');

writeFileSync(
  join(root, 'dist/tailwind.css'),
  `/*
 * Noda UI for apps that use Tailwind CSS v4. Import it after Tailwind, instead of noda-ui/styles.css:
 *   @import "tailwindcss";
 *   @import "noda-ui/tailwind.css";
 */

/* Tailwind skips node_modules, so the classes of the components are listed here. */
${sources.map((glob) => `@source "./${glob}";`).join('\n')}

${read('src/styles/tokens.css')}
${noda.replace(tokensImport, '')}
${componentCss.map(read).join('\n')}`,
);

// The check.
const app = mkdtempSync(join(root, 'dist/.tailwind-check-'));
try {
  writeFileSync(join(app, 'app.css'), '@import "tailwindcss" source(none);\n@import "../tailwind.css";\n');
  await build({
    configFile: false,
    root: app,
    logLevel: 'error',
    plugins: [tailwindcss()],
    build: { outDir: 'out', rolldownOptions: { input: join(app, 'app.css'), output: { assetFileNames: 'app.css' } } },
  });
  const classes = (css) =>
    new Set([...css.matchAll(/\.((?:\\.|[\w-])+)/g)].map(([, name]) => name.replaceAll('\\', '')));
  const made = classes(readFileSync(join(app, 'out/app.css'), 'utf8'));
  // styles.css is made from the source, so a word in a comment can become a class there (`static`, `shrink`). Such
  // words are not in the built files; what counts is the class lists there and the components' own CSS.
  const used = new Set(
    globSync(sources, { cwd: join(root, 'dist') }).flatMap((path) => read(`dist/${path}`).split(/[\s"'`]+/)),
  );
  for (const name of classes(componentCss.map(read).join('\n'))) used.add(name);
  const compiled = classes(read('dist/styles.css'));
  const differ = [...used].filter((name) => made.has(name) !== compiled.has(name));
  if (differ.length)
    throw new Error(`tailwind-entry: only one of tailwind.css and styles.css has the classes: ${differ.join(' ')}`);
} finally {
  rmSync(app, { recursive: true, force: true });
}
console.log('tailwind.css: same component classes as styles.css');
