/**
 * Turns a component's stories into examples that can be pasted into an app: story args become props, the helpers a
 * story uses come along, and imports point at the published package. A story that can't be turned into a complete,
 * self-contained example is left out, so nothing in the docs refers to
 * code a reader does not have. The layout is left to the formatter that runs afterwards.
 */
import { SyntaxKind } from 'typescript/unstable/ast';

class Skip extends Error {}
const skip = (reason) => {
  throw new Skip(reason);
};

const nameOf = (node) => node?.getText().replace(/^['"]|['"]$/g, '');
const unwrap = (node) => {
  let inner = node;
  while (
    [SyntaxKind.SatisfiesExpression, SyntaxKind.AsExpression, SyntaxKind.ParenthesizedExpression].includes(inner?.kind)
  )
    inner = inner.expression;
  return inner;
};
const isFunction = (node) =>
  [SyntaxKind.ArrowFunction, SyntaxKind.FunctionExpression, SyntaxKind.MethodDeclaration].includes(node?.kind);

/** `variant` in `<Tag variant="…">`, `row.variant` and `{ variant: … }` is a key, not a variable. */
const isKey = (child, node) =>
  child === node.name &&
  [
    SyntaxKind.PropertyAccessExpression,
    SyntaxKind.PropertyAssignment,
    SyntaxKind.JsxAttribute,
    SyntaxKind.PropertySignature,
  ].includes(node.kind);

/** Names a piece of code reads, without property names, attribute names and object keys. */
function namesIn(node, names = new Set()) {
  if (node.kind === SyntaxKind.Identifier) names.add(node.text);
  node.forEachChild((child) => {
    if (!isKey(child, node)) namesIn(child, names);
  });
  return names;
}

const isJsx = (node) =>
  [SyntaxKind.JsxElement, SyntaxKind.JsxSelfClosingElement, SyntaxKind.JsxFragment].includes(node.kind);

/**
 * Tells which arg a piece of the render function reads: `args.size` for `(args) => …`, `size` for
 * `({ size, ...args }) => …`. `isRest` is the object that holds all other args; `taken` are the ones outside it.
 */
function argReader(parameter, args) {
  const bound = new Map();
  let rest;
  if (parameter?.name.kind === SyntaxKind.Identifier) rest = parameter.name.text;
  else
    for (const element of parameter?.name.elements ?? []) {
      if (element.dotDotDotToken) rest = element.name.text;
      else {
        const key = nameOf(element.propertyName ?? element.name);
        bound.set(element.name.text, key);
        if (element.initializer && !args.has(key)) args.set(key, element.initializer);
      }
    }
  const read = (node) => {
    if (node.kind === SyntaxKind.Identifier) return bound.get(node.text);
    if (rest && node.kind === SyntaxKind.PropertyAccessExpression && node.expression.getText() === rest)
      return node.name.text;
    return undefined;
  };
  read.isRest = (node) => rest !== undefined && node.kind === SyntaxKind.Identifier && node.text === rest;
  read.taken = new Set(bound.values());
  return read;
}

/** `variant="primary"`, `isOpen`, `items={items}`. */
function attribute(name, node) {
  const text = node.getText();
  if (node.kind === SyntaxKind.TrueKeyword) return name;
  if (node.kind === SyntaxKind.StringLiteral && !/["\\]/.test(node.text)) return `${name}="${node.text}"`;
  return `${name}={${text}}`;
}

/** `null` for a file that has no stories to show. */
export function readStories(file, publicNames) {
  const imports = new Map();
  const locals = new Map();
  for (const node of file.statements) {
    if (node.kind === SyntaxKind.ImportDeclaration) {
      const from = node.moduleSpecifier.text;
      const clause = node.importClause;
      if (clause?.name) imports.set(clause.name.text, { from, name: 'default' });
      for (const element of clause?.namedBindings?.elements ?? [])
        imports.set(element.name.text, {
          from,
          name: (element.propertyName ?? element.name).text,
          isType: clause.getText().startsWith('type ') || element.isTypeOnly,
        });
    } else if (node.kind === SyntaxKind.VariableStatement) {
      for (const declaration of node.declarationList.declarations)
        locals.set(nameOf(declaration.name), { node, value: unwrap(declaration.initializer) });
    } else if (node.name) locals.set(nameOf(node.name), { node });
  }

  const propertiesOf = (value) => {
    const found = new Map();
    for (const property of value?.properties ?? []) {
      if (property.kind === SyntaxKind.SpreadAssignment) {
        for (const [key, node] of propertiesOf(valueOf(property.expression))) found.set(key, node);
      } else
        found.set(
          nameOf(property.name),
          property.kind === SyntaxKind.ShorthandPropertyAssignment ? property.name : (property.initializer ?? property),
        );
    }
    return found;
  };
  /** Follows `Playground.args` and plain names to the object they stand for. */
  const valueOf = (expression) => {
    const node = unwrap(expression);
    if (node?.kind === SyntaxKind.Identifier) return locals.get(node.text)?.value ?? skip(`unknown ${node.text}`);
    if (node?.kind === SyntaxKind.PropertyAccessExpression)
      return unwrap(propertiesOf(valueOf(node.expression)).get(node.name.text)) ?? skip('unknown property');
    return node;
  };

  const meta = propertiesOf(locals.get('meta')?.value);
  const title = meta.get('title')?.text;
  if (!title) return null;

  function codeOf(name) {
    const story = propertiesOf(locals.get(name).value);
    const args = new Map([
      ...propertiesOf(meta.has('args') ? valueOf(meta.get('args')) : undefined),
      ...propertiesOf(story.has('args') ? valueOf(story.get('args')) : undefined),
    ]);
    // `fn()` is a test spy, not something an app passes.
    for (const [key, node] of args)
      if (/^fn\(/.test(node.getText()) || node.getText() === 'undefined') args.delete(key);
    let render = story.get('render') ?? meta.get('render');
    if (render && !isFunction(render)) render = valueOf(render);
    const used = new Set();
    const noteArg = (key) => {
      for (const id of namesIn(args.get(key))) used.add(id);
    };
    const attributes = (skipKeys) => {
      const keys = [...args.keys()].filter((key) => key !== 'children' && !skipKeys.has(key));
      keys.forEach(noteArg);
      return keys.map((key) => attribute(key, args.get(key))).join(' ');
    };
    const children = () => {
      const node = args.get('children');
      if (!node) return '';
      noteArg('children');
      if (node.kind === SyntaxKind.StringLiteral && !/[{}<>]/.test(node.text)) return node.text;
      if (node.kind === SyntaxKind.ParenthesizedExpression) return node.expression.getText();
      return /^<[^>]/.test(node.getText()) || node.kind === SyntaxKind.JsxFragment
        ? node.getText()
        : `{${node.getText()}}`;
    };

    let body;
    if (!render) {
      const component = meta.get('component') ?? skip('no component');
      const tag = component.getText();
      used.add(tag.split('.')[0]);
      const inner = children();
      const props = attributes(new Set());
      body = `return (${inner ? `<${tag} ${props}>${inner}</${tag}>` : `<${tag} ${props} />`});`;
    } else {
      const readArg = argReader(render.parameters[0], args);
      // The story's code with its args written in: `{...args}` becomes the props themselves, `args.size` its value, and
      // `args.orientation === 'vertical' ? … : …` the branch that this story shows.
      const write = (node) => {
        if (node.kind === SyntaxKind.JsxSpreadAttribute && readArg.isRest(node.expression)) {
          const siblings = new Set(
            node.parent.properties.filter((p) => p !== node && p.name).map((p) => nameOf(p.name)),
          );
          if (node.parent.parent.kind === SyntaxKind.JsxSelfClosingElement && args.has('children'))
            skip('children in args');
          return attributes(new Set([...siblings, ...readArg.taken]));
        }
        if (node.kind === SyntaxKind.JsxExpression && node.expression) {
          const shown = choose(node.expression);
          if (shown === null) return '';
          if (shown && isJsx(shown)) return write(shown);
        }
        if (node.kind === SyntaxKind.ConditionalExpression) {
          const shown = choose(node);
          if (shown) return write(shown);
        }
        const key = readArg(node);
        if (key !== undefined) {
          noteArg(args.has(key) ? key : skip(`args.${key} is not set`));
          const value = args.get(key);
          return [SyntaxKind.ArrowFunction, SyntaxKind.ConditionalExpression].includes(value.kind)
            ? `(${value.getText()})`
            : value.getText();
        }
        if (readArg.isRest(node)) skip('args used as a value');
        if (node.kind === SyntaxKind.ShorthandPropertyAssignment) {
          const value = write(node.name);
          return value === node.name.text ? value : `${node.name.text}: ${value}`;
        }
        if (node.kind === SyntaxKind.Identifier) {
          used.add(node.text);
          return node.getText();
        }
        const children = [];
        node.forEachChild((child) => {
          if (!isKey(child, node)) children.push(child);
        });
        const start = node.getStart();
        let text = node.getText();
        for (const child of children.sort((x, y) => y.getStart() - x.getStart())) {
          if (child.getEnd() <= child.getStart()) continue;
          text = text.slice(0, child.getStart() - start) + write(child) + text.slice(child.getEnd() - start);
        }
        // `className={'w-320'}`, left over from a condition, reads better as `className="w-320"`.
        return node.kind === SyntaxKind.JsxAttribute ? text.replace(/=\{'([^'"\\]*)'\}$/, '="$1"') : text;
      };
      /** The branch a condition on args leads to; `null` for nothing, `undefined` when args don't decide it. */
      const choose = (expression) => {
        const node = unwrap(expression);
        if (node.kind === SyntaxKind.ConditionalExpression) {
          const on = truth(node.condition);
          return on === undefined ? undefined : unwrap(on ? node.whenTrue : node.whenFalse);
        }
        if (
          node.kind === SyntaxKind.BinaryExpression &&
          node.operatorToken.kind === SyntaxKind.AmpersandAmpersandToken
        ) {
          const on = truth(node.left);
          return on === undefined ? undefined : on ? unwrap(node.right) : null;
        }
        return undefined;
      };
      const truth = (condition) => {
        const node = unwrap(condition);
        if (
          node.kind === SyntaxKind.BinaryExpression &&
          node.operatorToken.kind === SyntaxKind.EqualsEqualsEqualsToken
        ) {
          const key = readArg(node.left);
          if (key === undefined || node.right.kind !== SyntaxKind.StringLiteral) return undefined;
          return args.get(key)?.text === node.right.text;
        }
        const key = readArg(node);
        if (key === undefined) return undefined;
        const value = args.get(key);
        return value ? !/^(false|null|undefined|0|''|"")$/.test(value.getText()) : false;
      };
      const content = unwrap(render.body);
      const text = write(content);
      body = content.kind === SyntaxKind.Block ? text.slice(1, -1) : `return (${text});`;
    }

    // Bring along the helpers the example uses, and theirs.
    const helpers = new Map();
    const imported = new Map();
    const addImport = (from, text) => imported.set(from, (imported.get(from) ?? new Set()).add(text));
    const constants = [];
    const queue = [...used];
    const seen = new Set();
    while (queue.length) {
      const id = queue.pop();
      if (seen.has(id)) continue;
      seen.add(id);
      const source = imports.get(id);
      if (source) {
        const { from, isType } = source;
        const specifier = `${isType ? 'type ' : ''}${source.name === id ? id : `${source.name} as ${id}`}`;
        if (/\.(jpe?g|png|webp|svg|mp4|mp3|wav)$/.test(from))
          constants.push(`const ${id} = '/${from.split('/').pop()}';`);
        else if (from.startsWith('.')) {
          const entry = publicNames.get(source.name) ?? skip(`${source.name} is not public`);
          if (from.includes('.storybook')) skip('storybook helper');
          addImport(entry, specifier);
        } else if (/storybook/.test(from) || source.name === 'default') skip(`imports ${from}`);
        else addImport(from, specifier);
      } else if (locals.has(id) && id !== 'meta') {
        const { node } = locals.get(id);
        helpers.set(node.getStart(), node.getText().replace(/^export /, ''));
        queue.push(...namesIn(node));
      }
    }
    const importLines = [...imported]
      .sort(([a], [b]) => Number(b.startsWith('noda')) - Number(a.startsWith('noda')))
      .map(([from, names]) => `import { ${[...names].sort().join(', ')} } from '${from}';`);
    const helperText = [...constants, ...[...helpers].sort(([a], [b]) => a - b).map(([, text]) => text)].join('\n\n');
    // An example may not share its name with something it uses.
    const exampleName = seen.has(name) || publicNames.has(name) ? `${name}Example` : name;
    return `${importLines.join('\n')}\n\n${helperText ? `${helperText}\n\n` : ''}export function ${exampleName}() {\n${body}\n}\n`;
  }

  const stories = new Map();
  for (const node of file.statements) {
    if (node.kind !== SyntaxKind.VariableStatement || !/^export const [A-Z]/.test(node.getText())) continue;
    const name = nameOf(node.declarationList.declarations[0].name);
    try {
      if (/!(dev|autodocs)/.test(propertiesOf(locals.get(name).value).get('tags')?.getText() ?? '')) continue;
      const code = codeOf(name);
      stories.set(name, { code });
    } catch (error) {
      if (!(error instanceof Skip)) throw error;
      stories.set(name, { skipped: error.message });
    }
  }
  return { title, stories };
}
