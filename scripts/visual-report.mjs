// Sums up the screenshot comparison of a pull request: `node scripts/visual-report.mjs <dir with *.json results>`.
// Fails when a story looks different from the base branch, unless VISUAL_APPROVED=true, and always when a story is broken
// or a part of the comparison did not finish (VISUAL_COMPLETE=false).
import { appendFileSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
const files = readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.json'));
const changed = [];
const added = [];
const broken = [];
let total = 0;

const visit = (suite) => {
  for (const child of suite.suites ?? []) visit(child);
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) {
      total++;
      if (test.annotations.some((a) => a.type === 'new')) added.push(spec.title);
      if (test.status !== 'unexpected') continue;
      const errors = test.results.at(-1).errors.map((e) => e.message ?? '');
      // Anything but a pixel difference (a crash, a story that never shows) can't be approved away.
      const onlyPixels = errors.length > 0 && errors.every((m) => /pixels .*are different|Expected an image/.test(m));
      (onlyPixels ? changed : broken).push(spec.title);
    }
  }
};
for (const file of files) {
  const result = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  for (const error of result.errors) broken.push(error.message);
  for (const suite of result.suites) visit(suite);
}

const approved = process.env.VISUAL_APPROVED === 'true';
const incomplete = process.env.VISUAL_COMPLETE === 'false';
const list = (title, items) =>
  items.length
    ? `<details><summary><b>${title}: ${items.length}</b></summary>\n\n${items
        .sort()
        .map((i) => `- \`${i.split('\n')[0]}\``)
        .join('\n')}\n\n</details>\n`
    : `${title}: 0\n`;
const summary = [
  '## Visual changes against the base branch',
  incomplete
    ? "**Not every story was compared:** a `compare` job did not finish. The label can't approve what nobody has seen: re-run the failed jobs."
    : '',
  `Screenshots compared: ${total}`,
  list('Broken', broken),
  list('Changed', changed),
  list('New, nothing to compare with', added),
  'Before, after and difference: download the `visual-report` artifact and open `index.html`.',
  changed.length > 0 && !approved
    ? 'If every change is intended, add the label `visual-approved` to the pull request. A new push removes it.'
    : '',
]
  .filter(Boolean)
  .join('\n\n');

console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);

if (total === 0) {
  console.error('No results: the screenshot jobs did not run.');
  process.exit(1);
}
if (incomplete || broken.length > 0 || (changed.length > 0 && !approved)) process.exit(1);
