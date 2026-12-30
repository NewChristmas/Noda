/**
 * Installs the package the way a project gets it from npm and uses it there: `npm pack`, then two apps outside the
 * repository. Everything here can pass in the repository and still break for users: a file left out of the package,
 * a library missing from `dependencies`, a wrong path in `exports`.
 *
 *   npm run build && node scripts/package-test.mjs [plain] [next]     without a name: both
 *
 * PACKAGE_TEST_DIR=<dir> keeps the apps in that folder, to look into a failure or to open the Next.js app:
 * `npx next start` there.
 */
import { execFile } from 'node:child_process';
import { cpSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const pkg = readJson(join(root, 'package.json'));

const keep = process.env.PACKAGE_TEST_DIR;
const work = keep ? resolve(keep) : mkdtempSync(join(tmpdir(), 'noda-package-'));
mkdirSync(work, { recursive: true });

async function run(cwd, command, ...args) {
  try {
    const { stdout } = await promisify(execFile)(command, args, {
      cwd,
      maxBuffer: 2 ** 26,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
    });
    return stdout;
  } catch (error) {
    throw new Error(`\`${command} ${args.join(' ')}\` failed\n${error.stdout}\n${error.stderr}`);
  }
}
const step = (text) => console.log(`✓ ${text}`);

/** The versions the repository itself uses, so a new release of React or TypeScript doesn't fail a pull request. */
const versions = (...names) =>
  names.map((name) => `${name}@${readJson(join(root, 'node_modules', name, 'package.json')).version}`);
const install = (app, packages) => run(app, 'npm', 'install', '--no-audit', '--no-fund', '--save-exact', ...packages);

const optional = Object.keys(pkg.peerDependenciesMeta);
const react = versions('react', 'react-dom', '@types/react', '@types/react-dom', 'typescript');

function newApp(name) {
  const app = join(work, name);
  rmSync(app, { recursive: true, force: true });
  cpSync(join(root, 'package-tests', name), app, { recursive: true });
  return app;
}

/** Every library a built file imports has to be declared: npm may put an undeclared one in place by accident. */
function checkDependencies(installed) {
  const declared = new Set([...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)]);
  const missing = new Set();
  for (const file of globSync('dist/**/*.{js,d.ts}', { cwd: installed })) {
    // Bundled with its libraries, whose texts look like imports; `scripts/mcp.mjs` checks the real ones.
    if (file === join('dist', 'mcp.js')) continue;
    const code = readFileSync(join(installed, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, source] of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["'`]([^."'`\s][^"'`\s]*)["'`]/g)) {
      const name = source.split('/', source.startsWith('@') ? 2 : 1).join('/');
      if (!declared.has(name) && !builtinModules.includes(name)) missing.add(`${name} (${file})`);
    }
  }
  if (missing.size) throw new Error(`Not in the dependencies of noda-ui: ${[...missing].join(', ')}`);
}

/** An app without any framework: types, both stylesheets, a render on the server and every path in `exports`. */
async function plain(tarball) {
  const app = newApp('plain');
  const specifiers = Object.keys(pkg.exports).map((path) => pkg.name + path.slice(1));
  // `noda-ui/llms/*` is a pattern: one file stands for all.
  const files = specifiers
    .filter((_, i) => typeof Object.values(pkg.exports)[i] === 'string')
    .map((path) => path.replace('*', 'button.md'));
  const code = specifiers.filter((_, i) => typeof Object.values(pkg.exports)[i] !== 'string');
  // The entries that need a library the app installs itself: charts, map and editor.
  const needsLibrary = (path) => ['charts', 'map', 'editor'].some((name) => path === `${pkg.name}/${name}`);

  const check = async (entries, ...flags) => {
    // `skipLibCheck: false`, so the types of the package itself are checked, too.
    writeFileSync(
      join(app, 'entries.ts'),
      entries.map((path, i) => `export * as entry${i} from '${path}';`).join('\n'),
    );
    await run(app, 'npx', 'tsc', '-p', '.', ...flags);
    await run(app, 'node', 'entries.mjs', ...entries);
  };

  await install(app, [tarball, ...react, ...versions('vite', 'tailwindcss', '@tailwindcss/vite')]);
  checkDependencies(join(app, 'node_modules', pkg.name));
  step('plain: installed, every library it imports is declared');

  await check(code.filter((path) => !needsLibrary(path)));
  step('plain: types and imports without the optional libraries');
  await run(app, 'node', 'server.mjs');
  step('plain: renders on the server');
  await run(app, 'node', 'files.mjs', ...files);
  step(`plain: ${files.join(', ')}`);
  await run(app, 'node', 'styles.mjs');
  step('plain: builds with styles.css and with tailwind.css');
  await install(app, versions('@modelcontextprotocol/client'));
  await run(app, 'node', 'mcp.mjs');
  step('plain: the MCP server answers an assistant');

  // Every ready-made screen, as `npx noda-ui add` writes it: from this repository, not from the last release.
  const screens = globSync('*.tsx', { cwd: join(root, 'src/patterns/screens') })
    .map((file) => file.replace('.tsx', ''))
    .filter((name) => name !== 'parts');
  process.env.NODA_SCREENS_DIR = join(root, 'src/patterns/screens');
  await run(app, 'npx', 'noda-ui', 'add', ...screens, '--dir', 'screens');
  await run(app, 'npx', 'tsc', '-p', '.');
  step(`plain: noda-ui add writes ${screens.length} screens, their types are right`);

  await install(app, versions(...optional));
  // The types of MapLibre use the global `GeoJSON`, which TypeScript 6 and later load only when asked.
  await check(code, '--types', 'geojson');
  step(`plain: types and imports of ${code.join(', ')}`);
}

/** A Next.js app with Server Components, built by both of its bundlers. */
async function next(tarball) {
  const app = newApp('next');
  await install(app, [tarball, ...react, ...versions('lucevias', ...optional)]);
  for (const bundler of ['turbopack', 'webpack']) {
    rmSync(join(app, '.next'), { recursive: true, force: true });
    await run(app, 'npx', 'next', 'build', `--${bundler}`);
    step(`next: builds with ${bundler}`);
  }
}

const tests = { plain, next };
const names = process.argv.slice(2);
try {
  const [{ filename }] = JSON.parse(
    await run(root, 'npm', 'pack', '--json', '--ignore-scripts', '--pack-destination', work),
  );
  const chosen = names.length ? names : Object.keys(tests);
  const results = await Promise.allSettled(chosen.map((name) => tests[name](join(work, filename))));
  for (const [i, result] of results.entries()) {
    if (result.status === 'fulfilled') continue;
    console.error(`✗ ${chosen[i]}: ${result.reason.message}`);
    process.exitCode = 1;
  }
} finally {
  if (!keep) rmSync(work, { recursive: true, force: true });
}
