import type { ReactNode } from 'react';
import { Link as AriaLink, composeRenderProps, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type LinkSize = 'sm' | 'md' | 'lg';

export interface LinkProps extends Omit<AriaLinkProps, 'children'> {
  /** Figma "Size". Omit it to inherit the font size of the surrounding text. */
  size?: LinkSize;
  /**
   * `true` keeps the underline at rest: inline links in body text must not rely on colour alone.
   * `'animated'` draws the hover underline from left to right (navigation and footers).
   */
  underline?: boolean | 'animated';
  /** `roll`: on hover the letters roll up one by one and the same word rolls in from below. Text labels only; static under reduced motion. */
  hoverEffect?: 'none' | 'roll';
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

/** Every word twice, stacked: on hover each letter of the top copy slides up and its twin slides in, 12 ms apart. Lines break between the words. */
function Roll({ text }: { text: string }) {
  const letters = (word: string, from: number, shift: string) =>
    [...word].map((c, i) => (
      <span
        key={i}
        className={`inline-block whitespace-pre transition-[translate] duration-(--duration-slow) ease-(--ease-standard) motion-reduce:transition-none ${shift}`}
        style={{ transitionDelay: `${(from + i) * 12}ms` }}
      >
        {c}
      </span>
    ));
  const up = 'group-data-hovered/link:-translate-y-full motion-reduce:group-data-hovered/link:translate-y-0';
  let at = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(/(\s+)/).map((word, i) => {
          const from = at;
          at += [...word].length;
          if (!word.trim()) return word;
          return (
            <span key={i} className="relative inline-flex overflow-hidden align-bottom">
              <span className="inline-flex">{letters(word, from, up)}</span>
              <span className="absolute inset-x-0 top-full inline-flex">{letters(word, from, up)}</span>
            </span>
          );
        })}
      </span>
    </>
  );
}

export function Link({ size, underline, hoverEffect = 'none', className, children, ...props }: LinkProps) {
  const roll = hoverEffect === 'roll' && typeof children === 'string';
  return (
    <AriaLink
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'group/link cursor-pointer break-words rounded-(--shape-link-container) text-link-default outline-none',
          underline === 'animated' ? '' : 'transition-[color,box-shadow] duration-(--duration-fast)',
          'ease-standard motion-reduce:transition-none',
          'visited:text-link-visited data-hovered:text-link-hover data-pressed:text-link-pressed data-focus-visible:focus-ring data-disabled:cursor-default data-disabled:text-link-default data-disabled:opacity-50',
          underline === 'animated' ? animatedUnderline : underline ? 'underline' : roll ? '' : 'data-hovered:underline',
          size ? sizes[size] : '[&_svg]:size-16',
          cn,
        ),
      )}
    >
      {roll ? <Roll text={children as string} /> : children}
    </AriaLink>
  );
}

/** Figma "Start icon" / "End icon": a decorative icon with a 4 px gap to the label. */
Link.Icon = function LinkIcon({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden className="mx-4 inline-block align-text-bottom first:ml-0 last:mr-0">
      {children}
    </span>
  );
};
