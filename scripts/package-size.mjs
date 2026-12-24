/**
 * What the package costs an app: minified and gzipped, with every library it brings except React.
 *
 *   node scripts/package-size.mjs measure <package dir> <out.json>   measures a built package
 *   node scripts/package-size.mjs report <base.json> <head.json>     compares two of them, for a pull request
 *
 * The report fails when a line grows by more than 5% and the pull request doesn't say why. The reason is a line
 * "Package size: <why it is worth it>" in the description of the pull request.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

const limit = 0.05;

const scenarios = {
  Button: `import { Button } from './dist/index.js'; globalThis.app = [Button];`,
  Form: `import { Button, Checkbox, Form, Select, TextField } from './dist/index.js';
    globalThis.app = [Button, Checkbox, Form, Select, TextField];`,
  'Everything in noda-ui': `import * as all from './dist/index.js'; globalThis.app = all;`,
  'noda-ui/charts': `import * as all from './dist/charts.js'; globalThis.app = all;`,
  'noda-ui/map': `import * as all from './dist/map.js'; globalThis.app = all;`,
  'noda-ui/editor': `import * as all from './dist/editor.js'; globalThis.app = all;`,
};

const gzip = (content) => gzipSync(content, { level: 9 }).length;

async function scriptSize(dir, code) {
  const id = join(dir, 'package-size-entry.js');
  const { output } = await build({
    configFile: false,
    root: dir,
    logLevel: 'error',
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [
      {
        name: 'entry',
        resolveId: (source) => (source === id ? id : null),
        load: (from) => (from === id ? code : null),
      },
    ],
    build: {
      write: false,
      rolldownOptions: { input: id, external: /^react(-dom)?(\/|$)/, output: { format: 'es' } },
    },
  });
  const chunks = new Map(output.filter((file) => file.type === 'chunk').map((chunk) => [chunk.fileName, chunk]));
  // Only what loads at once. Parts loaded on demand (`import()`), such as the languages of Code Block, don't count.
  const loaded = new Set();
  const visit = (name) => {
    if (!chunks.has(name) || loaded.has(name)) return;
    loaded.add(name);
    chunks.get(name).imports.forEach(visit);
  };
  for (const chunk of chunks.values()) if (chunk.isEntry) visit(chunk.fileName);
  return [...loaded].reduce((sum, name) => sum + gzip(chunks.get(name).code), 0);
}

async function measure(dir, out) {
  const sizes = {};
  for (const [name, code] of Object.entries(scenarios)) sizes[name] = await scriptSize(dir, code);
  sizes['styles.css'] = gzip(readFileSync(join(dir, 'dist/styles.css')));
  writeFileSync(out, JSON.stringify(sizes, null, 2));
  console.log(sizes);
}

/** The description as it is now: a re-run of the check has to see a reason written after the first run. */
async function readReason() {
  const { GITHUB_API_URL, GITHUB_REPOSITORY, GH_TOKEN, PR } = process.env;
  if (!PR) return '';
  const response = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/pulls/${PR}`, {
    headers: { authorization: `Bearer ${GH_TOKEN}` },
  });
  if (!response.ok) throw new Error(`package-size: GitHub answered ${response.status} for the pull request`);
  const { body } = await response.json();
  return /^[ *_-]*Package size[ *_]*:[ *_]*(\p{L}.*)$/imu.exec(body ?? '')?.[1].trim() ?? '';
}

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const percent = (change) => `${change > 0 ? '+' : ''}${(change * 100).toFixed(1)}%`;

async function report(baseFile, headFile) {
  const base = JSON.parse(readFileSync(baseFile, 'utf8'));
  const head = JSON.parse(readFileSync(headFile, 'utf8'));
  const rows = Object.entries(head).map(([name, size]) => {
    const change = base[name] ? size / base[name] - 1 : 0;
    return { name, size, before: base[name], change, isOver: change > limit };
  });
  const over = rows.filter((row) => row.isOver);
  const reason = over.length ? await readReason() : '';
  const summary = [
    '## Package size',
    'Minified and gzipped, with the libraries it brings, without React. Parts loaded on demand are not counted.',
    [
      '| | Base | This pull request | Difference |',
      '|---|---|---|---|',
      ...rows.map(
        ({ name, size, before, change, isOver }) =>
          `| ${name} | ${before ? kb(before) : 'new'} | ${kb(size)} | ${isOver ? '**' : ''}${percent(change)}${isOver ? '** ⚠️' : ''} |`,
      ),
    ].join('\n'),
    over.length === 0
      ? ''
      : reason
        ? `Grew by more than ${limit * 100}%. The reason given: ${reason}`
        : `**Grew by more than ${limit * 100}%.** Make it smaller, or add a line \`Package size: why it is worth it\` to the description of the pull request and re-run this check.`,
  ]
    .filter(Boolean)
    .join('\n\n');
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);

  // The line shown next to the check on the pull request, 140 characters at most.
  const changed = rows.filter((row) => Math.abs(row.change) >= 0.001).sort((a, b) => b.change - a.change);
  const line = changed.length ? changed.map((row) => `${row.name} ${percent(row.change)}`).join(', ') : 'No change';
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `line=${line.slice(0, 140)}\n`);

  if (over.length && !reason) {
    console.error(`::error::${over.map((row) => `${row.name} ${percent(row.change)}`).join(', ')}: no reason given`);
    process.exit(1);
  }
}

const [command, ...args] = process.argv.slice(2);
if (command === 'measure') await measure(resolve(args[0]), args[1]);
else if (command === 'report') await report(...args);
else throw new Error('Usage: package-size.mjs measure <package dir> <out.json> | report <base.json> <head.json>');
