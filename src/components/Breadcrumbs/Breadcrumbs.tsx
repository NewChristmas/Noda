import { createContext, useContext, type ReactNode } from 'react';
import {
  Breadcrumb,
  Breadcrumbs as AriaBreadcrumbs,
  Button,
  composeRenderProps,
  type BreadcrumbsProps as AriaBreadcrumbsProps,
} from 'react-aria-components';
import { CaretRight, DotsThree } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { Link, type LinkProps } from '../Link/Link';
import { Menu, MenuPopover, MenuTrigger, type MenuProps } from '../Menu/Menu';

export type BreadcrumbsSize = 'sm' | 'md';
export type BreadcrumbsSeparator = 'chevron' | 'slash';

const Context = createContext<{ size: BreadcrumbsSize; separator: BreadcrumbsSeparator }>({
  size: 'md',
  separator: 'chevron',
});

export interface BreadcrumbsProps<T> extends Omit<AriaBreadcrumbsProps<T>, 'className'> {
  /** Figma "Size": md uses Paragraph/P2, sm Paragraph/P3. */
  size?: BreadcrumbsSize;
  /** Figma "Separator · Type". */
  separator?: BreadcrumbsSeparator;
  /** Name of the navigation landmark. */
  'aria-label'?: string;
  className?: string;
}

const text = { sm: 'text-p3 [&_svg]:size-14', md: 'text-p2 [&_svg]:size-16' };

/** The trail to the current page. Put `Breadcrumbs.Item`s inside; the last one is the current page. */
export function Breadcrumbs<T extends object>({
  size = 'md',
  separator = 'chevron',
  'aria-label': labelProp,
  className = '',
  ...props
}: BreadcrumbsProps<T>) {
  const t = useMessages();
  const label = labelProp ?? t('breadcrumbs.label');
  return (
    <Context.Provider value={{ size, separator }}>
      <nav aria-label={label} className={className}>
        <AriaBreadcrumbs {...props} className={`flex flex-wrap items-center gap-4 [--hit-reach-y:2px] ${text[size]}`} />
      </nav>
    </Context.Provider>
  );
}

// Decorative divider after every item but the last (hidden with CSS, so items need not know their position).
function Divider() {
  const { separator } = useContext(Context);
  return (
    <span aria-hidden className="ml-4 flex text-icon-tertiary group-last/crumb:hidden">
      {separator === 'slash' ? <span className="text-tertiary">/</span> : <CaretRight />}
    </span>
  );
}

const item =
  'hit-area inline-flex items-center gap-4 rounded-(--shape-breadcrumb-item-container) py-2 outline-none data-focus-visible:focus-ring';

export interface BreadcrumbsItemProps extends Omit<LinkProps, 'size' | 'children'> {
  /** The label. */
  children: ReactNode;
  /** Figma "Label · Icon": an icon before the label. */
  startContent?: ReactNode;
}

function BreadcrumbsItem({ children, startContent, className, ...props }: BreadcrumbsItemProps) {
  return (
    <Breadcrumb className="group/crumb flex items-center">
      <Link
        {...props}
        className={composeRenderProps(
          className,
          (cn) =>
            `${item} text-secondary! visited:text-secondary! data-hovered:text-primary! data-current:text-primary! data-current:font-medium data-current:no-underline ${cn}`,
        )}
      >
        {startContent && (
          <span aria-hidden className="flex">
            {startContent}
          </span>
        )}
        {children}
      </Link>
      <Divider />
    </Breadcrumb>
  );
}

export interface BreadcrumbsEllipsisProps<T> extends Omit<MenuProps<T>, 'size'> {
  /** Accessible name of the button. */
  label?: string;
}

/** Figma "Type: ellipsis": the collapsed middle levels. Children are `MenuItem`s with an `href`. */
function BreadcrumbsEllipsis<T extends object>({ label: labelProp, ...props }: BreadcrumbsEllipsisProps<T>) {
  const t = useMessages();
  const label = labelProp ?? t('breadcrumbs.more');
  return (
    <Breadcrumb className="group/crumb flex items-center">
      <MenuTrigger>
        <Button aria-label={label} className={`${item} cursor-default text-icon-secondary data-hovered:text-primary`}>
          <DotsThree />
        </Button>
        <MenuPopover placement="bottom start">
          <Menu aria-label={label} size="sm" {...props} />
        </MenuPopover>
      </MenuTrigger>
      <Divider />
    </Breadcrumb>
  );
}

Breadcrumbs.Item = BreadcrumbsItem;
Breadcrumbs.Ellipsis = BreadcrumbsEllipsis;
