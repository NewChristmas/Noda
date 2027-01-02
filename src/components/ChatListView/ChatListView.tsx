import { createContext, useContext, useId, type Key, type ReactNode } from 'react';
import { Link as AriaLink, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { ChatCircle } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';

export type ChatListViewVariant = 'default' | 'compact';

interface Ctx {
  variant: ChatListViewVariant;
  selectedKey?: Key | null;
  onSelectionChange?: (key: Key) => void;
}
const ListCtx = createContext<Ctx>({ variant: 'default' });

export interface ChatListViewProps {
  /** Figma "Variant": `compact` is one line per thread (no preview). */
  variant?: ChatListViewVariant;
  /** Figma "State = active": the `id` of the open thread. Gets `aria-current="page"`. */
  selectedKey?: Key | null;
  onSelectionChange?: (key: Key) => void;
  /** `ChatListView.Section`s holding `ChatListView.Item`s. */
  children?: ReactNode;
  'aria-label'?: string;
  className?: string;
}

/** Figma Chat List View: thread rows grouped by date, for chat sidebars and pickers. A `nav` of links. */
export function ChatListView({
  variant = 'default',
  selectedKey,
  onSelectionChange,
  children,
  className = '',
  'aria-label': labelProp,
}: ChatListViewProps) {
  const t = useMessages();
  const label = labelProp ?? t('chatListView.label');
  return (
    <ListCtx.Provider value={{ variant, selectedKey, onSelectionChange }}>
      <nav aria-label={label} className={`flex flex-col gap-16 ${className}`}>
        {children}
      </nav>
    </ListCtx.Provider>
  );
}

export interface SectionProps {
  /** Date group title, for example "Today". Renders an `h3`; leave it out for a plain list. */
  title?: ReactNode;
  children?: ReactNode;
}

/** Figma "Section / Today": a titled group of rows. */
function Section({ title, children }: SectionProps) {
  const id = useId();
  const list = (
    <ul aria-labelledby={title ? id : undefined} className="m-0 flex list-none flex-col gap-2 p-0">
      {children}
    </ul>
  );
  return title ? (
    <section className="flex flex-col gap-4">
      <h3 id={id} className="m-0 px-12 break-words text-c2 font-medium text-secondary">
        {title}
      </h3>
      {list}
    </section>
  ) : (
    list
  );
}

export interface ItemProps extends Omit<AriaLinkProps, 'children' | 'className' | 'id'> {
  /** Value matched against the list's `selectedKey`. */
  id: Key;
  /** `ChatListView.Icon`, `.Title`, `.Preview`, `.Meta`. */
  children?: ReactNode;
  /** Row actions (an icon button that opens a menu). Shown on hover and focus; the time hides meanwhile. */
  actions?: ReactNode;
  className?: string;
}

/** One thread row: a link. Figma "State": hover from the pointer, active from `selectedKey`. */
function Item({ id, children, actions, className = '', onPress, ...props }: ItemProps) {
  const { variant, selectedKey, onSelectionChange } = useContext(ListCtx);
  const active = selectedKey != null && selectedKey === id;
  return (
    <li className="group/row relative">
      <AriaLink
        {...props}
        aria-current={active ? 'page' : undefined}
        data-active={active || undefined}
        data-variant={variant}
        onPress={(e) => {
          onSelectionChange?.(id);
          onPress?.(e);
        }}
        className={cx(
          'group grid cursor-default grid-cols-[auto_minmax(0,1fr)_fit-content(50%)] items-center gap-x-12 text-left no-underline outline-none',
          'data-[variant=default]:rounded-(--shape-chat-list-view-item-container-default) data-[variant=default]:px-12 data-[variant=default]:py-8',
          'data-[variant=compact]:gap-x-8 data-[variant=compact]:rounded-(--shape-chat-list-view-item-container-compact) data-[variant=compact]:px-8 data-[variant=compact]:py-8',
          'transition-colors duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-hovered:bg-state-hover data-pressed:bg-state-pressed data-active:bg-state-selected data-active:forced-highlight data-focus-visible:focus-ring',
          className,
        )}
      >
        {children}
      </AriaLink>
      {actions && (
        <span
          data-actions
          className="absolute inset-y-0 right-8 flex items-center [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within/row:opacity-100 [@media(hover:hover)]:group-hover/row:opacity-100"
        >
          {actions}
        </span>
      )}
    </li>
  );
}

/** Figma "Icon": the leading glyph (default: a chat bubble). Turns `icon/status/info` on the active row. */
function Icon({ children = <ChatCircle /> }: { children?: ReactNode }) {
  const span = useContext(ListCtx).variant === 'compact' ? '' : 'row-span-2';
  return (
    <span
      aria-hidden
      className={`col-start-1 ${span} row-start-1 flex text-icon-secondary group-data-active:text-icon-accent [&_svg]:size-16`}
    >
      {children}
    </span>
  );
}

/** Figma "Title": Paragraph P3 Medium, one line. */
function Title({ children }: { children: ReactNode }) {
  return <span className="col-start-2 row-start-1 truncate text-p3 font-medium text-primary">{children}</span>;
}

/** Figma "Preview": one line of the last message. Hidden in the compact variant. */
function Preview({ children }: { children: ReactNode }) {
  const { variant } = useContext(ListCtx);
  return variant === 'compact' ? null : (
    <span className="col-start-2 row-start-2 truncate text-p3 text-secondary">{children}</span>
  );
}

/** Figma "Meta": relative time, Caption C2. */
function Meta({ children }: { children: ReactNode }) {
  const span = useContext(ListCtx).variant === 'compact' ? '' : 'row-span-2';
  return (
    <span
      className={`col-start-3 ${span} row-start-1 truncate text-c2 text-secondary group-has-[[data-actions]]/row:group-hover/row:invisible group-has-[[data-actions]]/row:group-focus-within/row:invisible`}
    >
      {children}
    </span>
  );
}

ChatListView.Section = Section;
ChatListView.Item = Item;
ChatListView.Icon = Icon;
ChatListView.Title = Title;
ChatListView.Preview = Preview;
ChatListView.Meta = Meta;
