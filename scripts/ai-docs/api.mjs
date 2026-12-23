/**
 * Reads the public API from the code itself, through the TypeScript type checker: every export of every entry, the
 * props of each component with their types, defaults and JSDoc, its dotted parts (`Tabs.List`) and the types they use.
 */
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { API, NodeBuilderFlags, SignatureKind, SymbolFlags } from 'typescript/unstable/sync';
import { SyntaxKind } from 'typescript/unstable/ast';

export const root = resolve(import.meta.dirname, '../..');
const src = `${resolve(root, 'src')}/`;
// On macOS the TypeScript API can give paths in lower case (the disk ignores case), so compare paths without it
// and take folder names from the disk.
const lower = (path) => String(path ?? '').toLowerCase();
const componentsDir = lower(`${src}components/`);
const componentFolder = new Map(readdirSync(`${src}components`).map((name) => [name.toLowerCase(), name]));
/** `Input` for any file inside src/components/Input, whatever the case of the path; otherwise undefined. */
const componentFolderOf = (path) =>
  lower(path).startsWith(componentsDir)
    ? componentFolder.get(lower(path).slice(componentsDir.length).split('/')[0])
    : undefined;

/** Published import path → source file. The locales are plain data and are described in the guide instead. */
const entries = {
  'noda-ui': 'src/index.ts',
  'noda-ui/charts': 'src/charts.ts',
  'noda-ui/map': 'src/map.ts',
  'noda-ui/editor': 'src/editor.ts',
};

// Attributes that components pass through to their element. They are standard HTML, ARIA or
// React Aria plumbing: listing them for each component would bury the props that matter.
const passThrough =
  /^(on(Mouse|Touch|Pointer|Animation|Transition|Hover|Key|GotPointer|LostPointer|Composition|Drag).*|on(Scroll|Wheel|AuxClick|DoubleClick|ContextMenu|Focus|Blur|FocusChange|PressStart|PressEnd|PressUp|PressChange).*|.*Capture|aria-(?!label$|labelledby$).*|data-.*|form.+|dir|lang|hidden|inert|translate|slot|render|excludeFromTabOrder|preventFocusOnPress|suppressHydrationWarning|dangerouslySetInnerHTML|key|ref|className|style)$/;
// Of the attributes that come from React's own typings, only these say something about using a component.
const usefulHtml =
  /^(children|src|alt|href|placeholder|value|defaultValue|onChange|disabled|required|name|type|rows|checked|defaultChecked)$/;

export function openProject() {
  const api = new API({ cwd: root });
  const configFile = resolve(root, 'tsconfig.json');
  const project = api.updateSnapshot({ openProjects: [configFile] }).getProject(configFile);
  if (!project) throw new Error('ai-docs: TypeScript could not open tsconfig.json');
  return { project, close: () => api.close() };
}

const oneLine = (text) => text.replace(/\s+/g, ' ').trim();

