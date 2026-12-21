// Prints a Figma plugin snippet that checks src/styles/tokens.css against the live Figma variables.
// Run it inside the Noda UI Figma file (Figma MCP `use_figma`, or the plugin console):
//   node scripts/tokens-check.mjs > /tmp/check.js
// It returns { missing, stale }: lines Figma generates that the file lacks, and hashes of file lines Figma no longer
// generates; turn those hashes back into lines with `node scripts/tokens-check.mjs stale <hash,hash,...>`.
// Line order is ignored. Figma's Variables REST API needs an Enterprise plan, so the check runs in Figma, not in CI.
import { readFileSync } from 'node:fs';

const fnv = (s) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36);
};
const lines = (text) => [
  ...new Set(
    text
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('/*')),
  ),
];

const fileLines = lines(readFileSync('src/styles/tokens.css', 'utf8'));
if (process.argv[2] === 'stale') {
  const wanted = new Set(process.argv[3].split(','));
  console.log(fileLines.filter((l) => wanted.has(fnv(l))).join('\n'));
  process.exit(0);
}
const exporter = readFileSync('scripts/export-tokens.figma.js', 'utf8').replace(/return out\.join\('\\n'\);\s*$/, '');

console.log(`${exporter}
const fnv = ${fnv.toString()};
const lines = ${lines.toString()};
const fileHashes = new Set(${JSON.stringify(fileLines.map(fnv))});
const figmaLines = lines(out.join('\\n'));
const figmaHashes = new Set(figmaLines.map(fnv));
return {
  missing: figmaLines.filter((l) => !fileHashes.has(fnv(l))),
  stale: [...fileHashes].filter((h) => !figmaHashes.has(h)).join(','),
};`);
