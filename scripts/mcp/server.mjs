#!/usr/bin/env node
/**
 * The commands of the package: `npx noda-ui add` (`add.mjs`) and `npx noda-ui mcp`.
 * `mcp` gives an AI assistant the components, props, examples, icons and tokens of the installed version.
 * It only reads the files next to it: no network, no writes. `scripts/mcp.mjs` bundles both into `dist/mcp.js`.
 */
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { z } from 'zod';
import { add } from './add.mjs';
import { loadDocs } from './docs.mjs';

const usage = `Usage: npx noda-ui <command>

  add <screen…>   Puts the code of ready-made screens into your project. Without a name it lists them.
  mcp             Starts the MCP server of Noda UI, for an AI assistant. To connect it to Claude Code:
                  claude mcp add noda -- npx -y noda-ui mcp

More: https://nodaui.com/docs/installation/`;

const [command, ...args] = process.argv.slice(2);
if (command !== 'mcp' && command !== 'add') {
  const isHelp = !command || command === 'help' || command === '--help' || command === '-h';
  (isHelp ? console.log : console.error)(isHelp ? usage : `Unknown command: ${command}\n\n${usage}`);
  process.exit(isHelp ? 0 : 1);
}

const docs = loadDocs(import.meta.dirname);

if (command === 'add') {
  try {
    // `scripts/mcp.mjs` writes the names of the screens in when it bundles this file.
    await add(args, {
      version: docs.version,
      screens: __SCREENS__,
      entryOf: (folder) => docs.findComponent(folder)?.entry ?? 'noda-ui',
    });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
  process.exit(0);
}

const instructions = `Documentation of noda-ui ${docs.version}, a React design system with ${docs.count} components.
Before writing UI: search_components to find what fits, then get_component for each one you use. It has the exact import, every prop and working examples.
In a project that doesn't use Noda yet, or for global styles, themes and fonts, read get_guide "setup" first.
Use only the components, props, icons and tokens these tools return. If something is not there, it does not exist: compose it from what is there, or tell the person it is missing.
A link such as ./dropdown.md in the answers means get_component "dropdown"; ./choosing.md and ./layout.md are guides.`;

const text = (value) => ({ content: [{ type: 'text', text: value }] });
const problem = (value) => ({ ...text(value), isError: true });
const line = (page) => `- ${page.name} (\`${page.id}\`, from '${page.entry}'): ${page.description}`;
const annotations = { readOnlyHint: true, openWorldHint: false };

function createServer() {
  const server = new McpServer({ name: 'noda-ui', title: 'Noda UI', version: docs.version }, { instructions });

  server.registerTool(
    'search_components',
    {
      title: 'Search Noda components',
      description:
        'Finds components of Noda UI by name or by what the person needs, such as "pick a date range" or "confirm deleting". Returns names with one line each; get_component has the details.',
      inputSchema: z.object({
        query: z.string().min(1).describe('What to find, in English'),
        limit: z.number().int().min(1).max(30).default(8).describe('How many results at most'),
      }),
      annotations,
    },
    async ({ query, limit }) => {
      const found = docs.searchComponents(query, limit);
      if (!found.length)
        return text(
          `Nothing found for "${query}". Try other words, or get_guide "choosing" to see which component does what.`,
        );
      return text(`${found.map(line).join('\n')}\n\nRead the ones you use with get_component.`);
    },
  );

  server.registerTool(
    'get_component',
    {
      title: 'Read a Noda component',
      description:
        'The full documentation of one Noda UI component: import, every prop with its values and default, types, examples that type-check, when to use it, accessibility.',
      inputSchema: z.object({
        name: z.string().min(1).describe('Name of the component, such as "Icon Button", "icon-button" or "IconButton"'),
      }),
      annotations,
    },
    async ({ name }) => {
      const page = docs.findComponent(name);
      if (page) return text(page.markdown);
      const close = docs.searchComponents(name, 5);
      return problem(
        `Noda UI has no component "${name}".${close.length ? ` The closest ones:\n${close.map(line).join('\n')}` : ' Try search_components.'}`,
      );
    },
  );

  server.registerTool(
    'search_icons',
    {
      title: 'Search icons',
      description:
        'Finds icons of lucevias, the icon set of Noda UI, by the words in their names. Several words give the icons that match any of them, so add synonyms: "trash delete bin".',
      inputSchema: z.object({
        query: z.string().min(1).describe('What the icon shows, in English'),
        limit: z.number().int().min(1).max(100).default(30).describe('How many names at most'),
      }),
      annotations,
    },
    async ({ query, limit }) => {
      const found = docs.searchIcons(query, limit);
      if (!found.length)
        return text(`No icon has "${query}" in its name. Try other words for the same thing or for its shape.`);
      return text(
        `${found.join(', ')}\n\nimport { ${found[0]} } from 'lucevias';\n\nProps: size (default 24), color (default currentColor), weight 'thin' | 'light' | 'regular' | 'bold'. Buttons, fields, tabs and menus set the size themselves; elsewhere pass size={20}. Next to text add aria-hidden.`,
      );
    },
  );

  server.registerTool(
    'get_guide',
    {
      title: 'Read a Noda guide',
      description:
        'Guides that are not about one component. setup: rules, installation, styles with and without Tailwind, themes, Next.js. choosing: which component to take when several look alike. layout: spacing, alignment, corners, with numbers. patterns: how components make a screen. tokens: every CSS variable for colors, radii, text and motion.',
      inputSchema: z.object({ topic: z.enum(Object.keys(docs.guides)) }),
      annotations,
    },
    async ({ topic }) => text(docs.guides[topic]),
  );

  return server;
}

// stdout belongs to the protocol, so problems go to stderr.
serveStdio(createServer, { onerror: (error) => console.error(`noda-ui mcp: ${error.message}`) });
