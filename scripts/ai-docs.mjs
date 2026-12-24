/**
 * Writes the documentation AI assistants read, so they use the components that exist and don't invent props:
 *   llms.txt          what Noda is, the rules, and an index of everything below
 *   llms/<name>.md    one file per component: import, props, types, examples, guidelines, accessibility
 *   llms/choosing.md, llms/layout.md, llms/patterns.md, llms/icons.md, llms/tokens.md
 *   components.json   the same props as data, for tools
 * Everything is generated from the code, the stories and the docs pages, so it always matches the version it ships with.
 *
 * Usage: node scripts/ai-docs.mjs [--out dist] [--base-url https://…]. `npm run build` runs it for the npm package; the
 * docs site runs it with its own address, which makes the links in llms.txt absolute.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { API } from 'typescript/unstable/sync';
import { openProject, readApi, root, slugOf } from './ai-docs/api.mjs';
import { readStories } from './ai-docs/examples.mjs';
import { readDocs } from './ai-docs/guidelines.mjs';

const site = 'https://nodaui.com';
/** Examples in a file: at most this many, and together about this many lines (the first one always stays). */
const maxExamples = 4;
const maxExampleLines = 160;

const { values: options } = parseArgs({
  options: { out: { type: 'string', default: 'dist' }, 'base-url': { type: 'string', default: '' } },
});
const out = resolve(options.out);
const link = (path) => (options['base-url'] ? `${options['base-url'].replace(/\/$/, '')}/${path}` : path);
const read = (path) => readFileSync(join(root, path), 'utf8');
const { version, description } = JSON.parse(read('package.json'));

const { project, close } = openProject();
const { groups, publicNames } = readApi(project);

// 1. Collect: the API from the types, the examples from the stories, the advice from the docs pages.
const storybookIds = new Map();
const pages = groups.map((group) => {
  const slug = slugOf(group.folder);
  const file = `src/components/${group.folder}/${group.folder}`;
  const storyFile = project.program.getSourceFile(join(root, `${file}.stories.tsx`));
  const stories = storyFile ? readStories(storyFile, publicNames) : null;
  // `Buttons/Icon Button` is `buttons-icon-button` in Storybook's links.
  if (stories) storybookIds.set(stories.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), slug);
  const [category, ...title] = stories?.title.split('/') ?? ['Building blocks', group.folder];
  return {
    ...group,
    slug,
    category,
    title: title.join('/'),
    hasPage: Boolean(stories),
    examples: stories?.stories ?? new Map(),
    mdx: existsSync(join(root, `${file}.mdx`)) && read(`${file}.mdx`),
  };
});
close();

const pageIds = { 'foundations-layout': 'layout', 'choosing-a-component': 'choosing' };
const linkTo = (id) => {
  const slug = storybookIds.get(id) ?? pageIds[id];
  return slug && `./${slug}.md`;
};
for (const page of pages) {
  page.docs = page.mdx ? readDocs(page.mdx, linkTo) : { stories: [], markdown: '' };
  page.description = page.docs.description || page.components[0]?.description || '';
}
checkExamples(pages);

/** Formats the examples and drops the ones that don't type-check against the public API. */
function checkExamples(all) {
  const dir = join(root, '.ai-docs');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir);
  try {
    const files = new Map();
    for (const { folder, examples } of all) {
      for (const [name, example] of examples) {
        if (!example.code) continue;
        const file = join(dir, `${folder}-${name}.tsx`);
        writeFileSync(file, example.code);
        files.set(file, example);
      }
    }
    const { formatter, javascript } = JSON.parse(read('biome.json'));
    writeFileSync(
      join(dir, 'biome.json'),
      JSON.stringify({ root: true, formatter: { ...formatter, lineWidth: 100 }, javascript }),
    );
    const biome = createRequire(import.meta.url).resolve('@biomejs/biome/bin/biome');
    execFileSync(process.execPath, [biome, 'format', '--write', '--log-level=error', '.'], {
      cwd: dir,
      stdio: ['ignore', 'ignore', 'pipe'],
    });

    const paths = Object.fromEntries(
      ['', '/charts', '/map', '/editor'].map((entry) => [`noda-ui${entry}`, [`../src${entry || '/index'}.ts`]]),
    );
    const configFile = join(dir, 'tsconfig.json');
    writeFileSync(
      configFile,
      JSON.stringify({
        extends: '../tsconfig.json',
        compilerOptions: { paths },
        include: ['*.tsx', '../src/vite-env.d.ts'],
      }),
    );
    const api = new API({ cwd: dir });
    const { program } = api.updateSnapshot({ openProjects: [configFile] }).getProject(configFile);
    for (const [file, example] of files) {
      const errors = [...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file)];
      example.code = errors.length ? undefined : readFileSync(file, 'utf8').trim();
    }
    api.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// 2. Write a file per component.
