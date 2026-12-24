/**
 * Takes the CSS imports out of the type declarations. `tsc` keeps `import './Passcode.css'` in the `.d.ts` file, but the
 * package has one stylesheet and not that file, so TypeScript 6 and later reported an error in every app that checks the
 * types of its libraries (`skipLibCheck: false`). Runs after `tsc`.
 */
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dist = resolve(import.meta.dirname, '../dist');
for (const path of globSync('**/*.d.ts', { cwd: dist })) {
  const file = resolve(dist, path);
  const code = readFileSync(file, 'utf8');
  const clean = code.replace(/^import ['"][^'"]+\.css['"];\n/gm, '');
  if (clean !== code) writeFileSync(file, clean);
}
