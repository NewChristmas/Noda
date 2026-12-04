import { Children, createContext, isValidElement, useContext, useState, type ReactNode } from 'react';
import {
  Button,
  Tree as AriaTree,
  TreeItem as AriaTreeItem,
  TreeItemContent,
  composeRenderProps,
  type Key,
  type Selection,
  type TreeItemProps as AriaTreeItemProps,
  type TreeProps as AriaTreeProps,
} from 'react-aria-components';
import { CaretRight, File, Folder, FolderOpen } from 'lucevias';
import { Checkbox } from '../Checkbox/Checkbox';

export type TreeSize = 'sm' | 'md' | 'lg';

interface Ctx { size: TreeSize; showGuides: boolean; indeterminate: Set<Key> }
const TreeContext = createContext<Ctx>({ size: 'md', showGuides: false, indeterminate: new Set() });

const toSel = (k?: 'all' | Iterable<Key>): Selection => (k === 'all' ? 'all' : new Set(k));

// Maps every `Tree.Item` id to its direct child ids, read from the static JSX children.
function childMap(nodes: ReactNode, map = new Map<Key, Key[]>(), parent?: Key) {
  Children.forEach(nodes, (n) => {
    if (!isValidElement<{ id?: Key; children?: ReactNode }>(n)) return;
    const id = n.props.id;
    if (id === undefined) return childMap(n.props.children, map, parent);
    map.set(id, []);
    if (parent !== undefined) map.get(parent)!.push(id);
    childMap(n.props.children, map, id);
  });
  return map;
}

export interface TreeProps<T> extends Omit<AriaTreeProps<T>, 'className'> {
  /** Figma "Size": row height, sm 28, md 32, lg 36. */
  size?: TreeSize;
  /** Figma "Guides": vertical lines that connect the levels. */
  showGuides?: boolean;
  className?: string;
}

const sizes: Record<TreeSize, { row: string; label: string; meta: string }> = {
  sm: { row: 'h-28', label: 'text-p3', meta: 'text-c2' },
  md: { row: 'h-32', label: 'text-p2', meta: 'text-p3' },
  lg: { row: 'h-36', label: 'text-p1', meta: 'text-p2' },
};

/**
 * Figma Tree. `selectionMode="multiple"` is Figma "Checkbox" (checkboxes in every row), `selectedKeys` is "State = selected",
 * `expandedKeys` is "Type = expanded | collapsed" and `disabledKeys` is "State = disabled". Put `Tree.Item`s inside.
 * With `selectionMode="multiple"` a parent's checkbox cascades: it selects all its descendants, and shows indeterminate
 * while only some are selected. This needs static `Tree.Item` children (not the `items` render function).
 */
export function Tree<T extends object>({ size = 'md', showGuides = false, className = '', selectedKeys, defaultSelectedKeys, onSelectionChange, disabledKeys, children, ...props }: TreeProps<T>) {
  const [own, setOwn] = useState<Selection>(() => toSel(defaultSelectedKeys));
  const cascade = props.selectionMode === 'multiple' && typeof children !== 'function';
  const map = cascade ? childMap(children as ReactNode) : new Map<Key, Key[]>();
  const off = new Set<Key>(disabledKeys);
  // Enabled leaves under `k`; `[]` for a leaf.
  const leaves = (k: Key): Key[] => (map.get(k) ?? []).flatMap((c) => (map.get(c)!.length ? leaves(c) : off.has(c) ? [] : [c]));
  const parents = [...map.keys()].filter((k) => leaves(k).length);
  // Leaves decide everything: a parent is selected when all its leaves are, indeterminate when only some are.
  const derive = (leafSet: Set<Key>) => {
    const sel = new Set(leafSet);
    const indeterminate = new Set<Key>();
    for (const k of parents) {
      const n = leaves(k).filter((l) => leafSet.has(l)).length;
      if (n === leaves(k).length) sel.add(k);
      else if (n) indeterminate.add(k);
    }
    return { sel, indeterminate };
  };
  const given = selectedKeys ? toSel(selectedKeys) : own;
  let value: Selection = given;
  let indeterminate = new Set<Key>();
  if (cascade && given !== 'all') {
    const leafSet = new Set<Key>(given);
    for (const k of given) leaves(k).forEach((l) => leafSet.add(l));
    ({ sel: value, indeterminate } = derive(leafSet));
  }
  const change = (picked: Selection) => {
    let next = picked;
    if (cascade && picked !== 'all') {
      const nx = picked;
      const prev = value === 'all' ? new Set<Key>() : value;
      const leafSet = new Set<Key>([...nx].filter((k) => !parents.includes(k)));
      for (const k of parents) {
        // A toggled parent sets all its leaves; an untouched one follows its leaves.
        if (nx.has(k) !== prev.has(k)) leaves(k).forEach((l) => (nx.has(k) ? leafSet.add(l) : leafSet.delete(l)));
      }
      next = derive(leafSet).sel;
    }
    setOwn(next);
    onSelectionChange?.(next);
  };
  return (
    <TreeContext.Provider value={{ size, showGuides, indeterminate }}>
      <AriaTree {...props} disabledKeys={disabledKeys} selectedKeys={value} onSelectionChange={change} className={`flex flex-col outline-none ${className}`}>
        {children}
      </AriaTree>
    </TreeContext.Provider>
  );
}