export function readApi(project) {
  const { checker, program } = project;
  const typeText = (type) => oneLine(checker.typeToString(type, undefined, NodeBuilderFlags.NoTruncation));
  const inSource = (path) => lower(path).startsWith(lower(src));

  /** `'sm' | 'md'` instead of `ButtonSize | undefined`: the values themselves are what a reader needs. */
  function propType(type, symbol) {
    if (type.isTypeParameter()) return propType(checker.getBaseConstraintOfType(type) ?? type, symbol);
    // The checker sorts values by name; the declaration has them in the designed order: sm, md, lg.
    const declared = oneLine(symbol.declarations[0]?.resolve(project)?.type?.getText() ?? '');
    const alias = types.get(declared)?.node;
    const values = oneLine(alias?.type?.getText() ?? declared).replace(/^\| /, '');
    if (/^('[^']*'|\d+)( \| ('[^']*'|\d+))+$/.test(values)) return values;
    const members = type.isUnionType() ? type.getTypes().filter((t) => typeText(t) !== 'undefined') : [type];
    const texts = members.map(typeText);
    if (members.length > 1 && members.every((t) => t.isStringLiteralType() || t.isNumberLiteralType()))
      return texts.join(' | ').replaceAll('"', "'");
    const text = typeText(type)
      .replace(/ \| undefined$/, '')
      .replace(/^\((.*=>.*)\)$/, '$1');
    if (text === 'false | true') return 'boolean';
    return text.length > 200 && declared ? declared : text;
  }

  /** Defaults written in the parameter list: `({ size = 'md', ...props }: Props)`. */
  function defaultsOf(signature) {
    const pattern = signature.declaration?.resolve(project)?.parameters?.[0]?.name;
    const defaults = {};
    if (pattern?.kind !== SyntaxKind.ObjectBindingPattern) return defaults;
    for (const element of pattern.elements) {
      if (!element.initializer) continue;
      const name = (element.propertyName ?? element.name).getText().replace(/^['"]|['"]$/g, '');
      defaults[name] = oneLine(element.initializer.getText());
    }
    return defaults;
  }

  function propsOf(signature) {
    if (!signature.getParameters().length) return [];
    const type = checker.getParameterType(signature, 0);
    const defaults = defaultsOf(signature);
    // A union of props types (`single | multiple`) exposes only the shared props, so read each member.
    const variants = type.isUnionType() ? type.getTypes() : [type];
    const props = new Map();
    for (const variant of variants) {
      for (const symbol of checker.getPropertiesOfType(variant)) {
        const own = symbol.declarations.some((d) => inSource(d.path));
        const html =
          !own && symbol.declarations.every((d) => /@types\/react\/|@react-types\/shared\/src\/dom/.test(d.path));
        if (!own && (passThrough.test(symbol.name) || (html && !usefulHtml.test(symbol.name)))) continue;
        const propTypeText = propType(checker.getTypeOfSymbol(symbol), symbol);
        // `never` marks a prop as not allowed in this variant.
        if (propTypeText === 'never' || propTypeText === 'undefined') continue;
        const known = props.get(symbol.name);
        const optional = Boolean(symbol.flags & SymbolFlags.Optional);
        if (known) {
          if (known.type !== propTypeText) known.type = [...new Set([known.type, propTypeText])].join(' | ');
          known.required &&= !optional;
          known.seen++;
          continue;
        }
        const description = oneLine(checker.getDocumentationCommentOfSymbol(symbol));
        props.set(symbol.name, {
          name: symbol.name,
          type: propTypeText,
          required: !optional,
          ...(defaults[symbol.name] !== undefined && { default: defaults[symbol.name] }),
          // React Aria's comments run long; the first sentence says what the prop does.
          description: own ? description : description.replace(/^(.*?[.!?])\s.*$/, '$1'),
          ...(!own && { inherited: true }),
          seen: 1,
        });
      }
    }
    return [...props.values()]
      .map(({ seen, ...prop }) => ({ ...prop, required: prop.required && seen === variants.length }))
      .sort((a, b) => Number(a.inherited ?? false) - Number(b.inherited ?? false));
  }

  /** What the props build on (`extends AriaButtonProps`): tells which standard attributes pass through. */
  function extendsOf(signature) {
    const typeNode = signature.declaration?.resolve(project)?.parameters?.[0]?.type;
    const name = typeNode?.kind === SyntaxKind.TypeReference ? typeNode.typeName.getText() : undefined;
    const declaration = name && types.get(name)?.node;
    const clause = declaration?.heritageClauses?.[0];
    return clause ? clause.types.map((t) => oneLine(t.getText())).join(', ') : undefined;
  }

  // Every named type declared in the components, to print the shape of `options: SelectOption[]`.
  const types = new Map();
  for (const file of program.getSourceFileNames()) {
    if (!componentFolderOf(file) || /\.(stories|test)\.tsx?$/.test(file)) continue;
    for (const node of program.getSourceFile(file).statements) {
      if (node.kind === SyntaxKind.InterfaceDeclaration || node.kind === SyntaxKind.TypeAliasDeclaration)
        types.set(node.name.text, { node, file });
    }
  }
  const typesUsedBy = (components) => {
    const found = new Map();
    const visit = (text) => {
      for (const [name] of text.matchAll(/\b[A-Z]\w+\b/g)) {
        const type = types.get(name);
        if (!type || found.has(name)) continue;
        const code = type.node.getText().replace(/^export /, '');
        found.set(name, code);
        visit(code);
      }
    };
    for (const { props } of components) for (const prop of props) if (!prop.inherited) visit(prop.type);
    return [...found].map(([name, code]) => ({ name, code }));
  };

  const resolved = (symbol) => (symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol);
  /** The component folder an export comes from, also for a React Aria part that the folder re-exports. */
  function folderOf(symbol) {
    let folder;
    for (let step = symbol; step; step = step.flags & SymbolFlags.Alias && checker.getImmediateAliasedSymbol(step))
      for (const { path } of step.declarations) folder = componentFolderOf(path) ?? folder;
    return folder;
  }
  const callOf = (symbol) => {
    const type = checker.getTypeOfSymbol(symbol);
    return { type, signature: type && checker.getSignaturesOfType(type, SignatureKind.Call)[0] };
  };
  const isComponentName = (name) => /^[A-Z]/.test(name) && !/^[A-Z][A-Z_\d]+$/.test(name);

  /** A component and its dotted parts, as a flat list: `Tabs`, `Tabs.List`, `Tabs.Tab`. */
  function componentsOf(name, symbol) {
    const { type, signature } = callOf(symbol);
    if (!signature) return [];
    const self = {
      name,
      id: symbol.id,
      description: oneLine(checker.getDocumentationCommentOfSymbol(symbol)),
      extends: extendsOf(signature),
      props: propsOf(signature),
    };
    const parts = checker
      .getPropertiesOfType(type)
      .filter((part) => isComponentName(part.name) && part.declarations.some((d) => inSource(d.path)))
      .flatMap((part) => componentsOf(`${name}.${part.name}`, part));
    return [self, ...parts];
  }

  /** The function a part points at: `Tabs.List = TabList` is the exported `TabList`. */
  const typeIdOf = (symbol) => checker.getTypeOfSymbol(symbol)?.getSymbol()?.id;

  const folders = new Map();
  const publicNames = new Map();
  for (const [entry, file] of Object.entries(entries)) {
    const module = checker.getSymbolAtLocation(program.getSourceFile(resolve(root, file)));
    for (const exported of checker.getExportsOfModule(module)) {
      publicNames.set(exported.name, entry);
      const symbol = resolved(exported);
      if (!(symbol.flags & SymbolFlags.Value)) continue;
      const folder = folderOf(exported);
      if (!folder) throw new Error(`ai-docs: ${exported.name} does not come from src/components`);
      const group = folders.get(folder) ?? { folder, entry, components: [], helpers: [], partIds: new Map() };
      folders.set(folder, group);
      const components = isComponentName(exported.name) ? componentsOf(exported.name, symbol) : [];
      if (components.length) {
        group.components.push(...components);
        for (const part of checker.getPropertiesOfType(checker.getTypeOfSymbol(symbol)))
          if (isComponentName(part.name)) group.partIds.set(typeIdOf(part), `${exported.name}.${part.name}`);
        group.components.find((c) => c.id === symbol.id).typeId = typeIdOf(symbol);
      } else {
        group.helpers.push({
          name: exported.name,
          type: typeText(checker.getTypeOfSymbol(symbol)),
          description: oneLine(checker.getDocumentationCommentOfSymbol(symbol)),
        });
      }
    }
  }

  const groups = [...folders.values()].map(({ partIds, ...group }) => {
    // `TabList` and `Tabs.List` are one component: describe it once, under the dotted name.
    const aliases = new Map();
    const components = group.components.filter(({ name, typeId }) => {
      const part = typeId !== undefined && partIds.get(typeId);
      if (!part || part.startsWith(`${name}.`)) return true;
      aliases.set(part, name);
      return false;
    });
    // The component named like its folder leads the page.
    components.sort(
      (a, b) => Number(b.name.split('.')[0] === group.folder) - Number(a.name.split('.')[0] === group.folder),
    );
    return {
      ...group,
      components: components.map(({ id, typeId, ...c }) => ({
        ...c,
        ...(aliases.has(c.name) && { alias: aliases.get(c.name) }),
      })),
      types: typesUsedBy(components),
    };
  });
  return { groups: groups.sort((a, b) => a.folder.localeCompare(b.folder)), publicNames };
}

export const slugOf = (folder) =>
  folder
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
