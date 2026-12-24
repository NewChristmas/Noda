/**
 * Turns a component's docs page (MDX) into plain Markdown: the advice, the tables and the keyboard and screen reader
 * notes. Live parts (props panel, measurements, contrast checks) are left out: they only exist in the browser.
 */
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import { unified } from 'unified';

const mdx = unified().use(remarkParse).use(remarkGfm).use(remarkMdx);
const markdown = unified()
  .use(remarkParse)
  .use(remarkGfm, { tablePipeAlign: false })
  .use(remarkStringify, { bullet: '-', rule: '-', emphasis: '_' });

const text = (value) => ({ type: 'text', value });
const paragraph = (children) => ({ type: 'paragraph', children });
/** A prop such as `doText` holds Markdown: `isPending`, **bold**. */
const inline = (value) => markdown.parse(String(value ?? '')).children[0]?.children ?? [];

/** The value of an attribute expression, for the literals docs pages use; JSX becomes its text. */
function evaluate(node) {
  switch (node?.type) {
    case 'Literal':
      return node.value;
    case 'TemplateLiteral':
      return node.quasis.map((q) => q.value.cooked).join('');
    case 'ArrayExpression':
      return node.elements.map(evaluate);
    case 'ObjectExpression':
      return Object.fromEntries(node.properties.map((p) => [p.key.name ?? p.key.value, evaluate(p.value)]));
    case 'JSXElement':
    case 'JSXFragment':
      return node.children.map(evaluate).join('').replace(/\s+/g, ' ').trim();
    case 'JSXText':
      return node.value;
    case 'JSXExpressionContainer':
      return evaluate(node.expression);
    default:
      return '';
  }
}

function attributesOf(node) {
  const found = {};
  for (const { name, value } of node.attributes ?? []) {
    if (name)
      found[name] =
        value && typeof value === 'object'
          ? { expression: value.data?.estree?.body[0]?.expression, raw: value.value }
          : value;
  }
  return found;
}
const valueOf = (attribute) =>
  attribute && typeof attribute === 'object' ? evaluate(attribute.expression) : attribute;

function table(head, rows) {
  const cell = (value) => ({ type: 'tableCell', children: inline(Array.isArray(value) ? value.join(', ') : value) });
  return { type: 'table', children: [head, ...rows].map((row) => ({ type: 'tableRow', children: row.map(cell) })) };
}

/** Several do and don't pairs in a row make one list. */
const joinDoDonts = (nodes) =>
  nodes.reduce((all, node) => {
    const previous = all.at(-1);
    if (node.isDoDont && previous?.isDoDont) previous.children.push(...node.children);
    else all.push(node);
    return all;
  }, []);

/** `linkTo` turns a Storybook docs id (`buttons-icon-button`) into a link, or `undefined` to keep only the text. */
export function readDocs(source, linkTo) {
  const hero = {};
  const stories = [];

  const convertAll = (nodes, context) => nodes.flatMap((node) => convert(node, context));
  function convert(node, context) {
    if (node.type === 'mdxjsEsm' || node.type === 'mdxFlowExpression') return [];
    if (node.type === 'mdxTextExpression') return [text(String(evaluate(node.data?.estree?.body[0]?.expression)))];
    if (node.type === 'mdxJsxTextElement') return convertAll(node.children, context);
    if (node.type === 'mdxJsxFlowElement') return element(node, context);
    if (node.type === 'link') {
      const id = node.url.match(/path=\/(?:docs|story)\/([\w-]+?)--/)?.[1];
      const url = id ? linkTo(id) : node.url;
      return url
        ? [{ ...node, url, children: convertAll(node.children, context) }]
        : convertAll(node.children, context);
    }
    return [node.children ? { ...node, children: convertAll(node.children, context) } : node];
  }

  function element(node, context) {
    const attributes = attributesOf(node);
    const value = (name) => valueOf(attributes[name]);
    switch (node.name) {
      case 'Hero':
        Object.assign(hero, { title: value('title'), description: value('description'), status: value('status') });
        return [];
      case 'div':
      case 'DocTabs':
        return convertAll(node.children, context);
      case 'DocTab': {
        const content = convertAll(node.children, { ...context, tab: value('id') });
        return content.length ? [{ type: 'heading', depth: 2, children: [text(value('title'))] }, ...content] : [];
      }
      case 'Section': {
        const content = joinDoDonts(convertAll(node.children, context));
        // The figures of the Specs tab are live; what remains there is how Figma properties map to props.
        const title = context.tab === 'specs' && value('title') === 'Props' ? 'Figma properties' : value('title');
        // About the picture next to it, which is not here.
        const description = value('description')?.replace(/ Dashed zones show .*$/, '');
        // A section that only introduced a live block has nothing left to say, except in the guidelines.
        if (!content.length && context.tab !== 'guidelines') return [];
        return [
          { type: 'heading', depth: context.tab ? 3 : 2, children: [text(title)] },
          ...(description ? [paragraph(inline(description))] : []),
          ...content,
        ];
      }
      case 'Frame': {
        const story = attributes.of?.raw?.match(/^\w+\.(\w+)$/)?.[1];
        if (story) stories.push(story);
        return [];
      }
      case 'Callout': {
        const title = value('title');
        const content = convertAll(node.children, context);
        return [
          {
            type: 'blockquote',
            children: title ? [paragraph([{ type: 'strong', children: [text(title)] }]), ...content] : content,
          },
        ];
      }
      case 'DoDont': {
        const item = (label, advice) => ({
          type: 'listItem',
          spread: false,
          children: [paragraph([{ type: 'strong', children: [text(label)] }, text(' '), ...inline(advice)])],
        });
        return [
          {
            type: 'list',
            isDoDont: true,
            ordered: false,
            spread: false,
            children: [item('Do:', value('doText')), item('Don’t:', value('dontText'))],
          },
        ];
      }
      case 'KeyTable':
        return [table(value('head') ?? ['Key', 'Action'], value('rows'))];
      case 'DocTable':
        return [table(value('head'), value('rows'))];
      default:
        return [];
    }
  }

  const tree = { type: 'root', children: convertAll(mdx.runSync(mdx.parse(source)).children, {}) };
  return { ...hero, stories, markdown: markdown.stringify(tree).trim() };
}
