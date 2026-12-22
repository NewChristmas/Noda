import { Children, Fragment, isValidElement, type ReactNode } from 'react';

/** Children as a flat list, with fragments unwrapped (`<>{icon}Label</>` is one element otherwise). */
export const flatten = (node: ReactNode): ReactNode[] =>
  Children.toArray(node).flatMap((c) =>
    isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment ? flatten(c.props.children) : [c],
  );

/**
 * Children of a one-line flex container (a button, a chip) with each run of plain text in a span that ends in an
 * ellipsis when there is no room. Icons and other elements stay as they are.
 */
export function ellipsis(children: ReactNode): ReactNode {
  const out: ReactNode[] = [];
  let text: ReactNode[] = [];
  const flush = () => {
    if (text.length)
      out.push(
        <span key={`text${out.length}`} className="min-w-0 truncate">
          {text.join('')}
        </span>,
      );
    text = [];
  };
  for (const child of flatten(children)) {
    if (typeof child === 'string' || typeof child === 'number') {
      text.push(child);
    } else {
      flush();
      out.push(child);
    }
  }
  flush();
  return out;
}
