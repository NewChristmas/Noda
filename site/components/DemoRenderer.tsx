'use client';
import { isValidElement, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { composeStories } from '@storybook/react';
import { loaders } from '../.generated/loaders';
import { TooltipProvider } from '../../src/components/Tooltip/Tooltip';

type Composed = ComponentType & { args?: Record<string, unknown>; parameters?: { layout?: string; docs?: { story?: { iframeHeight?: number } } } };

// ---- JSX for stories made of args only (`export const Playground = {}`): the Code tab shows how to write them. ----
const nameOf = (type: unknown): string =>
  typeof type === 'string' ? type : ((type as { displayName?: string; name?: string })?.displayName ?? (type as { name?: string })?.name ?? 'Component');
const prop = (k: string, v: unknown): string | null => {
  if (v === undefined || k === 'children') return null;
  if (v === true) return k;
  if (typeof v === 'string') return `${k}="${v}"`;
  if (typeof v === 'function') return `${k}={() => {}}`;
  if (isValidElement(v)) return `${k}={${jsx(v, '').trim()}}`;
  return `${k}={${JSON.stringify(v)}}`;
};
function jsx(node: ReactNode, pad: string): string {
  if (node == null || node === false || node === true) return '';
  if (typeof node === 'string' || typeof node === 'number') return `${pad}${node}\n`;
  if (Array.isArray(node)) return node.map((n) => jsx(n, pad)).join('');
  if (!isValidElement(node)) return '';
  const props = node.props as Record<string, unknown>;
  const name = nameOf(node.type) === 'Symbol(react.fragment)' || node.type === Symbol.for('react.fragment') ? '' : nameOf(node.type);
  return element(name, props, pad);
}
function element(name: string, props: Record<string, unknown>, pad: string): string {
  const attrs = Object.entries(props).map(([k, v]) => prop(k, v)).filter(Boolean) as string[];
  const open = attrs.length > 2 ? `<${name}\n${attrs.map((a) => `${pad}  ${a}`).join('\n')}\n${pad}>` : `<${[name, ...attrs].join(' ')}>`;
  const kids = jsx(props.children as ReactNode, `${pad}  `);
  if (!kids) return `${pad}${open.replace(/>$/, ' />')}\n`;
  return `${pad}${open}\n${kids}${pad}</${name}>\n`;
}

function post(msg: Record<string, unknown>) {
  if (window.parent !== window) window.parent.postMessage({ source: 'noda-demo', ...msg }, '*');
}

/** Renders one story full-bleed in a demo frame and reports its height and its code to the page around it. */
export function DemoRenderer({ id, folder, exportName }: { id: string; folder: string; exportName: string }) {
  const [Story, setStory] = useState<Composed | null>(null);
  const [error, setError] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    loaders[folder]()
      .then((mod) => {
        const stories = composeStories(mod as Parameters<typeof composeStories>[0]) as Record<string, Composed>;
        const S = stories[exportName];
        if (!S) throw new Error(`No story ${exportName}`);
        if (!live) return;
        setStory(() => S);
        const raw = mod[exportName] as { render?: unknown } | undefined;
        const meta = mod.default as { render?: unknown; component?: unknown } | undefined;
        if (!raw?.render && !meta?.render && meta?.component) post({ id, code: element(nameOf(meta.component), S.args ?? {}, '').trim() });
      })
      .catch((e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [folder, exportName, id]);

  // Height to the parent page; theme and shape from it.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const report = () => post({ id, height: Math.ceil(Math.max(el.getBoundingClientRect().height, document.documentElement.scrollHeight)) });
    const ro = new ResizeObserver(report);
    ro.observe(el);
    report();
    const onMsg = (e: MessageEvent) => {
      if (e.data?.source !== 'noda-site') return;
      if (e.data.theme) document.documentElement.dataset.theme = e.data.theme;
      if (e.data.shape) document.documentElement.dataset.shape = e.data.shape;
    };
    addEventListener('message', onMsg);
    post({ id, ready: true });
    return () => { ro.disconnect(); removeEventListener('message', onMsg); };
  }, [id, Story]);

  const layout = Story?.parameters?.layout ?? 'centered';
  const minH = Story?.parameters?.docs?.story?.iframeHeight;
  return (
    <TooltipProvider>
      <div
        ref={box}
        className={layout === 'fullscreen' ? '' : layout === 'padded' ? 'p-24' : 'flex min-h-240 items-center justify-center p-40'}
        style={minH ? { minHeight: minH } : undefined}
      >
        {error ? <p className="text-p2 text-status-danger">{error}</p> : Story ? <Story /> : null}
      </div>
    </TooltipProvider>
  );
}
