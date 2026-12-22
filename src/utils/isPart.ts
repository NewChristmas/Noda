import { isValidElement, type ReactElement, type ReactNode } from 'react';

const LAZY = Symbol.for('react.lazy');

/**
 * Whether `child` is an element of `Part`, for components that place their parts (`InputGroup.Prefix`…) themselves.
 * Comparing `child.type` alone fails when the parent is written in a React Server Component: there the type arrives
 * in the browser as a lazy reference to `Part`. React has no public way to open one, so this reads it the way React does.
 */
export function isPart<P>(child: ReactNode, Part: (props: P) => ReactNode): child is ReactElement<P> {
  if (!isValidElement(child)) return false;
  const type = child.type as unknown as { $$typeof?: symbol; _init: (payload: unknown) => unknown; _payload: unknown };
  // `_init` returns the loaded component, or suspends like any lazy component while its code is still loading.
  return (type.$$typeof === LAZY ? type._init(type._payload) : type) === Part;
}