const blocks = (...parts) => `${parts.filter(Boolean).join('\n\n')}\n`;
const code = (language, text) => `\`\`\`${language}\n${text}\n\`\`\``;

function propLine({ name, type, required, default: initial, description: text }) {
  return `- \`${name}${required ? '' : '?'}: ${type}\`${initial ? `, default \`${initial}\`` : ''}${text ? `. ${text}` : ''}`;
}
function componentSection(component, page) {
  const own = component.props.filter((p) => !p.inherited);
  const inherited = component.props.filter((p) => p.inherited);
  return blocks(
    `### ${component.name}`,
    component.alias && `Also exported as \`${component.alias}\`.`,
    component.description !== page.description && component.description,
    own.map(propLine).join('\n'),
    inherited.length &&
      `${own.length ? 'Also takes' : 'Takes'}${component.extends ? ` (from \`${component.extends}\`)` : ''}:`,
    inherited.map(propLine).join('\n'),
    !component.props.length && 'No props of its own.',
  ).trim();
}

/** The main example, then the ones the docs page shows, then the rest. */
function chooseExamples({ examples, docs }) {
  const order = new Set(['Playground', ...docs.stories, ...examples.keys()]);
  const chosen = [];
  let lines = 0;
  for (const name of order) {
    const text = examples.get(name)?.code;
    if (!text || chosen.length === maxExamples) continue;
    const length = text.split('\n').length;
    if (chosen.length && lines + length > maxExampleLines) continue;
    chosen.push(code('tsx', text));
    lines += length;
  }
  return chosen;
}

function componentPage(page) {
  const names = page.components.map((c) => c.name).filter((name) => !name.includes('.'));
  const imported = names.length ? names : page.helpers.map((h) => h.name);
  const examples = chooseExamples(page);
  return blocks(
    `# ${page.title}`,
    page.description && `> ${page.description}`,
    code('tsx', `import { ${imported.join(', ')} } from '${page.entry}';`),
    page.docs.status && page.docs.status !== 'stable' && `Status: ${page.docs.status}.`,
    page.hasPage && `Live examples: ${site}/docs/components/${page.slug}/`,
    page.components.length > 0 && '## Props',
    ...page.components.map((c) => componentSection(c, page)),
    page.types.length > 0 && blocks('### Types', code('ts', page.types.map((t) => t.code).join('\n\n'))).trim(),
    page.helpers.length > 0 &&
      blocks(
        `## Also exported from \`${page.entry}\``,
        page.helpers
          .map(
            (h) =>
              `- \`${h.name}: ${h.type.length > 300 ? 'object' : h.type}\`${h.description ? `. ${h.description}` : ''}`,
          )
          .join('\n'),
      ).trim(),
    examples.length > 0 && '## Examples',
    ...examples,
    page.docs.markdown,
  );
}

rmSync(join(out, 'llms'), { recursive: true, force: true });
mkdirSync(join(out, 'llms'), { recursive: true });
const write = (path, text) => writeFileSync(join(out, path), text);
for (const page of pages) write(`llms/${page.slug}.md`, componentPage(page));

// 3. Icons, tokens and patterns.
const icons = Object.keys(await import('lucevias')).filter((name) => /^[A-Z]/.test(name));
const iconsVersion = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.resolve('lucevias')), 'utf8'),
).version;
write(
  'llms/icons.md',
  blocks(
    '# Icons',
    `> All ${icons.length} icons of lucevias ${iconsVersion}. A name that is not here does not exist.`,
    code('tsx', "import { Basket } from 'lucevias';\n\n<Basket size={20} />"),
    "Props: `size?: number | string` (default `24`), `color?: string` (default `currentColor`), `weight?: 'thin' | 'light' | 'regular' | 'bold'` (default `regular`), and any `<svg>` attribute. Next to text add `aria-hidden`.",
    icons.join(', '),
  ),
);

