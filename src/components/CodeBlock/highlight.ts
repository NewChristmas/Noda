import { createHighlighterCore, createCssVariablesTheme, type HighlighterCore, type ThemedToken } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

// Grammars load on demand: each one is its own chunk in the consumer's bundle.
const loaders = {
  bash: () => import('shiki/langs/shellscript.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  diff: () => import('shiki/langs/diff.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  jsx: () => import('shiki/langs/jsx.mjs'),
  markdown: () => import('shiki/langs/markdown.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  sql: () => import('shiki/langs/sql.mjs'),
  tsx: () => import('shiki/langs/tsx.mjs'),
  typescript: () => import('shiki/langs/typescript.mjs'),
  yaml: () => import('shiki/langs/yaml.mjs'),
} as const;

export type CodeLanguage = keyof typeof loaders;

const aliases: Record<string, CodeLanguage> = {
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  shellscript: 'bash',
  js: 'javascript',
  ts: 'typescript',
  py: 'python',
  yml: 'yaml',
  md: 'markdown',
};

/** Maps a fence label (`ts`, `sh`, ...) to a supported grammar; `undefined` renders plain text. */
export function resolveLanguage(lang?: string): CodeLanguage | undefined {
  const l = lang?.toLowerCase().trim() ?? '';
  const name = aliases[l] ?? l;
  return name in loaders ? (name as CodeLanguage) : undefined;
}

let highlighter: Promise<HighlighterCore> | undefined;
const getHighlighter = () =>
  (highlighter ??= createHighlighterCore({
    // Colors are CSS variables (--shiki-*, set in CodeBlock.tsx from accent tokens), so theme switches never re-highlight.
    themes: [
      createCssVariablesTheme({ name: 'noda', variablePrefix: '--shiki-', variableDefaults: {}, fontStyle: false }),
    ],
    langs: [],
    engine: createJavaScriptRegexEngine(),
  }));

/** Loads a grammar ahead of time (stories and tests use it to render the highlighted state). */
export async function preloadLanguage(lang: string) {
  const name = resolveLanguage(lang);
  if (name) await (await getHighlighter()).loadLanguage((await loaders[name]()).default);
}

export async function highlight(code: string, lang: string): Promise<ThemedToken[][] | undefined> {
  const name = resolveLanguage(lang);
  if (!name) return undefined;
  await preloadLanguage(name);
  return (await getHighlighter()).codeToTokens(code, { lang: name, theme: 'noda' }).tokens;
}
