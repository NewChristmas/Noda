/**
 * Compares two builds of the package through the TypeScript type checker and lists what an app can no longer do.
 * Both are read in one program, so the checker itself says whether a value that used to be right still is.
 *
 * A finding is `{ where, what }`: `Button.size` and "no longer takes 'xl'".
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { API, NodeBuilderFlags, SignatureKind, SymbolFlags } from 'typescript/unstable/sync';

const read = (path) => readFileSync(path, 'utf8');
const readJson = (path) => JSON.parse(read(path));
const isComponentName = (name) => /^[A-Z]/.test(name) && !/^[A-Z][A-Z_\d]+$/.test(name);
const oneLine = (text) => text.replace(/\s+/g, ' ').trim();
const short = (text) => (text.length > 120 ? `${text.slice(0, 117)}…` : text);

/** Opens the folder with the packages. It must lie inside the repository, where the types of React are found. */
export function openPackages(dir) {
  const api = new API({ cwd: dir });
  const config = join(dir, 'tsconfig.json');
  const project = api.updateSnapshot({ openProjects: [config] }).getProject(config);
  if (!project) throw new Error('api-check: TypeScript could not open the packages');
  return { project, close: () => api.close() };
}

/** What no longer works after an update from the package in `before` to the one in `after`. */
export function findBreaks(project, before, after) {
  const { checker, program } = project;
  const found = new Map();
  const add = (where, what) => found.set(`${where}: ${what}`, { where, what });
  const old = readJson(join(before, 'package.json'));
  const next = readJson(join(after, 'package.json'));

  const textOf = (type) => oneLine(checker.typeToString(type, undefined, NodeBuilderFlags.NoTruncation));
  const membersOf = (type) => (type.isUnionType() ? type.getTypes() : [type]);
  const isLiteral = (type) => type.isStringLiteralType() || type.isNumberLiteralType();
  const resolved = (symbol) => (symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol);
  const isOptional = (symbol) => Boolean(symbol.flags & SymbolFlags.Optional);
  const signatureOf = (type) => checker.getSignaturesOfType(type, SignatureKind.Call)[0];
  const isOwn = (symbol) => symbol.declarations.some(({ path }) => !/\/node_modules\//.test(path));

  /** Says how a type got narrower, or nothing when every old value still fits. */
  function narrower(from, to, becameRequired = false) {
    if (checker.isTypeAssignableTo(from, to)) return undefined;
    const lost = membersOf(from)
      .filter((type) => !checker.isTypeAssignableTo(type, to))
      // That it can't be left out any more has a line of its own.
      .filter((type) => !becameRequired || textOf(type) !== 'undefined');
    if (becameRequired && !lost.length) return undefined;
    if (lost.length && lost.every(isLiteral))
      return `no longer takes ${lost.map((type) => textOf(type).replaceAll('"', "'")).join(', ')}`;
    const [a, b] = [textOf(from), textOf(to)];
    // The same words: a type parameter (the two never match), or a named type that has a line of its own.
    return a === b ? undefined : `was \`${short(a)}\`, now \`${short(b)}\``;
  }

  /**
   * The properties of an object type. A union (`single | multiple`) has those of all its members: a property is
   * required only when every member requires it. `never` means a member doesn't allow it.
   */
  function propertiesOf(type) {
    const members = membersOf(type);
    const properties = new Map();
    for (const member of members) {
      for (const symbol of checker.getPropertiesOfType(member)) {
        const entry = properties.get(symbol.name) ?? { symbol, symbols: [], required: 0 };
        properties.set(symbol.name, entry);
        entry.symbols.push(symbol);
        if (!isOptional(symbol)) entry.required++;
      }
    }
    for (const [name, entry] of properties) {
      entry.isRequired = entry.required === members.length;
      if (!isOwn(entry.symbol)) continue;
      entry.types = entry.symbols
        .map((symbol) => checker.getTypeOfSymbol(symbol))
        .filter((t) => !['never', 'undefined'].includes(textOf(t)));
      if (!entry.types.length) properties.delete(name);
    }
    return properties;
  }

  /**
   * The new name of something that is gone: what appeared in the same place, shares a word with it and has the same
   * shape. A shape is a list: the names of the properties, or one line with the type.
   */
  function renamed(name, shape, added) {
    const words = (text) => text.split(/(?=[A-Z])|[^a-zA-Z]/).map((word) => word.toLowerCase());
    const own = new Set(words(name).filter((word) => word.length > 2 && word !== 'props'));
    const match = added.find((other) => {
      const shared = shape.filter((item) => other.shape.includes(item)).length;
      return (
        shared / Math.max(shape.length, other.shape.length) > 0.7 && words(other.name).some((word) => own.has(word))
      );
    });
    return match ? `, probably renamed to \`${match.name}\`` : '';
  }

  function compareProperties(where, from, to) {
    // The types of a library that is not installed any more: there is nothing to compare with.
    if (textOf(from) === 'any') return;
    const [a, b] = [propertiesOf(from), propertiesOf(to)];
    const shapeOf = ({ types }) => [types.map(textOf).join(' | ')];
    const added = [...b]
      .filter(([name, { types }]) => types && !a.has(name))
      .map(([name, property]) => ({ name, shape: shapeOf(property) }));
    const standard = [];
    for (const [name, property] of a) {
      const now = b.get(name);
      if (!now) {
        if (!property.types) standard.push(name);
        else add(`${where}.${name}`, `removed${renamed(name, shapeOf(property), added)}`);
        continue;
      }
      const becameRequired = now.isRequired && !property.isRequired;
      if (becameRequired) add(`${where}.${name}`, 'is now required');
      if (!property.types && !now.types) continue;
      const types = (entry) => entry.types ?? entry.symbols.map((symbol) => checker.getTypeOfSymbol(symbol));
      for (const type of types(property)) {
        if (types(now).some((other) => !narrower(type, other, becameRequired))) continue;
        add(`${where}.${name}`, narrower(type, types(now)[0], becameRequired));
      }
    }
    // A new text of the components: a translation without it shows the English one.
    for (const [name, property] of b)
      if (property.isRequired && !a.has(name) && where !== 'Messages') add(`${where}.${name}`, 'is new and required');
    // Standard attributes come and go together, when a component stops passing them to its element.
    if (standard.length) {
      const rest = standard.length > 5 ? ` and ${standard.length - 5} more` : '';
      add(where, `no longer takes the attributes ${standard.slice(0, 5).join(', ')}${rest}`);
    }
  }

  function compareValue(where, from, to) {
    const [a, b] = [signatureOf(from), signatureOf(to)];
    if (a && b && isComponentName(where.split('.').at(-1).split(' ').at(-1))) {
      if (b.getParameters().length) {
        const props = a.getParameters().length ? checker.getParameterType(a, 0) : undefined;
        if (props) compareProperties(where, props, checker.getParameterType(b, 0));
      } else if (a.getParameters().length) add(where, 'no longer takes props');
      compareParts(where, from, to);
    } else if (a || b) {
      // A hook or a function: what it takes and what it gives back.
      if (!checker.isTypeAssignableTo(to, from) && textOf(from) !== textOf(to))
        add(where, `was \`${short(textOf(from))}\`, now \`${short(textOf(to))}\``);
    } else {
      // A constant: its value may change, its keys may not disappear.
      const keys = new Set(checker.getPropertiesOfType(to).map(({ name }) => name));
      for (const { name } of checker.getPropertiesOfType(from).filter(isOwn))
        if (!keys.has(name)) add(`${where}.${name}`, 'removed');
    }
  }

  /** `Tabs.List` and the other parts that hang on a component. */
  function compareParts(where, from, to) {
    const parts = new Map(checker.getPropertiesOfType(to).map((symbol) => [symbol.name, symbol]));
    for (const part of checker.getPropertiesOfType(from)) {
      if (!isComponentName(part.name) || !isOwn(part)) continue;
      const now = parts.get(part.name);
      if (now) compareValue(`${where}.${part.name}`, checker.getTypeOfSymbol(part), checker.getTypeOfSymbol(now));
      else add(`${where}.${part.name}`, 'removed');
    }
  }

  function compareType(where, from, to) {
    const [a, b] = [from, to].map((symbol) => checker.getDeclaredTypeOfSymbol(symbol));
    const isObject = (type) => membersOf(type).every((member) => member.isObjectType() && !signatureOf(member));
    if (isObject(a) && isObject(b)) compareProperties(where, a, b);
    else {
      const what = narrower(a, b);
      if (what) add(where, what);
    }
  }

  const exportsOf = (file) => {
    const module = checker.getSymbolAtLocation(program.getSourceFile(file));
    return new Map(checker.getExportsOfModule(module).map((symbol) => [symbol.name, resolved(symbol)]));
  };

  /** What an export looks like, to recognise it under a new name. */
  function shapeOfExport(symbol) {
    const isValue = symbol.flags & SymbolFlags.Value;
    const type = isValue ? checker.getTypeOfSymbol(symbol) : checker.getDeclaredTypeOfSymbol(symbol);
    const signature = isValue && isComponentName(symbol.name) && signatureOf(type);
    const object = signature ? signature.getParameters().length && checker.getParameterType(signature, 0) : type;
    const names = object ? [...propertiesOf(object)].filter(([, { types }]) => types).map(([name]) => name) : [];
    return names.length ? names : [textOf(type)];
  }

  function compareEntry(entry, a, b, all) {
    const importPath = (path) => old.name + path.slice(1);
    // `noda-ui/charts: LineChart`; what comes from the main entry needs no address.
    const at = (name) => (entry === '.' ? name : `${importPath(entry)}: ${name}`);
    /** `Button` for `ButtonProps`. The props of a component are compared with the component. */
    const componentOf = (name) => (name.endsWith('Props') && a.has(name.slice(0, -5)) ? name.slice(0, -5) : undefined);
    const added = [...b]
      .filter(([name]) => !a.has(name))
      .map(([name, symbol]) => ({ name, symbol, isValue: Boolean(symbol.flags & SymbolFlags.Value) }));
    for (const [name, symbol] of a) {
      const isValue = Boolean(symbol.flags & SymbolFlags.Value);
      const now = b.get(name);
      if (!now) {
        if (componentOf(name) && !b.has(componentOf(name))) continue;
        const moved = [...all].find(([, names]) => names.has(name))?.[0];
        const others = added
          .filter((other) => other.isValue === isValue)
          .map((other) => ({ name: other.name, shape: shapeOfExport(other.symbol) }));
        const hint = moved ? `, now in \`${importPath(moved)}\`` : renamed(name, shapeOfExport(symbol), others);
        add(at(name), `removed${hint}`);
      } else if (isValue) {
        if (now.flags & SymbolFlags.Value)
          compareValue(at(name), checker.getTypeOfSymbol(symbol), checker.getTypeOfSymbol(now));
        else add(at(name), 'is now only a type');
      } else if (!componentOf(name) || !b.has(componentOf(name))) compareType(at(name), symbol, now);
    }
  }

  /** Names an app uses in its own styles: tokens and other variables, utilities and variants. */
  function compareStyles() {
    const files = [before, after].map((dir) => join(dir, 'dist/tailwind.css'));
    if (!files.every(existsSync)) return;
    const [a, b] = files.map((file) => {
      const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
      return new Map([
        ...[...css.matchAll(/(?<![\w-])(--[\w-]+)\s*:/g)].map(([, name]) => [name, 'CSS variable']),
        ...[...css.matchAll(/@(utility|custom-variant)\s+([\w-]+)/g)].map(([, kind, name]) => [name, kind]),
      ]);
    });
    for (const [name, kind] of a) if (!b.has(name)) add(`\`${name}\``, `${kind.replace('custom-', '')} removed`);
  }

  const all = new Map(
    Object.entries(next.exports)
      .filter(([, { types }]) => types)
      .map(([path, { types }]) => [path, exportsOf(join(after, types))]),
  );
  for (const [path, target] of Object.entries(old.exports)) {
    if (!next.exports[path]) add(`${old.name}${path.slice(1)}`, 'can no longer be imported');
    else if (target.types && all.has(path))
      compareEntry(path, exportsOf(join(before, target.types)), all.get(path), all);
  }
  compareStyles();
  for (const [name, range] of Object.entries(next.peerDependencies ?? {})) {
    const was = old.peerDependencies?.[name];
    const isNeeded = !next.peerDependenciesMeta?.[name]?.optional;
    if (!was && isNeeded) add(name, `the app now has to install it (${range})`);
    // `^3.1.0 || ^4.0.0` after `^3.1.0` only allows more.
    else if (was && was !== range && !range.split(' || ').includes(was)) add(name, `needed ${was}, now ${range}`);
  }
  return found;
}
