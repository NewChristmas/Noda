import { useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Button as AriaButton } from 'react-aria-components';
import { MagnifyingGlass } from 'lucevias';
import { Button } from '../Button/Button';
import { useMessages } from '../LocaleProvider/useMessages';
import { SearchField, type SearchFieldVariant } from '../SearchField/SearchField';
import { cx } from '../../utils/cx';
import { usePull } from '../../utils/usePull';
import './PullToSearch.css';

export interface PullToSearchProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'onSubmit' | 'defaultValue'> {
  /** Look of the field: `outline` on a tinted surface. */
  variant?: Exclude<SearchFieldVariant, 'glass'>;
  /** The search text (controlled). */
  value?: string;
  defaultValue?: string;
  /** Runs on every change of the text, and with an empty text when the search closes. */
  onChange?: (value: string) => void;
  /** Runs when Enter is pressed in the field. */
  onSubmit?: (value: string) => void;
  placeholder?: string;
  /** Accessible name of the search field; defaults to "Search". */
  searchLabel?: string;
  /** Whether the search is open (controlled): open it from a button of your own. */
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** Pull distance that opens the search, px. */
  threshold?: number;
  /** Also pull with a mouse drag and a trackpad swipe at the top, not only with touch. */
  desktop?: boolean;
  /** Accessible name of the scrolling area. */
  'aria-label'?: string;
  /** The list. It scrolls inside, so give the component a height. */
  children?: ReactNode;
}

const FIELD_ROOM = 56; // the 40 px field and 8 px on both sides
const EDITABLE = 'input, textarea, select, [contenteditable]';

/**
 * A scrolling list with a search hidden above it. Pull down at the top: a drop with a magnifier grows, and past the
 * threshold it spreads into a search field. From the keyboard: `/` inside the list, or the search button before it.
 */
export function PullToSearch({
  variant = 'filled',
  value: valueProp,
  defaultValue = '',
  onChange,
  onSubmit,
  placeholder,
  searchLabel,
  isOpen: isOpenProp,
  defaultOpen = false,
  onOpenChange,
  threshold = 56,
  desktop = true,
  'aria-label': label,
  className,
  children,
  ...props
}: PullToSearchProps) {
  const t = useMessages();
  const field = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const value = valueProp ?? innerValue;
  const isOpen = isOpenProp ?? innerOpen;

  const change = (next: string) => {
    if (valueProp === undefined) setInnerValue(next);
    onChange?.(next);
  };
  const setOpen = (next: boolean) => {
    if (isOpenProp === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };
  const open = () => {
    // The field takes focus only once it is open, and phones show the keyboard only within the gesture: no waiting.
    flushSync(() => setOpen(true));
    field.current?.querySelector('input')?.focus({ preventScroll: true });
  };
  const close = () => {
    if (field.current?.contains(document.activeElement)) scroller.current?.focus({ preventScroll: true });
    if (value) change('');
    setOpen(false);
  };

  const { pull, isDragging, handlers } = usePull({ threshold, desktop, isDisabled: isOpen, onPull: open });
  const progress = Math.min(pull / threshold, 1);
  const isReady = progress === 1;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    props.onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const isTyping = (e.target as Element).closest(EDITABLE);
    if (e.key === '/' && !isOpen && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      open();
    }
  };

  return (
    <div
      {...props}
      onKeyDown={onKeyDown}
      data-open={isOpen || undefined}
      className={cx('relative flex flex-col overflow-hidden', className)}
    >
      {!isOpen && (
        <AriaButton
          onPress={open}
          aria-keyshortcuts="/"
          aria-label={searchLabel ?? t('common.search')}
          className="pointer-events-none absolute start-1/2 top-8 z-floating flex size-40 -translate-x-1/2 items-center justify-center rounded-full bg-overlay text-icon-primary opacity-0 shadow-2 outline-none data-focus-visible:focus-ring data-focus-visible:opacity-100 [&_svg]:size-20"
        >
          <MagnifyingGlass aria-hidden />
        </AriaButton>
      )}
      <div
        ref={field}
        inert={!isOpen || undefined}
        data-state={isOpen ? 'open' : isReady ? 'ready' : 'pulling'}
        data-dragging={isDragging || undefined}
        style={{ height: isOpen ? FIELD_ROOM : pull, '--pull': progress } as CSSProperties}
        className="noda-pull-search relative z-sticky shrink-0"
      >
        <div className="noda-pull-search-shadow absolute inset-x-16 bottom-8">
          <div
            className="noda-pull-search-row flex items-center gap-4"
            // Escape clears the text first; in an empty field it closes the search.
            onKeyDownCapture={(e) => {
              if (e.key !== 'Escape' || value) return;
              e.preventDefault();
              e.stopPropagation();
              close();
            }}
          >
            <SearchField
              variant={variant}
              value={value}
              onChange={change}
              onSubmit={onSubmit}
              placeholder={placeholder}
              aria-label={searchLabel}
              className="min-w-0 flex-1"
            />
            <Button variant="ghost" onPress={close}>
              {t('common.cancel')}
            </Button>
          </div>
          {/* The magnifier of the drop, which travels to its place in the field. */}
          <MagnifyingGlass aria-hidden className="noda-pull-search-icon" />
        </div>
      </div>
      <div
        ref={scroller}
        {...handlers}
        tabIndex={0}
        role={label ? 'region' : undefined}
        aria-label={label}
        className={cx(
          'min-h-0 flex-1 overflow-y-auto overscroll-y-contain outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--border-color-focus)]',
          isDragging && 'select-none',
        )}
      >
        {children}
      </div>
    </div>
  );
}
