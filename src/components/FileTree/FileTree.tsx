import { createContext, useContext, type ReactNode } from 'react';
import { Disclosure, DisclosurePanel } from 'react-aria-components';
import { CaretRight, File, Folder } from 'lucevias';
import { Button } from '../Button/Button';

interface Ctx {
  selectedPath?: string;
  onSelect?: (path: string) => void;
}
const FileTreeContext = createContext<Ctx>({});

export interface FileTreeProps extends Ctx {
  /** `FileTreeFolder`s and `FileTreeFile`s. */
  children?: ReactNode;
  className?: string;
  'aria-label'?: string;
}

/** The files an agent changed, as folders you can open. */
export function FileTree({ selectedPath, onSelect, className = '', children, ...props }: FileTreeProps) {
  return (
    <FileTreeContext.Provider value={{ selectedPath, onSelect }}>
      <div {...props} className={`flex w-full min-w-0 flex-col [--hit-y:0px] ${className}`}>
        {children}
      </div>
    </FileTreeContext.Provider>
  );
}

const row = 'w-full justify-start px-8! font-normal';

export interface FileTreeFolderProps {
  /** Figma "Label". */
  name: string;
  /** Figma "Type = expanded | collapsed". */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

/** A folder: a Disclosure whose trigger is a ghost sm Button; children are indented 16 px. */
export function FileTreeFolder({ name, open, defaultOpen, onOpenChange, children }: FileTreeFolderProps) {
  return (
    <Disclosure
      isExpanded={open}
      defaultExpanded={defaultOpen}
      onExpandedChange={onOpenChange}
      className="group flex flex-col"
    >
      {({ isExpanded }) => (
        <>
          <Button slot="trigger" variant="ghost" size="sm" className={row}>
            <CaretRight
              aria-hidden
              className={`transition-transform duration-(--duration-fast) ease-standard motion-reduce:transition-none ${isExpanded ? 'rotate-90' : ''}`}
            />
            <Folder aria-hidden />
            <span className="min-w-0 truncate">{name}</span>
          </Button>
          <DisclosurePanel>
            <div className="ml-16 flex flex-col">{children}</div>
          </DisclosurePanel>
        </>
      )}
    </Disclosure>
  );
}

export interface FileTreeFileProps {
  /** Figma "Label". */
  name: string;
  /** Identifies the file for `selectedPath` and `onSelect`. */
  path: string;
  /** Figma "Icon". */
  icon?: ReactNode;
  /** Shown next to the file Button, not inside it. */
  actions?: ReactNode;
}

/** A file: a ghost sm Button. The selected file gets `aria-current="true"`. */
export function FileTreeFile({ name, path, icon, actions }: FileTreeFileProps) {
  const { selectedPath, onSelect } = useContext(FileTreeContext);
  const selected = selectedPath === path;
  return (
    <div className="flex items-center gap-4">
      <Button
        variant="ghost"
        size="sm"
        aria-current={selected ? 'true' : undefined}
        onPress={() => onSelect?.(path)}
        className={`${row} min-w-0 shrink! ${selected ? 'bg-fill-selected forced-highlight' : ''}`}
      >
        <span aria-hidden className="flex">
          {icon ?? <File />}
        </span>
        <span className="min-w-0 truncate">{name}</span>
      </Button>
      {actions}
    </div>
  );
}
