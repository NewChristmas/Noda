/**
 * Bundles the commands of the package (`add` and the MCP server) into one file, `dist/mcp.js`. Its libraries go inside: apps that install noda-ui for the
 * components should not download them. Runs after `scripts/ai-docs.mjs`, whose files the server reads.
 */
import { chmodSync, globSync, readFileSync, writeFileSync } from 'node:fs';
import { isBuiltin } from 'node:module';
import { basename, join, resolve } from 'node:path';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..');
const outDir = resolve(root, 'dist');
/** Ready-made screens `npx noda-ui add` can fetch; `parts` comes along with them. */
const screens = globSync('src/patterns/screens/*.tsx', { cwd: root })
  .map((file) => basename(file, '.tsx'))
  .filter((name) => name !== 'parts')
  .sort();

const [{ modules, imports }] = (
  await build({
    configFile: false,
    root,
    logLevel: 'warn',
    define: { __SCREENS__: JSON.stringify(screens) },
    ssr: { noExternal: true },
    build: {
      ssr: resolve(root, 'scripts/mcp/server.mjs'),
      outDir,
      emptyOutDir: false,
      copyPublicDir: false,
      target: 'node20',
      minify: true,
      rolldownOptions: { output: { entryFileNames: 'mcp.js', codeSplitting: false } },
    },
  })
).output;
const outside = imports.filter((name) => !isBuiltin(name));
if (outside.length) throw new Error(`mcp: not bundled: ${outside.join(', ')}`);
chmodSync(resolve(outDir, 'mcp.js'), 0o755);

// The licenses of the bundled libraries ask to travel with their code.
const packages = new Set(
  Object.keys(modules).flatMap((id) => id.match(/^.*[\\/]node_modules[\\/](?:@[^\\/]+[\\/])?[^\\/]+/)?.[0] ?? []),
);
const licenses = [...packages].sort().map((dir) => {
  const { name, version } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const [file] = globSync('LICEN[CS]E*', { cwd: dir });
  if (!file) throw new Error(`mcp: ${name} has no license file`);
  return `${name} ${version}\n\n${readFileSync(join(dir, file), 'utf8').trim()}\n`;
});
writeFileSync(join(outDir, 'mcp.LICENSE.txt'), `Libraries inside mcp.js\n\n${licenses.join('\n---\n\n')}`);
console.log(`mcp: dist/mcp.js with ${licenses.length} libraries inside`);
