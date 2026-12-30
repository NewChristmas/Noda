/** What the MCP server knows: the files `scripts/ai-docs.mjs` writes next to it in `dist/`, and the search over them. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Words that say nothing about which component is meant. */
const stopWords = new Set(
  'a an and are as at be by can component components for from i in into is it its need of on or show that the this to ui use user users want when where which with'.split(
    ' ',
  ),
);

/** What people call an icon, where its name has another word. */
const iconNames = {
  attach: 'Paperclip',
  back: 'ArrowLeft CaretLeft',
  close: 'X',
  delete: 'Trash',
  edit: 'PencilSimple',
  email: 'Envelope',
  external: 'ArrowSquareOut',
  favorite: 'Star Heart',
  filter: 'Funnel',
  hide: 'EyeSlash',
  home: 'House',
  location: 'MapPinSimple',
  logout: 'SignOut',
  menu: 'List',
  message: 'ChatCircle',
  more: 'DotsThree DotsThreeVertical',
  notification: 'Bell',
  photo: 'Image',
  refresh: 'ArrowsClockwise',
  save: 'FloppyDisk BookmarkSimple',
  search: 'MagnifyingGlass',
  send: 'PaperPlaneTilt PaperPlaneRight',
  settings: 'Gear GearSix SlidersHorizontal',
  show: 'Eye',
  success: 'CheckCircle',
  undo: 'ArrowCounterClockwise',
};

/** `IconButton`, `icon-button` and `Icon Buttons` give the same words. */
const splitWords = (text) =>
  text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
const wordsOf = (text) =>
  splitWords(text)
    .filter((word) => !stopWords.has(word))
    .map(stem);
/** Rough on purpose: it only has to do the same to the question and to the text. */
function stem(word) {
  const base = word
    .replace(/ies$/, 'y')
    .replace(/(ss|x|ch|sh)es$/, '$1')
    .replace(/([^su])s$/, '$1');
  const root = base.length > 5 ? base.replace(/(ation|ing|ion|ed)$/, '') : base;
  return root.length > 3 ? root.replace(/e$/, '') : root;
}
const compact = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

export function loadDocs(dir) {
  const read = (path) => readFileSync(join(dir, path), 'utf8');
  const { version, components } = JSON.parse(read('components.json'));
  const index = read('llms.txt');
  const guides = {
    setup: `# Rules and setup\n\n${index.slice(index.indexOf('## Rules'), index.indexOf('## Reference')).trim()}\n`,
    ...Object.fromEntries(['choosing', 'layout', 'patterns', 'tokens'].map((name) => [name, read(`llms/${name}.md`)])),
  };
  // "| A list of actions behind a button | [Dropdown](./dropdown.md) |": what people need, in their words.
  const needs = new Map();
  for (const line of guides.choosing.split('\n').filter((row) => row.startsWith('|')))
    for (const [, id] of line.matchAll(/\]\(\.\/([a-z0-9-]+)\.md\)/g))
      needs.set(id, `${needs.get(id) ?? ''} ${line.replace(/\]\(.*?\)/g, ']')}`);

  const pages = components.map((component) => {
    const id = component.docs.replace(/^llms\/|\.md$/g, '');
    const markdown = read(component.docs);
    const names = [...component.exports, ...component.helpers].map((item) => item.name);
    const props = component.exports.flatMap((item) => item.props.filter((prop) => !prop.inherited));
    return {
      id,
      name: component.name,
      category: component.category,
      description: component.description,
      entry: component.import,
      names,
      markdown,
      // From the strongest sign to the weakest. A word counts once, where it weighs most.
      fields: [
        [10, new Set(wordsOf(component.name))],
        [6, new Set(wordsOf(names.join(' ')))],
        [5, new Set(wordsOf(`${component.description} ${needs.get(id) ?? ''}`))],
        [3, new Set(wordsOf(`${component.category} ${props.map((prop) => prop.name).join(' ')}`))],
        [1, new Set(wordsOf(markdown))],
      ],
    };
  });
  const icons = read('llms/icons.md')
    .trim()
    .split('\n')
    .at(-1)
    .split(', ')
    .map((name) => ({ name, words: splitWords(name).map(stem) }));
  const alsoCalled = new Map(Object.entries(iconNames).map(([word, names]) => [stem(word), names.split(' ')]));
  const missing = [...alsoCalled.values()].flat().filter((name) => !icons.some((icon) => icon.name === name));
  if (missing.length) throw new Error(`Icons that don't exist: ${missing.join(', ')}`);

  /** How rare a word is: "calendar" tells more than "button". */
  const rarity = (word) => {
    const found = pages.filter(({ fields }) => fields.some(([, words]) => words.has(word))).length;
    return Math.log(1 + pages.length / (1 + found));
  };

  function searchComponents(query, limit) {
    const wanted = [...new Set(wordsOf(query))].map((word) => [word, rarity(word)]);
    return pages
      .map((page) => {
        let score = compact(query) === compact(page.name) ? 1000 : 0;
        for (const [word, weight] of wanted) {
          const field = page.fields.find(([, words]) => words.has(word));
          if (field) score += field[0] * weight;
        }
        // "Button" before "Button Group" when both have the word in the name.
        return { page, score: score - page.name.length / 1000 };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ page }) => page);
  }

  /** By title, file name or any export: `Icon Button`, `icon-button`, `IconButton`, `Tabs.List`. */
  function findComponent(name) {
    const key = compact(name.replace(/^.*\/|\.md$/g, ''));
    return (
      pages.find((page) => compact(page.id) === key || compact(page.name) === key) ??
      pages.find((page) => page.names.some((item) => compact(item) === key))
    );
  }

  function searchIcons(query, limit) {
    const wanted = [...new Set(splitWords(query).map(stem))];
    return icons
      .map(({ name, words }) => {
        const score = wanted.reduce((sum, word) => {
          if (words.includes(word) || alsoCalled.get(word)?.includes(name)) return sum + 10;
          return sum + (word.length > 2 && words.some((part) => part.startsWith(word)) ? 4 : 0);
        }, 0);
        return { name, score: score && score - words.length / 10 };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
      .slice(0, limit)
      .map(({ name }) => name);
  }

  return { version, guides, count: pages.length, searchComponents, findComponent, searchIcons };
}
