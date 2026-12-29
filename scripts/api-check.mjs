/**
 * Finds what breaks for an app that updates from the last version on npm: a component, prop, type, token or import
 * that is gone or renamed, a value that is no longer taken, a prop that became required.
 *
 *   node scripts/api-check.mjs                   compares the built package with the last version on npm
 *   node scripts/api-check.mjs --base <dir>      also looks at the base branch, built in <dir>, for a pull request
 *   node scripts/api-check.mjs --from <version>  compares with another version
 *
 * It fails when something breaks and no changeset says so. Before 1.0 a breaking change is `minor`: with `^0.8.0` an app
 * gets 0.8.1 by itself, but not 0.9.0. From 1.0 on it is `major`. With --base only the changes of the pull request
 * count, and only its own changesets: what is already in the base branch was checked when it was merged.
 */
import { execFileSync } from 'node:child_process';
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { findBreaks } from './api-check/compare.mjs';
import { openProject } from './typescript.mjs';

const root = resolve(import.meta.dirname, '..');
const work = join(root, '.api-check');
const levels = ['patch', 'minor', 'major'];
const { values: options } = parseArgs({
  options: { base: { type: 'string' }, from: { type: 'string', default: 'latest' } },
});
const base = options.base && resolve(options.base);
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const { name, version } = readJson(join(root, 'package.json'));

/** Takes the types, the styles and package.json: all that the comparison reads. */
function copyPackage(from, to) {
  if (!existsSync(join(from, 'dist/index.d.ts'))) throw new Error(`api-check: run \`npm run build\` in ${from} first`);
  cpSync(join(from, 'package.json'), join(to, 'package.json'));
  cpSync(join(from, 'dist'), join(to, 'dist'), {
    recursive: true,
    filter: (path) => !/\.(js|md|txt)$/.test(path),
  });
}

function downloadPackage(to) {
  mkdirSync(to, { recursive: true });
  const args = ['pack', `${name}@${options.from}`, '--json', '--ignore-scripts', '--pack-destination', work];
  const [{ filename }] = JSON.parse(execFileSync('npm', args, { cwd: work, encoding: 'utf8' }));
  execFileSync('tar', ['-xzf', join(work, filename), '-C', to, '--strip-components=1']);
}

/** The changesets of a folder: file name → its text. */
function changesetsOf(dir) {
  const files = readdirSync(join(dir, '.changeset')).filter((file) => file.endsWith('.md') && file !== 'README.md');
  return new Map(files.map((file) => [file, readFileSync(join(dir, '.changeset', file), 'utf8')]));
}
const levelOf = (changeset) =>
  levels.indexOf(new RegExp(`^['"]?${name}['"]?:\\s*(\\w+)`, 'm').exec(changeset)?.[1] ?? '');

/** Which part of the version grew: 1 for 0.8.0 → 0.9.0; -1 when it is the same. */
function versionStep(from, to) {
  const [a, b] = [from, to].map((text) => text.split('.').map((part) => Number.parseInt(part, 10)));
  const part = a.findIndex((number, i) => b[i] !== number);
  return part === -1 ? -1 : 2 - part;
}

rmSync(work, { recursive: true, force: true });
let breaks;
let published;
let baseVersion;
try {
  downloadPackage(join(work, 'published'));
  copyPackage(root, join(work, 'head'));
  if (base) copyPackage(base, join(work, 'base'));
  published = readJson(join(work, 'published/package.json')).version;
  baseVersion = base && readJson(join(base, 'package.json')).version;
  writeFileSync(
    join(work, 'tsconfig.json'),
    JSON.stringify({ extends: '../tsconfig.json', include: ['*/dist/**/*.d.ts'] }),
  );
  // The folder lies inside the repository, so the types of React are found.
  const { project, close } = openProject(work, join(work, 'tsconfig.json'));
  try {
    breaks = findBreaks(project, join(work, 'published'), join(work, 'head'));
    // A release collects every change since the last one, so it answers for all of them.
    if (base && version === baseVersion)
      for (const key of findBreaks(project, join(work, 'published'), join(work, 'base')).keys()) breaks.delete(key);
  } finally {
    close();
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}

const isRelease = version !== (baseVersion ?? published);
const inBase = base ? changesetsOf(base) : new Map();
const changesets = [...changesetsOf(root)].filter(([file, text]) => inBase.get(file) !== text).map(([, text]) => text);
const needed = published.startsWith('0.') ? 1 : 2;
const enough = changesets.filter((text) => levelOf(text) >= needed);
const hasSteps = enough.some((text) => text.includes('**What to do in your projects**'));

const problem = () => {
  if (!breaks.size) return '';
  if (isRelease)
    return versionStep(published, version) >= needed
      ? ''
      : `Version ${version} breaks apps on ${published}: it needs a ${levels[needed]} step.`;
  if (!enough.length)
    return `This needs a changeset with \`'${name}': ${levels[needed]}\`. Run \`npx changeset\`, or keep the old name and mark it \`@deprecated\`.`;
  if (!hasSteps) return 'The changeset needs the block **What to do in your projects**: see `.changeset/README.md`.';
  return '';
};
const failure = problem();
const list = [...breaks.values()].map(
  ({ where, what }) => `- ${where.startsWith('`') ? where : `**${where}**`}: ${what}`,
);
const report = [
  '## Public API',
  breaks.size
    ? `${base && !isRelease ? 'What this pull request breaks' : 'What breaks'} for an app that updates from ${name} ${published}:`
    : `Nothing ${base && !isRelease ? 'in this pull request ' : ''}breaks an app that updates from ${name} ${published}.`,
  list.join('\n'),
  failure || (breaks.size ? `Announced with a ${levels[needed]} version, as it should be.` : ''),
]
  .filter(Boolean)
  .join('\n\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
if (failure) {
  console.error(`::error::${breaks.size} breaking ${breaks.size === 1 ? 'change' : 'changes'}. ${failure}`);
  process.exitCode = 1;
}
