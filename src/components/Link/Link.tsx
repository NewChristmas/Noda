import type { ReactNode } from 'react';
import { Link as AriaLink, composeRenderProps, type LinkProps as AriaLinkProps } from 'react-aria-components';

export type LinkSize = 'sm' | 'md' | 'lg';

export interface LinkProps extends Omit<AriaLinkProps, 'children'> {
  /** Figma "Size". Omit it to inherit the font size of the surrounding text. */
  size?: LinkSize;
  /**
   * `true` keeps the underline at rest: inline links in body text must not rely on colour alone.
   * `'animated'` draws the hover underline from left to right (navigation and footers).
   */
  underline?: boolean | 'animated';
  /** Label, with optional `Link.Icon` before or after it (Figma "Start icon" and "End icon"). */
  children?: AriaLinkProps['children'];
}

const sizes: Record<LinkSize, string> = {
  sm: 'text-p3 [&_svg]:size-16',
  md: 'text-p2 [&_svg]:size-16',
  lg: 'text-p1 [&_svg]:size-20',
};

// A 1 px line of the current colour grows from the left edge on hover and shrinks back to the right edge on leave.
const animatedUnderline =
  'bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat bg-position-[100%_100%] bg-size-[0%_1px] [box-decoration-break:clone] ' +
  'transition-[color,box-shadow,background-size] duration-(--duration-medium) ' +
  'data-hovered:bg-position-[0%_100%] data-hovered:bg-size-[100%_1px] data-focus-visible:bg-size-[100%_1px] data-disabled:bg-size-[0%_1px]';

export function Link({ size, underline, className, children, ...props }: LinkProps) {
  return (
    <AriaLink
      {...props}
      className={composeRenderProps(className, (cn) =>
        [
          'cursor-pointer rounded-(--shape-link-container) text-link-default outline-none',
          underline === 'animated' ? '' : 'transition-[color,box-shadow] duration-(--duration-fast)',
          'ease-standard motion-reduce:transition-none',
          'visited:text-link-visited data-hovered:text-link-hover data-pressed:text-link-pressed data-focus-visible:focus-ring data-disabled:cursor-default data-disabled:text-link-default data-disabled:opacity-50',
          underline === 'animated' ? animatedUnderline : underline ? 'underline' : 'data-hovered:underline',
          size ? sizes[size] : '[&_svg]:size-16',
          cn,
        ].join(' '),
      )}
    >
      {children}
    </AriaLink>
  );
}

/** Figma "Start icon" / "End icon": a decorative icon with a 4 px gap to the label. */
Link.Icon = function LinkIcon({ children }: { children: ReactNode }) {
  return <span aria-hidden className="mx-4 inline-block align-text-bottom first:ml-0 last:mr-0">{children}</span>;
};
