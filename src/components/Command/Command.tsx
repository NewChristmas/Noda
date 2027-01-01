import { useContext, type ReactNode } from 'react';
import {
  Autocomplete,
  Dialog,
  Header,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  OverlayTriggerStateContext,
  Text,
  useFilter,
  type ListBoxItemProps,
  type ListBoxProps,
  type ModalOverlayProps,
} from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { EmptyState } from '../EmptyState/EmptyState';
import { Kbd } from '../Kbd/Kbd';
import { ModalContainer, ModalOverlay, ModalTrigger } from '../Modal/Modal';
import { SearchField } from '../SearchField/SearchField';

export { ModalTrigger as CommandTrigger };

export type CommandSize = 'sm' | 'md' | 'lg';
export type CommandBackdrop = 'transparent' | 'opaque' | 'blur';

const sizes: Record<CommandSize, string> = { sm: 'max-w-440', md: 'max-w-560', lg: 'max-w-720' };
const backdrops: Record<CommandBackdrop, string> = {
  transparent: '',
  opaque: 'bg-scrim',
  blur: 'bg-scrim backdrop-blur-sm',
};

export interface CommandProps extends Omit<ModalOverlayProps, 'children' | 'className'> {
  /** Figma "Size": sm 440, md 560, lg 720. */
  size?: CommandSize;
  /** Figma "Backdrop". */
  backdrop?: CommandBackdrop;
  /** Figma "Footer" off. */
  hideFooter?: boolean;
  /** Figma "Query": initial text of the search field (uncontrolled). */
  defaultInputValue?: string;
  /** Accessible name of the dialog. */
  'aria-label'?: string;
  /** `Command.Input` and `Command.List`. */
  children?: ReactNode;
}

/** Figma Command: a palette in a modal. Open with `CommandTrigger` or `isOpen` (bind ⌘K / Ctrl K yourself). */
export function Command({
  size = 'md',
  backdrop = 'opaque',
  hideFooter,
  defaultInputValue,
  'aria-label': ariaLabelProp,
  children,
  ...props
}: CommandProps) {
  const t = useMessages();
  const ariaLabel = ariaLabelProp ?? t('command.label');
  const { contains } = useFilter({ sensitivity: 'base' });
  return (
    <ModalOverlay
      isDismissable
      {...props}
      layout={`[--modal-enter:var(--duration-medium)] items-start justify-center pt-[12vh] p-16 ${backdrops[backdrop]}`}
    >
      <ModalContainer size="none" shape="rounded-(--shape-command-container)" className={sizes[size]}>
        <Dialog aria-label={ariaLabel} className="flex min-h-0 flex-col outline-none">
          <Autocomplete filter={contains} defaultInputValue={defaultInputValue}>
            {children}
            {!hideFooter && (
              <div
                aria-hidden
                className="flex flex-wrap items-center gap-x-16 gap-y-8 border-t border-secondary bg-secondary px-16 py-12 text-p3 text-secondary"
              >
                <span className="flex items-center gap-4 whitespace-nowrap">
                  <Kbd variant="light">↑</Kbd>
                  <Kbd variant="light">↓</Kbd> {t('command.keyNavigate')}
                </span>
                <span className="flex items-center gap-4 whitespace-nowrap">
                  <Kbd variant="light">↵</Kbd> {t('command.keySelect')}
                </span>
                <span className="ml-auto flex items-center gap-4 whitespace-nowrap">
                  <Kbd variant="light">esc</Kbd> {t('command.keyClose')}
                </span>
              </div>
            )}
          </Autocomplete>
        </Dialog>
      </ModalContainer>
    </ModalOverlay>
  );
}

/** Figma "Query": the search field with a Kbd "esc" hint; filters the list as you type. */
Command.Input = function CommandInput({
  placeholder: placeholderProp,
  'aria-label': labelProp,
}: {
  placeholder?: string;
  'aria-label'?: string;
}) {
  const t = useMessages();
  const placeholder = placeholderProp ?? t('command.placeholder');
  const label = labelProp ?? t('command.search');
  return (
    <div className="p-16 pb-8">
      <SearchField size="lg" placeholder={placeholder} aria-label={label} autoFocus shortcut={<Kbd>esc</Kbd>} />
    </div>
  );
};

/** Figma "Slot": `Command.Group`s and `Command.Item`s. Shows the empty state when nothing matches. */
Command.List = function CommandList<T extends object>({
  emptyTitle: emptyTitleProp,
  emptyDescription: emptyDescriptionProp,
  ...props
}: Omit<ListBoxProps<T>, 'className'> & { emptyTitle?: ReactNode; emptyDescription?: ReactNode }) {
  const t = useMessages();
  const emptyTitle = emptyTitleProp === undefined ? t('command.empty') : emptyTitleProp;
  const emptyDescription = emptyDescriptionProp === undefined ? t('command.emptyHint') : emptyDescriptionProp;
  return (
    <ListBox
      aria-label={t('command.commands')}
      renderEmptyState={() => (
        <EmptyState variant="no-results" size="sm" title={emptyTitle} description={emptyDescription} />
      )}
      {...props}
      className="max-h-360 overflow-y-auto p-8 scrollbar-inset-8 outline-none"
    />
  );
};

/** A labelled group of items. */
Command.Group = function CommandGroup({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <ListBoxSection className="mb-4 last:mb-0">
      <Header className="px-12 py-8 text-c2 font-medium break-words text-secondary">{title}</Header>
      {children}
    </ListBoxSection>
  );
};

export interface CommandItemProps extends Omit<ListBoxItemProps, 'className' | 'children'> {
  /** Leading icon. */
  icon?: ReactNode;
  /** Trailing shortcut hint, for example a `Kbd`. */
  shortcut?: ReactNode;
  /** Item label; also the text that is searched. */
  children: string;
}

/** One action. Runs `onAction`, then closes the palette. */
Command.Item = function CommandItem({ icon, shortcut, children, onAction, ...props }: CommandItemProps) {
  const state = useContext(OverlayTriggerStateContext);
  return (
    <ListBoxItem
      textValue={children}
      {...props}
      onAction={() => {
        onAction?.();
        state?.close();
      }}
      className="flex h-40 cursor-default items-center gap-12 rounded-(--shape-menu-item-container) px-12 text-p2 text-primary outline-none data-disabled:opacity-50 data-focused:bg-secondary data-focused:forced-highlight [&_svg]:size-20 [&_svg]:text-icon-secondary"
    >
      {icon}
      <Text slot="label" className="flex-1 truncate">
        {children}
      </Text>
      {shortcut && <span className="flex gap-4">{shortcut}</span>}
    </ListBoxItem>
  );
};
