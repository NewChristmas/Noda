import type { ReactNode } from 'react';
import { Link as AriaLink, composeRenderProps, type LinkProps as AriaLinkProps } from 'react-aria-components';

export type LinkSize = 'sm' | 'md' | 'lg';

export interface LinkProps extends Omit<AriaLinkProps, 'children'> {
  /** Figma "Size". Omit it to inherit the font size of the surrounding text. */
  size?: LinkSize;
  /** Keeps the underline at rest: inline links in body text must not rely on colour alone. */
  underline?: boolean;
  /** Label, with optional `Link.Icon` before or after it (Figma "Start icon" and "End icon"). */
  children?: AriaLinkProps['children'];
}

const sizes: Record<LinkSize, string> = {
  sm: 'text-p3 [&_svg]:size-16',
  md: 'text-p2 [&_svg]:size-16',
  lg: 'text-p1 [&_svg]:size-20',
};

export function Link({ size, underline, className, children, ...props }: LinkProps) {
  return (
    <AriaLink
      {...props}
      className={composeRenderProps(className, (cn) =>
        [
          'cursor-pointer rounded-(--shape-link-container) text-link-default outline-none',
          'transition-[color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'visited:text-link-visited data-hovered:text-link-hover data-hovered:underline data-pressed:text-link-pressed data-focus-visible:focus-ring data-disabled:cursor-default data-disabled:text-link-default data-disabled:opacity-50',
          underline ? 'underline' : '',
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