export interface TreeItemProps extends Omit<AriaTreeItemProps, 'children' | 'className' | 'textValue'> {
  /** Figma "Label". Also the type-ahead text, unless `textValue` is set. */
  title: string;
  textValue?: string;
  /** Figma "Icon": replaces the folder, open folder and file icons. */
  icon?: ReactNode;
  /** Figma "Meta": a count or note at the end. */
  meta?: ReactNode;
  /** Nested `Tree.Item`s. */
  children?: ReactNode;
  className?: string;
}

function Item({ title, textValue, icon, meta, children, className = '', ...props }: TreeItemProps) {
  const { size, showGuides, indeterminate } = useContext(TreeContext);
  const s = sizes[size];
  return (
    <AriaTreeItem
      {...props}
      textValue={textValue ?? title}
      className={composeRenderProps(className, (cn, { isDisabled, isSelected }) =>
        [
          'group relative flex cursor-default items-center rounded-(--shape-tree-item-container) pe-8 outline-none',
          'transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-focus-visible:shadow-[inset_0_0_0_2px_var(--border-color-focus)]',
          s.row,
          isDisabled ? 'text-disabled' : 'data-hovered:bg-state-hover',
          isSelected && !isDisabled ? 'bg-status-info-subtle' : '',
          cn,
        ].join(' '),
      )}
    >
      <TreeItemContent>
        {({ level, hasChildItems, isExpanded, isSelected, isDisabled, selectionMode }) => (
          <div className="flex min-w-0 flex-1 items-center gap-8" style={{ paddingInlineStart: 8 + (level - 1) * 20 }}>
            {showGuides &&
              Array.from({ length: level - 1 }, (_, i) => (
                <span key={i} aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-(--border-color-secondary)" style={{ insetInlineStart: 16 + i * 20 }} />
              ))}
            {hasChildItems ? (
              <Button slot="chevron" className={`flex size-16 shrink-0 items-center justify-center outline-none ${isDisabled ? 'text-icon-disabled' : 'text-icon-secondary'}`}>
                <CaretRight aria-hidden className={`size-16 transition-transform duration-(--duration-fast) ease-standard motion-reduce:transition-none ${isExpanded ? 'rotate-90' : ''}`} />
              </Button>
            ) : (
              <span aria-hidden className="size-16 shrink-0" />
            )}
            {selectionMode === 'multiple' && <Checkbox slot="selection" size="sm" isIndeterminate={props.id !== undefined && indeterminate.has(props.id)} />}
            <span aria-hidden className={`flex shrink-0 [&_svg]:size-16 ${isDisabled ? 'text-icon-disabled' : isSelected ? 'text-icon-status-info' : 'text-icon-secondary'}`}>
              {icon ?? (hasChildItems ? isExpanded ? <FolderOpen /> : <Folder /> : <File />)}
            </span>
            <span className={`min-w-0 flex-1 truncate ${s.label} ${isDisabled ? '' : 'text-primary'} ${isSelected ? 'font-medium' : ''}`}>{title}</span>
            {meta != null && <span className={`shrink-0 ${s.meta} ${isDisabled ? '' : 'text-secondary'}`}>{meta}</span>}
          </div>
        )}
      </TreeItemContent>
      {children}
    </AriaTreeItem>
  );
}

Tree.Item = Item;
