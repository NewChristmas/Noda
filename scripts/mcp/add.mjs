/**
 * `npx noda-ui add appearance`: puts the code of a ready-made screen into the project, to change it there.
 * Screens are not in the package. They come from the repository, from the commit of the installed version.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export const addUsage = `Usage: npx noda-ui add <screen…> [--dir <folder>] [--overwrite]

Puts the code of ready-made screens into your project, by default into src/screens.
Without a name it lists the screens. See them at https://nodaui.com/docs/components/`;

const importLine = (names, from) => {
  const line = `import { ${names.join(', ')} } from '${from}';\n`;
  return line.length <= 101 ? line : `import {\n${names.map((name) => `  ${name},\n`).join('')}} from '${from}';\n`;
};

/** The file as an app writes it: components come from the package. `entryOf` tells which entry has a component. */
export function toApp(code, entryOf) {
  const found = new Map();
  const rest = code.replace(
    /^import (type )?\{([^}]*)\} from '\.\.\/\.\.\/components\/(\w+)\/[^']+';\n/gm,
    (_, type, names, folder) => {
      const list = names
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean);
      const entry = entryOf(folder);
      found.set(entry, [...(found.get(entry) ?? []), ...list.map((name) => (type ? `type ${name}` : name))]);
      return '';
    },
  );
  const left = rest.match(/from '(\.\.\/[^']+)'/);
  if (left) throw new Error(`the screen needs ${left[1]}, which is not in the package`);
  const lines = [...found].map(([entry, names]) => importLine(names, entry)).join('');
  // After the last import from a package, before the project's own files.
  const at = Math.max(
    0,
    ...[...rest.matchAll(/^import [^;]*? from '[^.'][^']*';\n/gm)].map((match) => match.index + match[0].length),
  );
  return `'use client';\n\n${rest.slice(0, at)}${lines}${rest.slice(at)}`;
}

/** `NotificationSettings`, `notification settings` and `notification-settings` are the same screen. */
const compact = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const slug = (file) => file.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

function readOptions(args) {
  const options = { names: [], dir: existsSync('src') ? 'src/screens' : 'screens', overwrite: false };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--overwrite') options.overwrite = true;
    else if (args[i] === '--dir') {
      options.dir = args[++i];
      if (!options.dir || options.dir.startsWith('-')) throw new Error('--dir needs a folder');
    } else if (args[i].startsWith('-')) throw new Error(`Unknown option: ${args[i]}`);
    else options.names.push(args[i]);
  }
  return options;
}

/**
 * @param args what follows `add` on the command line
 * @param screens names of the screen files of this version, such as `NotificationSettings`
 */
export async function add(args, { version, screens, entryOf }) {
  const { names, dir, overwrite } = readOptions(args);
  if (!names.length) {
    console.log(`${addUsage}\n\nScreens:\n${screens.map((name) => `  ${slug(name)}`).join('\n')}`);
    return;
  }
  const files = names.map((name) => {
    const file = screens.find((screen) => compact(screen) === compact(name));
    if (!file) throw new Error(`There is no screen "${name}". The screens: ${screens.map(slug).join(', ')}`);
    return file;
  });

  // The tests of the package read the screens of the repository they run in.
  const local = process.env.NODA_SCREENS_DIR;
  const read = async (file) => {
    if (local) return readFileSync(join(local, `${file}.tsx`), 'utf8');
    const url = `https://raw.githubusercontent.com/NewChristmas/Noda/v${version}/src/patterns/screens/${file}.tsx`;
    const response = await fetch(url).catch((error) => {
      throw new Error(`Could not reach GitHub: ${error.cause?.message ?? error.message}`);
    });
    if (!response.ok) throw new Error(`Could not download ${url}: ${response.status}`);
    return response.text();
  };

  // Everything is downloaded first: a lost connection leaves no half of a screen behind.
  const code = new Map();
  const queue = [...files];
  for (const file of queue) {
    if (code.has(file)) continue;
    const text = await read(file);
    code.set(file, toApp(text, entryOf));
    queue.push(...[...text.matchAll(/from '\.\/(\w+)'/g)].map((match) => match[1]));
  }

  const folder = resolve(dir);
  mkdirSync(folder, { recursive: true });
  for (const [file, text] of code) {
    const path = join(folder, `${file}.tsx`);
    const shown = relative(process.cwd(), path);
    if (existsSync(path) && !overwrite) {
      if (readFileSync(path, 'utf8') !== text)
        console.log(`Kept ${shown}: it is already there and differs. --overwrite replaces it.`);
      continue;
    }
    writeFileSync(path, text);
    console.log(`Added ${shown}`);
  }
  console.log(
    `\n${[...new Set(files)].map((file) => `import { ${file} } from './${relative('src', join(dir, file)).replaceAll('\\', '/')}';`).join('\n')}`,
  );
  console.log('\nThe layout of the screens needs Tailwind: https://nodaui.com/docs/installation/');
}
