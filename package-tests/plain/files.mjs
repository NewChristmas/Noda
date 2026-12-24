// Finds each given file through the `exports` of the package.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

for (const path of process.argv.slice(2)) {
  if (readFileSync(fileURLToPath(import.meta.resolve(path)), 'utf8').length < 100) throw new Error(`${path} is empty`);
}
