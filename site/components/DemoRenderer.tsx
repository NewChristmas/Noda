'use client';
import { isValidElement, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { composeStories } from '@storybook/react';
import { loaders } from '../.generated/loaders';
import { TooltipProvider } from '../../src/components/Tooltip/Tooltip';

type Render = (args: Record<string, unknown>, ctx: unknown) => ReactNode;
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
  const [overrides, setOverrides] = useState<Record<string, unknown>>({});
  const box = useRef<HTMLDivElement>(null);
  const codeFor = useRef<((args: Record<string, unknown>) => string) | null>(null);
  const used = useRef<{ all: boolean; keys: Set<string> }>({ all: false, keys: new Set() });

  useEffect(() => {
    let live = true;
    loaders[folder]()
      .then((mod) => {
        // Which args the story's render reads: a custom render that ignores args must not get controls that do nothing.
        // Reading the whole object (spread, rest, entries) passes everything on, so then every prop counts.
        const rawStory = mod[exportName] as { render?: Render } | undefined;
        const rawMeta = mod.default as { render?: Render } | undefined;
        const own = rawStory?.render ? 'story' : rawMeta?.render ? 'meta' : null;
        if (!own) used.current.all = true;
        const watch = (render: Render): Render => (a, ctx) => {
          const seenArgs = used.current;
          const proxy = new Proxy(a, {
            get(t, k, r) { if (typeof k === 'string') seenArgs.keys.add(k); return Reflect.get(t, k, r); },
            ownKeys(t) { seenArgs.all = true; return Reflect.ownKeys(t); },
          });
          return render(proxy, ctx);
        };
        const csf = own === 'story'
          ? { ...mod, [exportName]: { ...rawStory, render: watch(rawStory!.render!) } }
          : own === 'meta' ? { ...mod, default: { ...rawMeta, render: watch(rawMeta!.render!) } } : mod;
        const stories = composeStories(csf as Parameters<typeof composeStories>[0]) as Record<string, Composed>;
        const S = stories[exportName];
        if (!S) throw new Error(`No story ${exportName}`);
        if (!live) return;
        setStory(() => S);
        const raw = mod[exportName] as { render?: unknown } | undefined;
        const meta = mod.default as { render?: unknown; component?: unknown; argTypes?: Record<string, { options?: unknown[]; control?: unknown }> } | undefined;
        if (!raw?.render && !meta?.render && meta?.component) {
          const name = nameOf(meta.component);
          codeFor.current = (args) => element(name, args, '').trim();
          post({ id, code: codeFor.current(S.args ?? {}) });
        }
        // What the props panel can offer: the story's args, the declared argTypes, and every boolean or text arg any
        // story of this component sets (isDisabled, isPending…), with the type of its value.
        const seen: Record<string, string> = {};
        for (const st of Object.values(stories)) for (const [k, v] of Object.entries(st.args ?? {})) if (typeof v === 'boolean' || typeof v === 'string') seen[k] ??= typeof v;
        const argTypes = Object.fromEntries(Object.entries(meta?.argTypes ?? {}).map(([k, v]) => [k, { options: Array.isArray(v.options) ? v.options.filter((o) => o != null).map(String) : null }]));
        const args = Object.fromEntries(Object.entries(S.args ?? {}).filter(([, v]) => ['string', 'boolean', 'number'].includes(typeof v)));
        post({ id, info: { args, argTypes, seen } });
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
      if (e.data.args) {
        setOverrides(e.data.args);
        if (codeFor.current) post({ id, code: codeFor.current({ ...(Story?.args ?? {}), ...e.data.args }) });
      }
    };
    addEventListener('message', onMsg);
    post({ id, ready: true });
    return () => { ro.disconnect(); removeEventListener('message', onMsg); };
  }, [id, Story]);

  // Once the story has rendered, tell the props panel which args it reads.
  useEffect(() => {
    if (!Story) return;
    const t = setTimeout(() => post({ id, used: { all: used.current.all, keys: [...used.current.keys] } }), 50);
    return () => clearTimeout(t);
  }, [Story, id]);

  // `default…`, autoFocus and placeholder only set the starting state, so a new value starts the story again.
  const remountKey = JSON.stringify(Object.entries(overrides).filter(([k]) => /^(default[A-Z]|autoFocus$|placeholder$)/.test(k)));
  const layout = Story?.parameters?.layout ?? 'centered';
  const minH = Story?.parameters?.docs?.story?.iframeHeight;
  return (
    <TooltipProvider>
      <div
        ref={box}
        className={layout === 'fullscreen' ? '' : layout === 'padded' ? 'p-24' : 'flex min-h-240 items-center justify-center p-40'}
        style={minH ? { minHeight: minH } : undefined}
      >
        {error ? <p className="text-p2 text-status-danger">{error}</p> : Story ? <Story key={remountKey} {...overrides} /> : null}
      </div>
    </TooltipProvider>
  );
}
