import { createContext, useContext, useEffect, useId, useMemo, useState, type FocusEvent, type ReactNode } from 'react';

/** What is pointed at now: one citation, or a source with all the citations of it. */
interface Pointed {
  by: string;
  from: 'citation' | 'source';
  address: string;
}

interface Citations {
  pointed?: Pointed;
  point: (next: Pointed) => void;
  /** Lets go, unless something else is pointed at already. */
  release: (by: string) => void;
}

const CitationsContext = createContext<Citations | null>(null);

export interface InlineCitationGroupProps {
  /** The answer with its `InlineCitation`s and the `ChatSource`s it relies on. */
  children: ReactNode;
}

/**
 * Connects the citations of an answer with its sources: pointing at a citation highlights the `ChatSource` with the same address, and
 * pointing at a source highlights the sentences that rely on it. `ChatMessage` has it built in; use it for an answer outside a chat.
 */
export function InlineCitationGroup({ children }: InlineCitationGroupProps) {
  const outer = useContext(CitationsContext);
  const [pointed, setPointed] = useState<Pointed>();
  const value = useMemo<Citations>(
    () => ({
      pointed,
      point: setPointed,
      release: (by) => setPointed((now) => (now?.by === by ? undefined : now)),
    }),
    [pointed],
  );
  // A group around several messages wins: it was put there to connect them.
  return outer ? children : <CitationsContext.Provider value={value}>{children}</CitationsContext.Provider>;
}

/** A model can give an address without `https://`, or one that is not an address at all: that one has no URL. */
export const parseUrl = (url: string) => {
  try {
    return new URL(/^[a-z]+:/i.test(url) ? url : `https://${url}`);
  } catch {
    return undefined;
  }
};

/** One page can be written with and without `https://` or the last slash. */
const sameAddress = (a: string, b: string) => {
  const plain = (url: string) => (parseUrl(url)?.href ?? url).replace(/\/$/, '');
  return plain(a) === plain(b);
};

/** Points at a citation or a source while `isPointed`. Returns whether the other side points at it. */
export function useCitationLink(from: Pointed['from'], address: string | undefined, isPointed: boolean) {
  const citations = useContext(CitationsContext);
  const by = useId();
  const { point, release } = citations ?? {};
  // biome-ignore lint/correctness/useExhaustiveDependencies: `point` and `release` only call a state setter, and change with every move.
  useEffect(() => {
    if (!isPointed || !address) return;
    point?.({ by, from, address });
    return () => release?.(by);
  }, [isPointed, address, by, from]);
  const pointed = citations?.pointed;
  return !!pointed && !!address && pointed.from !== from && sameAddress(pointed.address, address);
}

/** The props of a source and whether it is highlighted. A click leaves the focus on a link, so only keyboard focus counts. */
export function useCitedSource(address: string | undefined) {
  const [isHovered, setHovered] = useState(false);
  const [isFocused, setFocused] = useState(false);
  const isCited = useCitationLink('source', address, isHovered || isFocused);
  return {
    isCited,
    sourceProps: {
      onHoverChange: setHovered,
      onFocus: (e: FocusEvent) => setFocused(e.target.matches(':focus-visible')),
      onBlur: () => setFocused(false),
    },
  };
}

/** Whether a citation of one of these addresses is pointed at: for a closed list of sources. */
export function useHasCited(addresses: Array<string | undefined>) {
  const pointed = useContext(CitationsContext)?.pointed;
  return pointed?.from === 'citation' && addresses.some((a) => a && sameAddress(a, pointed.address));
}
