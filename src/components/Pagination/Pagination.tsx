import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { LayoutGroup, MotionConfig, motion } from 'motion/react';
import { Button, composeRenderProps, type ButtonProps } from 'react-aria-components';
import { CaretLeft, CaretRight, DotsThree } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { cx } from '../../utils/cx';
import { useTight } from '../../utils/useTight';

export type PaginationVariant = 'pages' | 'compact';
export type PaginationSize = 'sm' | 'md';
export type PaginationItemType = 'page' | 'ellipsis' | 'previous' | 'next';

export interface PaginationProps {
  /** Figma "Type": page numbers, or "2 of 50" between the arrows. Page numbers that do not fit the width also turn into "2 of 50". */
  variant?: PaginationVariant;
  /** Figma "Size": item size, sm 32, md 40. */
  size?: PaginationSize;
  /** Current page, 1-based (controlled). */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Total number of pages. */
  pageCount?: number;
  /** Figma "Slot": custom `Pagination.Item`s. Omit it to render the items from `page` and `pageCount`. */
  children?: ReactNode;
  /** Name of the navigation landmark. */
  'aria-label'?: string;
  className?: string;
}

const sizes: Record<PaginationSize, string> = {
  sm: 'h-32 min-w-32 text-p3 [&_svg]:size-16',
  md: 'h-40 min-w-40 text-p2 [&_svg]:size-20',
};

// First, last, current and neighbours; `null` is an ellipsis. Always 7 slots so the row does not jump.
function range(page: number, count: number): (number | null)[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, null, count];
  if (page >= count - 3) return [1, null, ...Array.from({ length: 5 }, (_, i) => count - 4 + i)];
  return [1, null, page - 1, page, page + 1, null, count];
}

/** Moves between pages of a long list. */
export function Pagination({
  variant = 'pages',
  size = 'md',
  page,
  defaultPage = 1,
  onPageChange,
  pageCount = 1,
  children,
  'aria-label': labelProp,
  className = '',
}: PaginationProps) {
  const t = useMessages();
  const label = labelProp ?? t('pagination.label');
  const [inner, setInner] = useState(defaultPage);
  const group = useId();
  const current = page ?? inner;
  const [row, room] = useTight<HTMLUListElement>(`${pageCount} ${size}`);
  const compact = variant === 'compact' || room !== undefined;
  const go = (p: number) => {
    setInner(p);
    onPageChange?.(p);
  };
  return (
    <nav aria-label={label} className={className}>
      {/* The current-page fill slides to the new page. */}
      <MotionConfig reducedMotion="user">
        <LayoutGroup id={group}>
          <PaginationContext.Provider value={size}>
            <ul ref={row} className={`flex items-center gap-4 [--hit-x:0px] ${children ? 'flex-wrap' : ''}`}>
              {children ?? (
                <>
                  <li>
                    <PaginationItem type="previous" isDisabled={current <= 1} onPress={() => go(current - 1)} />
                  </li>
                  {compact ? (
                    <li className="px-8 text-p2 whitespace-nowrap text-secondary" aria-live="polite">
                      {t('common.itemOf', { index: current, total: pageCount })}
                    </li>
                  ) : (
                    range(current, pageCount).map((p, i) => (
                      <li key={p ?? `gap${i}`}>
                        {p === null ? (
                          <PaginationItem type="ellipsis" />
                        ) : (
                          <PaginationItem page={p} isSelected={p === current} onPress={() => go(p)} />
                        )}
                      </li>
                    ))
                  )}
                  <li>
                    <PaginationItem type="next" isDisabled={current >= pageCount} onPress={() => go(current + 1)} />
                  </li>
                </>
              )}
            </ul>
          </PaginationContext.Provider>
        </LayoutGroup>
      </MotionConfig>
    </nav>
  );
}

const PaginationContext = createContext<PaginationSize>('md');

export interface PaginationItemProps extends Omit<ButtonProps, 'children' | 'type'> {
  /** Figma "Item · Type". */
  type?: PaginationItemType;
  /** Figma "Item · Page": the page number. */
  page?: number;
  /** Figma "Item · Selected": the current page. */
  isSelected?: boolean;
}

function PaginationItem({ type = 'page', page, isSelected, className, ...props }: PaginationItemProps) {
  const t = useMessages();
  const size = useContext(PaginationContext);
  const base = `flex shrink-0 items-center justify-center rounded-(--shape-pagination-item-container) ${sizes[size]}`;
  if (type === 'ellipsis')
    return (
      <span aria-hidden className={`${base} text-icon-secondary`}>
        <DotsThree />
      </span>
    );
  const aria =
    type === 'previous'
      ? { 'aria-label': t('pagination.previous') }
      : type === 'next'
        ? { 'aria-label': t('pagination.next') }
        : {
            'aria-label': t('pagination.page', { page: page ?? '' }),
            'aria-current': isSelected ? ('page' as const) : undefined,
          };
  return (
    <Button
      {...aria}
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          base,
          'hit-area isolate cursor-default px-8 outline-none transition-[background-color,color,box-shadow,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none press-scale data-focus-visible:focus-ring',
          isSelected
            ? 'text-on-color'
            : 'text-primary data-hovered:bg-state-hover data-pressed:bg-state-pressed data-disabled:bg-transparent data-disabled:text-disabled',
          cn,
        ),
      )}
    >
      {isSelected && (
        <motion.span
          layoutId="pagination-current"
          transition={{ type: 'spring', bounce: 0.1, duration: 0.35 }}
          aria-hidden
          className="absolute inset-0 -z-1 rounded-[inherit] bg-accent"
        />
      )}
      {type === 'previous' ? <CaretLeft aria-hidden /> : type === 'next' ? <CaretRight aria-hidden /> : page}
    </Button>
  );
}

Pagination.Item = PaginationItem;
