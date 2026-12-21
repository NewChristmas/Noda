import { useEffect, useState, type PropsWithChildren } from 'react';
import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks';
// lucevias draws ArrowLeft pointing right and ArrowRight pointing left (see Transfer), so the names are swapped here.
import { ArrowLeft as ArrowRight, ArrowRight as ArrowLeft } from 'lucevias';
import { dark, light } from './theme';

type Entry = { id: string; title: string; type: string };
let pages: Promise<Entry[]> | undefined;
/** Docs pages in sidebar order (index.json is already sorted by `storySort`). */
const docsPages = () =>
  (pages ??= fetch('./index.json')
    .then((r) => r.json())
    .then((j) => (Object.values(j.entries) as Entry[]).filter((e) => e.type === 'docs')));
const currentId = () => {
  try {
    return new URLSearchParams(window.top!.location.search).get('path')?.replace('/docs/', '') ?? '';
  } catch {
    return '';
  }
};
export const pageName = (e: Entry) => e.title.split('/').pop()!;
export const pageHref = (e: Entry) => `?path=/docs/${e.id}`;

/** Previous and next docs page around the open one. */
export function usePageNav() {
  const [nav, setNav] = useState<{ prev?: Entry; next?: Entry }>({});
  useEffect(() => {
    let live = true;
    docsPages().then((list) => {
      const i = list.findIndex((e) => e.id === currentId());
      if (live && i >= 0) setNav({ prev: list[i - 1], next: list[i + 1] });
    });
    return () => {
      live = false;
    };
  }, []);
  return nav;
}

function PageFooter() {
  const { prev, next } = usePageNav();
  if (!prev && !next) return null;
  const card = (e: Entry, dir: 'prev' | 'next') => (
    <a
      data-doc-link
      href={pageHref(e)}
      target="_top"
      className={`flex flex-1 flex-col gap-4 rounded-16 border border-secondary px-20 py-16 no-underline transition-colors duration-(--duration-fast) hover:bg-secondary focus-visible:focus-ring ${dir === 'next' ? 'items-end text-end' : ''}`}
    >
      <span className="flex items-center gap-4 text-p3 text-tertiary">
        {dir === 'prev' ? (
          <>
            <ArrowLeft aria-hidden className="size-12" />
            Previous
          </>
        ) : (
          <>
            Next
            <ArrowRight aria-hidden className="size-12" />
          </>
        )}
      </span>
      <span className="text-p1 font-medium text-primary">{pageName(e)}</span>
    </a>
  );
  return (
    <nav aria-label="Pages" className="sb-unstyled mt-80 flex gap-16">
      {prev ? card(prev, 'prev') : <span className="flex-1" />}
      {next ? card(next, 'next') : <span className="flex-1" />}
    </nav>
  );
}

/** "On this page": the visible section headings, the current one highlighted. Hidden tab panels are left out. */
function Toc() {
  const [items, setItems] = useState<{ id: string; text: string; sub: boolean }[]>([]);
  const [active, setActive] = useState('');
  useEffect(() => {
    let frame = 0;
    const read = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const hs = [...document.querySelectorAll<HTMLElement>('.sbdocs-content :is(h2, h3)[id]')].filter(
          (h) => h.offsetParent && !h.closest('.docs-story, .sb-story, .doc-frame'),
        );
        setItems((old) => {
          const next = hs.map((h) => ({ id: h.id, text: h.textContent ?? '', sub: h.tagName === 'H3' }));
          return JSON.stringify(old) === JSON.stringify(next) ? old : next;
        });
        setActive(hs.filter((h) => h.getBoundingClientRect().top < 120).pop()?.id ?? hs[0]?.id ?? '');
      });
    };
    read();
    // Tabs hide panels with an attribute, so watch attributes too; rAF keeps it to one read per frame.
    const mo = new MutationObserver(read);
    mo.observe(document.body, { subtree: true, childList: true, attributeFilter: ['data-inert', 'hidden'] });
    addEventListener('scroll', read, { passive: true });
    return () => {
      mo.disconnect();
      removeEventListener('scroll', read);
      cancelAnimationFrame(frame);
    };
  }, []);
  if (items.length < 2) return null;
  return (
    <nav aria-label="On this page" className="doc-toc sb-unstyled">
      <p className="m-0 mb-12 text-p3 font-medium text-tertiary">On this page</p>
      <ul className="m-0 flex list-none flex-col gap-8 p-0">
        {items.map((h) => (
          <li key={h.id} className={h.sub ? 'ps-12' : ''}>
            <a
              data-doc-link
              href={`#${h.id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={`block text-p2 no-underline transition-colors duration-(--duration-fast) hover:text-primary ${h.id === active ? 'font-medium text-primary' : 'text-secondary'}`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type Channel = {
  on: (e: string, f: (a: { globals: { theme?: string } }) => void) => void;
  off: (e: string, f: (a: { globals: { theme?: string } }) => void) => void;
};

/** Docs pages follow the Theme switch, like the shell, the canvases and the code blocks. */
export function NodaDocsContainer({ context, children }: PropsWithChildren<DocsContainerProps>) {
  // The globals may be set before this mounts, so start from the store, not from an event.
  const [mode, setMode] = useState<string>(
    () =>
      (context as unknown as { store?: { userGlobals?: { get: () => { theme?: string } } } }).store?.userGlobals?.get()
        .theme ??
      document.documentElement.dataset.theme ??
      'light',
  );
  useEffect(() => {
    const channel = (context as unknown as { channel: Channel }).channel;
    const on = ({ globals }: { globals: { theme?: string } }) => globals.theme && setMode(globals.theme);
    channel.on('globalsUpdated', on);
    channel.on('setGlobals', on);
    return () => {
      channel.off('globalsUpdated', on);
      channel.off('setGlobals', on);
    };
  }, [context]);
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);
  return (
    <DocsContainer context={context} theme={mode === 'dark' ? dark : light}>
      {children}
      <PageFooter />
      <Toc />
    </DocsContainer>
  );
}