const theme = read('src/styles/tokens.css').match(/@theme static \{([\s\S]*?)\n\}/)[1];
const tokenNames = [...new Set([...theme.matchAll(/^ {2}(--[a-z0-9-]+):/gm)].map((m) => m[1]))].filter(
  (name) => !/^--(noda|spacing|shape)|--(line-height|letter-spacing|font-weight)$|-(transparent|current)$/.test(name),
);
const tokenGroups = [
  ['Backgrounds', /^--background-color-/, 'background'],
  ['Text colors', /^--text-color-/, 'color'],
  ['Borders', /^--border-color-/, 'border-color'],
  ['Icon colors', /^--color-icon-/, 'color'],
  ['Accent palette, for data and decoration', /^--color-(accent|chart)-/, ''],
  ['Corner radius', /^--radius-/, 'border-radius'],
  [
    'Text styles. Each also has `--line-height`, `--letter-spacing` and `--font-weight`, such as `--text-p2--line-height`',
    /^--text-(?!color)/,
    'font-size',
  ],
  ['Fonts', /^--font-/, ''],
  ['Shadows', /^--shadow-/, 'box-shadow'],
  ['Motion', /^--(duration|ease)-/, ''],
];
const ungrouped = tokenNames.filter((name) => !tokenGroups.some(([, pattern]) => pattern.test(name)));
if (ungrouped.length) throw new Error(`ai-docs: tokens without a group: ${ungrouped.join(', ')}`);
write(
  'llms/tokens.md',
  blocks(
    '# Design tokens',
    '> CSS variables from `noda-ui/styles.css` and `noda-ui/tailwind.css`. Colors follow `data-theme` by themselves. A name that is not here does not exist.',
    code(
      'css',
      '.panel {\n  padding: 16px;\n  background: var(--background-color-secondary);\n  border-radius: var(--radius-12);\n  color: var(--text-color-primary);\n}',
    ),
    'Spacing has no variables: use multiples of 4 px.',
    ...tokenGroups.map(
      ([title, pattern, property]) =>
        `## ${title}\n\n${property ? `For \`${property}\`. ` : ''}${tokenNames
          .filter((name) => pattern.test(name))
          .map((name) => `\`${name}\``)
          .join(', ')}`,
    ),
  ),
);
write('llms/patterns.md', `${readDocs(read('src/patterns/Principles.mdx'), linkTo).markdown}\n`);
for (const [slug, path] of [
  ['choosing', 'src/ChoosingComponent.mdx'],
  ['layout', 'src/foundations/Layout.mdx'],
]) {
  const { title, description, markdown } = readDocs(read(path), linkTo);
  write(`llms/${slug}.md`, blocks(`# ${title}`, `> ${description}`, markdown));
}

// 4. The index and the data file.
const categories = Map.groupBy(pages, (page) => page.category);
const indexLine = (page) =>
  `- [${page.title}](${link(`llms/${page.slug}.md`)})${page.description ? `: ${page.description}` : ''}`;
write(
  'llms.txt',
  blocks(
    '# Noda UI',
    `> ${description} Version ${version}.`,
    read('scripts/ai-docs/guide.md').trim(),
    `## Reference\n\n${[
      [
        'choosing',
        'Choosing a component',
        'which one to take when several look alike, such as Modal, Sheet, Drawer and Popover',
      ],
      ['layout', 'Layout', 'spacing, alignment, corners and hierarchy, with numbers'],
      ['icons', 'Icons', 'every icon name'],
      ['tokens', 'Design tokens', 'every CSS variable'],
      ['patterns', 'Principles', 'how components make a screen'],
    ]
      .map(([slug, title, text]) => `- [${title}](${link(`llms/${slug}.md`)}): ${text}`)
      .join('\n')}\n- [components.json](${link('components.json')}): all components and props as data`,
    ...[...categories]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([category, items]) => `## ${category}\n\n${items.map(indexLine).join('\n')}`),
  ),
);
write(
  'components.json',
  `${JSON.stringify({
    name: 'noda-ui',
    version,
    components: pages.map((page) => ({
      name: page.title,
      category: page.category,
      description: page.description,
      import: page.entry,
      docs: `llms/${page.slug}.md`,
      exports: page.components,
      types: page.types,
      helpers: page.helpers,
    })),
  })}\n`,
);
// Broken examples are dropped one by one; if most of them break, the setup is wrong (a missing library, a changed API).
const examples = pages.flatMap((page) => [...page.examples.values()]);
const usable = examples.filter((example) => example.code).length;
if (usable < examples.length * 0.9)
  throw new Error(`ai-docs: only ${usable} of ${examples.length} examples type-check`);
const count = pages.reduce((sum, page) => sum + page.components.length, 0);
console.log(
  `ai-docs: ${pages.length} files, ${count} components, ${usable} of ${examples.length} examples usable, in ${relative(process.cwd(), out)}/`,
);
