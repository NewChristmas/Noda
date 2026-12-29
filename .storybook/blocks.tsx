import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Canvas, Source, Story } from '@storybook/addon-docs/blocks';
import {
  ArrowLeft as ArrowRight,
  ArrowRight as ArrowLeft,
  CheckCircle,
  Info,
  Lightbulb,
  Warning,
  WarningOctagon,
  XCircle,
} from 'lucevias';
import { pageHref, pageName, usePageNav } from './container';
import { Kbd } from '../src/components/Kbd/Kbd';
import { Tab, TabList, TabPanel, Tabs } from '../src/components/Tabs/Tabs';
import { TooltipProvider } from '../src/components/Tooltip/Tooltip';
import { apcaLc } from './apca';

// Documentation kit (Figma "Templates / Documentation kit"). Blocks for component pages, styled with Noda tokens only,
// so they follow the Theme switch. Table and canvas chrome live in docs.css. Page skeleton: see the Button page.

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// `code` in a plain string becomes inline code, so section descriptions can mention props.
const inline = (text: ReactNode) =>
  typeof text === 'string'
    ? text.split(/`([^`]+)`/).map((part, i) =>
        i % 2 ? (
          <code key={i} className="font-code text-[13px]">
            {part}
          </code>
        ) : (
          part
        ),
      )
    : text;

// ---- Atoms --------------------------------------------------------------------------------------------------

const tones = {
  neutral: 'bg-secondary text-secondary',
  brand: 'bg-status-info-subtle text-status-info',
  success: 'bg-status-success-subtle text-status-success',
  warning: 'bg-status-warning-subtle text-status-warning',
  danger: 'bg-status-danger-subtle text-status-danger',
} as const;

const statuses = { stable: 'success', beta: 'brand', draft: 'neutral', deprecated: 'warning' } as const;

/** Figma "Tag": a small colored label. */
export function Tag({ tone = 'neutral', children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`sb-unstyled inline-block rounded-12 px-8 py-4 text-c2 ${tones[tone]}`}>{children}</span>;
}

/** Component status from the Figma page header. */
export function Status({ status }: { status: keyof typeof statuses }) {
  return (
    <Tag tone={statuses[status]}>
      <span className="capitalize">{status}</span>
    </Tag>
  );
}

/** Figma "Token": a token or code name in a pill. */
export function Token({ children }: { children: ReactNode }) {
  return (
    <code className="sb-unstyled inline-block rounded-8 border border-secondary bg-secondary px-8 py-2 font-code text-[13px] leading-20 text-primary">
      {children}
    </code>
  );
}

// ---- Page structure -------------------------------------------------------------------------------------------

/**
 * Figma "Page header": title, one-line description, status + "Updated" date and a preview of a story.
 * Replaces `<Title />`, `<Subtitle />` and the first `<Canvas />`. `of` is a story export, `preview` any node.
 */
export function Hero({
  title,
  description,
  status,
  updated,
  of,
  preview,
  previewHeight,
}: {
  title: string;
  description: ReactNode;
  status?: keyof typeof statuses;
  /** Free text, for example "November 2026". */
  updated?: string;
  of?: ComponentProps<typeof Story>['of'];
  preview?: ReactNode;
  /** Height in px of the story frame; overrides the story's `iframeHeight`. Size it to fit the component whole. */
  previewHeight?: number;
}) {
  const { prev, next } = usePageNav();
  const arrow = (e: typeof prev, dir: 'prev' | 'next') =>
    e ? (
      <a
        data-doc-link
        href={pageHref(e)}
        target="_top"
        aria-label={`${dir === 'prev' ? 'Previous' : 'Next'}: ${pageName(e)}`}
        title={pageName(e)}
        className="flex size-36 items-center justify-center rounded-12 border border-secondary text-icon-secondary transition-colors duration-(--duration-fast) hover:bg-secondary hover:text-icon-primary focus-visible:focus-ring"
      >
        {dir === 'prev' ? (
          <ArrowLeft aria-hidden className="size-16" />
        ) : (
          <ArrowRight aria-hidden className="size-16" />
        )}
      </a>
    ) : null;
  const box = (
    <div
      className="doc-hero-preview flex min-h-280 w-full items-center justify-center p-24"
      style={previewHeight ? ({ '--hero-h': `${previewHeight}px` } as CSSProperties) : undefined}
    >
      {of ? <Story of={of} /> : preview}
    </div>
  );
  return (
    <header className="sb-unstyled mb-48 flex flex-col gap-32">
      <div className="flex flex-col gap-12">
        <div className="flex items-start justify-between gap-16">
          <h1 className="sb-unstyled m-0 font-heading text-[40px] leading-48 font-normal text-primary">{title}</h1>
          {(prev || next) && (
            <div className="flex shrink-0 gap-8 pt-6">
              {arrow(prev, 'prev')}
              {arrow(next, 'next')}
            </div>
          )}
        </div>
        <p className="sb-unstyled m-0 max-w-720 text-p1 text-secondary">{description}</p>
        {(status || updated) && (
          <div className="flex items-center gap-12">
            {status && <Status status={status} />}
            {updated && <span className="text-p2 text-tertiary">Updated {updated}</span>}
          </div>
        )}
      </div>
      {of ? <Example of={of}>{box}</Example> : preview ? <div className="rounded-24 bg-secondary">{box}</div> : null}
    </header>
  );
}

/** A live example with Preview / Code tabs. The code is the story source, with Storybook's copy button. */
function Example({ of, children }: { of: ComponentProps<typeof Source>['of']; children: ReactNode }) {
  const [view, setView] = useState<'preview' | 'code'>('preview');
  return (
    <div className="doc-example sb-unstyled overflow-hidden rounded-24 border border-secondary bg-secondary">
      <div role="tablist" aria-label="Example" className="flex gap-4 border-b border-secondary bg-primary p-8">
        {(['preview', 'code'] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`h-32 rounded-10 px-12 text-p2 capitalize outline-none transition-colors duration-(--duration-fast) focus-visible:focus-ring ${view === v ? 'bg-secondary font-medium text-primary' : 'text-secondary hover:text-primary'}`}
          >
            {v}
          </button>
        ))}
      </div>
      <div role="tabpanel" hidden={view !== 'preview'}>
        {children}
      </div>
      {view === 'code' && (
        <div role="tabpanel" className="doc-example-code">
          <Source of={of} />
        </div>
      )}
    </div>
  );
}

export interface DocTabProps {
  id: string;
  title: string;
  children?: ReactNode;
}

/** One tab of `DocTabs`: `id` is the URL hash (`#specs`), `title` the label. */
export function DocTab(_: DocTabProps) {
  return null;
}

/**
 * Page tabs (Specs / Guidelines / Accessibility). Every panel stays mounted (hidden), so Canvas blocks in other tabs
 * keep working and the page text stays searchable. The selected tab is kept in the URL hash of the docs frame.
 */
export function DocTabs({ children }: { children: ReactNode }) {
  const tabs = Children.toArray(children).filter(isValidElement) as ReactElement<DocTabProps>[];
  const ids = tabs.map((t) => t.props.id);
  // The manager URL carries the hash (`?path=/docs/button--docs#guidelines`); the docs frame only sees its own.
  const top = (() => {
    try {
      return window.top!.location;
    } catch {
      return location;
    }
  })();
  const hash = (top.hash || location.hash).slice(1);
  const [key, setKey] = useState(() => (ids.includes(hash) ? hash : ids[0]));
  return (
    <Tabs
      className="doc-tabs"
      selectedKey={key}
      onSelectionChange={(k) => {
        setKey(String(k));
        history.replaceState(null, '', `#${k}`);
        if (top !== location) top.hash = String(k);
      }}
    >
      <TabList aria-label="Documentation sections">
        {tabs.map((t) => (
          <Tab key={t.props.id} id={t.props.id} title={t.props.title} />
        ))}
      </TabList>
      {tabs.map((t) => (
        <TabPanel key={t.props.id} id={t.props.id} shouldForceMount className="flex flex-col gap-64">
          {t.props.children}
        </TabPanel>
      ))}
    </Tabs>
  );
}

/** Figma "Section heading" plus its content. `level={3}` makes a sub-section (Header/H4). */
export function Section({
  title,
  description,
  level = 2,
  children,
}: {
  title: string;
  description?: ReactNode;
  level?: 2 | 3;
  children?: ReactNode;
}) {
  const H = `h${level}` as 'h2' | 'h3';
  return (
    <section className="doc-section flex flex-col gap-24">
      <div className="sb-unstyled flex flex-col gap-8">
        <H
          id={slug(title)}
          className={`sb-unstyled m-0 font-heading text-primary ${level === 2 ? 'text-h2' : 'text-h4'}`}
        >
          {title}
        </H>
        {description && (
          <p className={`sb-unstyled m-0 max-w-720 text-secondary ${level === 2 ? 'text-p1' : 'text-p2'}`}>
            {inline(description)}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}

const callouts = {
  note: { icon: Info, bg: 'bg-status-info-subtle', fg: 'text-status-info', iconFg: 'text-icon-status-info' },
  tip: {
    icon: Lightbulb,
    bg: 'bg-status-success-subtle',
    fg: 'text-status-success',
    iconFg: 'text-icon-status-success',
  },
  warning: {
    icon: Warning,
    bg: 'bg-status-warning-subtle',
    fg: 'text-status-warning',
    iconFg: 'text-icon-status-warning',
  },
  danger: {
    icon: WarningOctagon,
    bg: 'bg-status-danger-subtle',
    fg: 'text-status-danger',
    iconFg: 'text-icon-status-danger',
  },
} as const;

const labels = { note: 'Note', tip: 'Tip', warning: 'Warning', danger: 'Danger' };

/** Figma "Callout": note (info), tip, warning (Figma "Caution") or danger (Figma "Critical"). `title` defaults to the tone name. */
export function Callout({
  tone = 'note',
  title,
  children,
}: {
  tone?: keyof typeof callouts;
  title?: string;
  children: ReactNode;
}) {
  const c = callouts[tone];
  const Icon = c.icon;
  return (
    <aside className={`doc-callout sb-unstyled flex max-w-720 gap-12 rounded-16 px-20 py-16 ${c.bg}`}>
      <Icon aria-hidden className={`mt-2 size-20 shrink-0 ${c.iconFg}`} />
      <div className="flex flex-col gap-4 text-p1 text-primary">
        <strong className={`text-p1 font-medium ${c.fg}`}>{title ?? labels[tone]}</strong>
        <div>{children}</div>
      </div>
    </aside>
  );
}

// ---- Content blocks -------------------------------------------------------------------------------------------

/**
 * Figma "Canvas": a rounded frame with a live example and a caption. `of` renders a story with Storybook's Canvas
 * (with "Show code"); without `of` the children are shown as they are. `surface`: subtle (default), plain, inverse.
 */
export function Frame({
  of,
  caption,
  surface = 'subtle',
  children,
}: {
  of?: ComponentProps<typeof Canvas>['of'];
  caption?: ReactNode;
  surface?: 'subtle' | 'plain' | 'inverse';
  children?: ReactNode;
}) {
  return (
    <TooltipProvider>
      <figure className="doc-frame sb-unstyled m-0 flex flex-col gap-12" data-surface={surface}>
        {of ? (
          <Example of={of}>
            <Canvas of={of} sourceState="none" withToolbar={false} />
          </Example>
        ) : (
          <div className="doc-frame-content flex min-h-120 flex-wrap items-center justify-center gap-24 rounded-24 p-40">
            {children}
          </div>
        )}
        {caption && <figcaption className="text-p2 text-secondary">{caption}</figcaption>}
      </figure>
    </TooltipProvider>
  );
}

const verdicts = {
  do: { label: 'Do', icon: CheckCircle, bar: 'border-status-success', fg: 'text-status-inverse-success' },
  dont: { label: 'Don’t', icon: XCircle, bar: 'border-status-danger', fg: 'text-status-inverse-danger' },
  caution: { label: 'Caution', icon: Warning, bar: 'border-status-warning', fg: 'text-status-inverse-warning' },
} as const;

/** Figma "Guidance": one example with a verdict bar (do, dont, caution) and a sentence. */
export function Guidance({
  kind,
  example,
  children,
}: {
  kind: keyof typeof verdicts;
  example: ReactNode;
  children: ReactNode;
}) {
  const v = verdicts[kind];
  const Icon = v.icon;
  return (
    <figure className="sb-unstyled m-0 flex flex-col gap-12">
      <div className="flex min-h-160 flex-wrap items-center justify-center gap-12 rounded-24 bg-secondary px-24 py-40">
        {example}
      </div>
      <div className={`border-t-3 ${v.bar} rounded-2`} />
      <figcaption className="flex flex-col gap-12">
        <span className={`flex items-center gap-8 text-c1 ${v.fg}`}>
          <Icon aria-hidden className="size-20" />
          {v.label}
        </span>
        <span className="text-p1 text-primary">{children}</span>
      </figcaption>
    </figure>
  );
}

/** A "Do / Don’t" pair with live examples. Props are the same as before the kit. */
export function DoDont({
  doExample,
  doText,
  dontExample,
  dontText,
}: {
  doExample: ReactNode;
  doText: ReactNode;
  dontExample: ReactNode;
  dontText: ReactNode;
}) {
  return (
    // MDX examples render outside the story decorators, so they need the tooltip provider here.
    <TooltipProvider>
      <div className="sb-unstyled grid grid-cols-1 gap-32 sm:grid-cols-2">
        <Guidance kind="do" example={doExample}>
          {doText}
        </Guidance>
        <Guidance kind="dont" example={dontExample}>
          {dontText}
        </Guidance>
      </div>
    </TooltipProvider>
  );
}

/** Figma "Anatomy" legend: numbered parts, `[name, description]` each. The numbers match markers on an image. */
export function AnatomyLegend({ items }: { items: [string, string][] }) {
  return (
    <ol className="sb-unstyled m-0 grid list-none grid-cols-1 gap-x-32 gap-y-16 p-0 sm:grid-cols-2">
      {items.map(([name, text], i) => (
        <li key={name} className="flex gap-12">
          <span
            className="flex size-24 shrink-0 items-center justify-center rounded-12 text-c2"
            style={{ background: markerFill, color: onMarker }}
          >
            {i + 1}
          </span>
          <span className="flex flex-col gap-2">
            <span className="text-p1 font-medium text-primary">{name}</span>
            <span className="text-p2 text-secondary">{text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

// ---- Spec overlays (Figma "Specs & accessibility") --------------------------------------------------------------------

type Rect = { x: number; y: number; w: number; h: number };
type Side = 'top' | 'right' | 'bottom' | 'left';

/** Measures live DOM inside the returned `ref` and re-measures on resize and when fonts load, so overlays follow the rendered story. */
function useMeasured<T>(compute: (root: HTMLElement, rel: (el: Element) => Rect) => T) {
  const ref = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState<T>();
  const latest = useRef(compute);
  latest.current = compute;
  useLayoutEffect(() => {
    const root = ref.current!;
    const run = () => {
      const o = root.getBoundingClientRect();
      const rel = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
      };
      setValue(latest.current(root, rel));
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(root);
    for (const el of root.querySelectorAll('*')) ro.observe(el);
    void document.fonts?.ready.then(run);
    return () => ro.disconnect();
  }, []);
  return [ref, value] as const;
}

const px = (v: number) => `${Math.round(v * 10) / 10}`;
// Annotation magenta is the same in both themes (Figma "Specs & accessibility"). Pills carry white text; bare values use the
// 400 step, readable on both the light and the dark page (700 vanished on dark).
const magenta = 'var(--noda-magenta-500)';
const magentaText = 'var(--noda-magenta-400)';
const onMagenta = 'var(--noda-neutral-50)';
// Part markers are blue in both themes: neutral ones get lost on a neutral part (a white dot on a white button).
const markerFill = 'var(--noda-blue-500)';
const onMarker = 'var(--noda-neutral-50)';

/** A rounded label centered on (x, y) inside an overlay `<svg>`. */
function Pill({
  x,
  y,
  text,
  fill,
  color,
  stroke,
}: {
  x: number;
  y: number;
  text: string;
  fill: string;
  color: string;
  stroke?: string;
}) {
  const w = text.length * 7 + 16;
  return (
    <g>
      <rect x={x - w / 2} y={y - 10} width={w} height={20} rx={4} style={{ fill, stroke: stroke ?? 'none' }} />
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        className="font-code"
        style={{ fill: color, fontSize: 12, stroke: 'none' }}
      >
        {text}
      </text>
    </g>
  );
}

const overlay = 'pointer-events-none absolute inset-0 size-full overflow-visible';

export interface AnatomyPart {
  /** CSS selector of the part inside the preview (`button`, `svg`, `[data-part=title]`...). The first match is used. */
  part: string;
  name: string;
  text: string;
  /** Where the marker sits around the part. Default `top`. */
  side?: Side;
}

export type RedlineKind =
  'width' | 'height' | 'padding-top' | 'padding-right' | 'padding-bottom' | 'padding-left' | 'gap';

export interface Redline {
  /** CSS selector of the measured element inside the preview. */
  part: string;
  /** `width` and `height` draw a measure line; `padding-*` and `gap` fill the space (read from computed style, so values stay correct in code). */
  kind: RedlineKind;
  /** Token name shown next to the value, for example `spacing/16`. */
  token?: string;
}

// Where the token label of a spacing area sits: outside the area, on the side it measures (gap: above).
function pillAt(kind: RedlineKind, { x, y, w, h }: Rect, text: string) {
  const half = (text.length * 7 + 16) / 2;
  if (kind === 'padding-left') return { x: x - half - 6, y: y + h / 2 };
  if (kind === 'padding-right') return { x: x + w + half + 6, y: y + h / 2 };
  if (kind === 'padding-bottom') return { x: x + w / 2, y: y + h + 14 };
  return { x: x + w / 2, y: y - 14 };
}

type Shape = { value: number; line?: readonly [number, number, number, number]; dir?: 'x' | 'y'; area?: Rect };

function redlineShape(root: HTMLElement, rel: (el: Element) => Rect, { part, kind }: Redline): Shape | null {
  const el = root.querySelector<HTMLElement>(part);
  if (!el) return null;
  const r = rel(el);
  const cs = getComputedStyle(el);
  const n = (v: string) => parseFloat(v) || 0;
  if (kind === 'width') return { line: [r.x, r.y + r.h + 20, r.x + r.w, r.y + r.h + 20], value: r.w, dir: 'x' };
  if (kind === 'height') return { line: [r.x + r.w + 20, r.y, r.x + r.w + 20, r.y + r.h], value: r.h, dir: 'y' };
  if (kind === 'gap') {
    const c = el.children[0];
    const gap = n(cs.columnGap);
    if (!c || !gap) return null;
    const a = rel(c);
    return {
      area: { x: a.x + a.w, y: r.y + n(cs.paddingTop), w: gap, h: r.h - n(cs.paddingTop) - n(cs.paddingBottom) },
      value: gap,
    };
  }
  const side = kind.slice(8) as Side;
  const v = n(cs[`padding${side[0].toUpperCase()}${side.slice(1)}` as 'paddingTop']);
  const area = {
    top: { x: r.x, y: r.y, w: r.w, h: v },
    bottom: { x: r.x, y: r.y + r.h - v, w: r.w, h: v },
    left: { x: r.x, y: r.y, w: v, h: r.h },
    right: { x: r.x + r.w - v, y: r.y, w: v, h: r.h },
  }[side];
  return { area, value: v };
}

/**
 * Figma "Anatomy": a live preview with numbered markers on its parts, optional measurement redlines and the legend.
 * Markers and redlines are placed by CSS selector on the rendered children, so they stay correct when the component changes.
 * `children` is the preview (any JSX); the marker numbers follow the order of `parts`.
 *
 *   <Anatomy parts={[{ part: 'button', name: 'Container', text: '...' }, { part: 'svg', name: 'Icon', text: '...', side: 'bottom' }]}
 *            redlines={[{ part: 'button', kind: 'padding-left', token: 'spacing/16' }]}><Button>...</Button></Anatomy>
 */
export function Anatomy({
  children,
  parts,
  redlines = [],
}: {
  children: ReactNode;
  parts: AnatomyPart[];
  redlines?: Redline[];
}) {
  const [ref, shapes] = useMeasured((root, rel) => ({
    markers: parts.map((p) => {
      const el = root.querySelector(p.part);
      return el ? { r: rel(el), side: p.side ?? 'top' } : null;
    }),
    redlines: redlines.map((l) => redlineShape(root, rel, l)),
  }));
  return (
    <TooltipProvider>
      <figure className="doc-anatomy sb-unstyled m-0 flex flex-col gap-32">
        <div ref={ref} className="relative flex items-center justify-center rounded-24 bg-secondary p-96">
          {children}
          {shapes && (
            <svg aria-hidden className={overlay}>
              {shapes.redlines.map((s, i) => {
                if (!s) return null;
                const token = redlines[i].token;
                const text = token ? `${px(s.value)} ${token}` : px(s.value);
                if (s.area) {
                  const { x, y, w, h } = s.area;
                  return (
                    <g key={i}>
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        style={{ fill: `color-mix(in srgb, ${magenta} 24%, transparent)` }}
                      />
                      {token ? (
                        <Pill
                          {...pillAt(redlines[i].kind, s.area, text)}
                          text={text}
                          fill={magenta}
                          color={onMagenta}
                        />
                      ) : (
                        <text
                          x={x + w / 2}
                          y={y + h / 2}
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="font-code"
                          style={{ fill: magentaText, fontSize: 11 }}
                        >
                          {px(s.value)}
                        </text>
                      )}
                    </g>
                  );
                }
                const [x1, y1, x2, y2] = s.line!;
                const ticks =
                  s.dir === 'x'
                    ? [
                        [x1, y1 - 6, x1, y1 + 6],
                        [x2, y2 - 6, x2, y2 + 6],
                      ]
                    : [
                        [x1 - 6, y1, x1 + 6, y1],
                        [x2 - 6, y2, x2 + 6, y2],
                      ];
                return (
                  <g key={i} style={{ stroke: magenta }}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} />
                    {ticks.map(([a, b, c, d], k) => (
                      <line key={k} x1={a} y1={b} x2={c} y2={d} />
                    ))}
                    <Pill
                      x={s.dir === 'x' ? (x1 + x2) / 2 : x1 + 14 + (text.length * 7 + 16) / 2}
                      y={s.dir === 'x' ? y1 + 18 : (y1 + y2) / 2}
                      text={text}
                      fill={magenta}
                      color={onMagenta}
                      stroke="none"
                    />
                  </g>
                );
              })}
              {shapes.markers.map((m, i) => {
                if (!m) return null;
                const { r, side } = m;
                const [dx, dy] = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] }[side];
                const ax = side === 'left' ? r.x : side === 'right' ? r.x + r.w : r.x + r.w / 2;
                const ay = side === 'top' ? r.y : side === 'bottom' ? r.y + r.h : r.y + r.h / 2;
                const [ex, ey, mx, my] = [ax + dx * 40, ay + dy * 40, ax + dx * 52, ay + dy * 52];
                return (
                  <g key={i}>
                    <line x1={ax} y1={ay} x2={ex} y2={ey} style={{ stroke: markerFill }} />
                    <circle
                      cx={ax}
                      cy={ay}
                      r={4}
                      style={{
                        fill: markerFill,
                        stroke: 'var(--background-color-secondary)',
                        strokeWidth: 2,
                      }}
                    />
                    <circle cx={mx} cy={my} r={12} style={{ fill: markerFill }} />
                    <text
                      x={mx}
                      y={my}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="text-c2"
                      style={{ fill: onMarker }}
                    >
                      {i + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
        <AnatomyLegend items={parts.map((p) => [p.name, p.text])} />
      </figure>
    </TooltipProvider>
  );
}

/**
 * Figma "Touch target": draws the minimum hit area (`size` 44 for touch, 24 for the WCAG 2.2 AA minimum) over every interactive part of the preview.
 * Green when the rendered part is at least that big, red with "Below" when it is smaller. `selector` picks the parts (default: buttons, links and form controls).
 */
export function TouchTarget({
  children,
  size = 44,
  selector = 'button, a[href], [role=button], input, select, textarea',
}: {
  children: ReactNode;
  size?: 24 | 44;
  selector?: string;
}) {
  const [ref, zones] = useMeasured((root, rel) =>
    Array.from(root.querySelectorAll(selector)).map((el) => {
      const r = rel(el);
      const [w, h] = [Math.max(size, r.w), Math.max(size, r.h)];
      return { x: r.x + r.w / 2 - w / 2, y: r.y + r.h / 2 - h / 2, w, h, pass: r.w >= size && r.h >= size };
    }),
  );
  const label = `${size} × ${size}`;
  return (
    <TooltipProvider>
      <div
        ref={ref}
        className="doc-touch-target sb-unstyled relative flex flex-wrap items-center justify-center gap-32 rounded-24 bg-secondary px-48 pb-80 pt-48"
      >
        {children}
        <svg aria-hidden className={overlay}>
          {zones?.map((z, i) => {
            const c = z.pass ? 'success' : 'danger';
            return (
              <g key={i}>
                <rect
                  x={z.x}
                  y={z.y}
                  width={z.w}
                  height={z.h}
                  rx={size === 44 ? 8 : 4}
                  strokeDasharray="4 3"
                  style={{
                    fill: `var(--background-color-status-${c}-subtle)`,
                    stroke: `var(--border-color-status-${c})`,
                    fillOpacity: 0.3,
                  }}
                />
                <Pill
                  x={z.x + z.w / 2}
                  y={z.y + z.h + 18}
                  text={z.pass ? label : `Below ${label}`}
                  fill={`var(--background-color-status-${c}-subtle)`}
                  color={`var(--text-color-status-${c})`}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </TooltipProvider>
  );
}

// ---- Tables ----------------------------------------------------------------------------------------------------

type Kind = 'text' | 'muted' | 'token' | 'keys';
type Cell = ReactNode | ReactNode[];

function cell(kind: Kind, value: Cell) {
  if (kind === 'token')
    return (
      <span className="flex flex-wrap gap-4">
        {(Array.isArray(value) ? value : [value]).map((v, i) =>
          typeof v === 'string' && v !== '—' ? <Token key={i}>{v}</Token> : v,
        )}
      </span>
    );
  // "Enter / Space" becomes two keys.
  if (kind === 'keys' && typeof value === 'string')
    return (
      <span className="flex flex-wrap gap-4">
        {value.split(' / ').map((k) => (
          // A chord ("Shift + F10") renders as separate keys joined by "+".
          <span key={k} className="inline-flex items-center gap-2">
            {k.split(' + ').map((part, i) => (
              <Fragment key={part}>
                {i > 0 && <span aria-hidden>+</span>}
                <Kbd>{part}</Kbd>
              </Fragment>
            ))}
          </span>
        ))}
      </span>
    );
  return inline(value as ReactNode);
}

/** Figma "Table": grey frame, light body, hairline rows. `kinds` sets how each column renders. */
export function DocTable({ head, kinds, rows }: { head: string[]; kinds?: Kind[]; rows: Cell[][] }) {
  return (
    <table className="doc-table sb-unstyled w-full">
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j}>{cell(kinds?.[j] ?? 'text', c)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Element | Token | Usage. A token may be a string or an array of strings. */
export function TokenTable({ rows, head = ['Element', 'Token', 'Usage'] }: { rows: Cell[][]; head?: string[] }) {
  return <DocTable head={head} kinds={['text', 'token', 'muted']} rows={rows} />;
}

/** Attribute | Token | Value. */
export function MeasureTable({ rows, head = ['Attribute', 'Token', 'Value'] }: { rows: Cell[][]; head?: string[] }) {
  return <DocTable head={head} kinds={['text', 'token', 'muted']} rows={rows} />;
}

/** Key | Action. Write several keys as "Enter / Space". */
export function KeyTable({ rows, head = ['Key', 'Action'] }: { rows: [string, ReactNode][]; head?: string[] }) {
  return <DocTable head={head} kinds={['keys', 'muted']} rows={rows} />;
}

// ---- Specs & accessibility ----------------------------------------------------------------------------------------

// `text/status/info` -> `--text-color-status-info`
const cssVar = (t: string) => {
  if (t.startsWith('color/neutral/')) return `var(--noda-neutral-${t.slice(14)})`; // primitive, not a Tailwind color
  const [group, ...rest] = t.split('/');
  const prefix =
    {
      text: 'text-color',
      bg: 'background-color',
      border: 'border-color',
      icon: 'color-icon',
      accent: 'color-accent',
      chart: 'color-chart',
    }[group] ?? group;
  return `var(--${prefix}-${rest.join('-')})`;
};

// Paints the layers bottom to top, so translucent tokens (state layers, overlays) are measured as they look on the page.
function bytes(...layers: string[]) {
  const ctx = document.createElement('canvas').getContext('2d')!;
  for (const color of layers) {
    ctx.fillStyle = color; // the canvas normalizes any CSS color (hex, rgb, oklch) to sRGB bytes
    ctx.fillRect(0, 0, 1, 1);
  }
  return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
}

function luminance(...layers: string[]) {
  const [r, g, b] = bytes(...layers).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ContrastPair({ fg, bg, min, apca }: { fg: string; bg: string; min: number; apca: number }) {
  const [ratio, setRatio] = useState<number>();
  const [lc, setLc] = useState<number>();
  useEffect(() => {
    // Measured from the live token values, and again when the Theme switch changes them.
    const measure = () => {
      const probe = document.createElement('div');
      probe.style.cssText = `color:${cssVar(fg)};background:${cssVar(bg)};border-color:var(--background-color-primary)`;
      document.body.append(probe);
      const s = getComputedStyle(probe);
      const page = s.borderTopColor;
      const [a, b] = [luminance(page, s.backgroundColor, s.color), luminance(page, s.backgroundColor)];
      const lc = apcaLc(bytes(page, s.backgroundColor, s.color), bytes(page, s.backgroundColor));
      probe.remove();
      setRatio((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
      setLc(lc);
    };
    measure();
    const mo = new MutationObserver(measure);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, [fg, bg]);
  const pass = ratio != null && ratio >= min;
  const apcaPass = lc != null && Math.abs(lc) >= apca;
  return (
    <div className="flex gap-16 rounded-16 border border-secondary bg-primary p-16">
      <div
        className="flex size-112 shrink-0 items-center justify-center rounded-12 border border-secondary font-heading text-h1"
        style={{ color: cssVar(fg), background: cssVar(bg) }}
      >
        Aa
      </div>
      <dl className="m-0 flex min-w-0 flex-1 flex-col gap-8 text-p2">
        <div className="flex gap-12">
          <dt className="w-96 text-secondary">Foreground</dt>
          <dd className="m-0">
            <Token>{fg}</Token>
          </dd>
        </div>
        <div className="flex gap-12">
          <dt className="w-96 text-secondary">Background</dt>
          <dd className="m-0">
            <Token>{bg}</Token>
          </dd>
        </div>
        <div className="flex items-center gap-12">
          <dt className="w-96 text-secondary">WCAG 2.2</dt>
          <dd className="m-0 flex flex-1 items-center justify-between gap-8">
            <span className="whitespace-nowrap text-p1 font-medium text-primary">
              {ratio ? `${ratio.toFixed(1)} : 1` : '…'}
              <span className="ml-8 text-c2 font-normal text-secondary">min {min} : 1</span>
            </span>
            <Tag tone={pass ? 'success' : 'danger'}>{pass ? 'Pass' : 'Fail'}</Tag>
          </dd>
        </div>
        <div className="flex items-center gap-12">
          <dt className="w-96 text-secondary">APCA</dt>
          <dd className="m-0 flex flex-1 items-center justify-between gap-8">
            <span className="whitespace-nowrap text-p1 font-medium text-primary">
              {lc != null ? `Lc ${Math.round(lc)}` : '…'}
              <span className="ml-8 text-c2 font-normal text-secondary">target Lc {apca}</span>
            </span>
            <Tag tone={apcaPass ? 'success' : 'danger'}>{apcaPass ? 'Pass' : 'Fail'}</Tag>
          </dd>
        </div>
      </dl>
    </div>
  );
}

/**
 * Figma "Contrast pair" cards. `fg` and `bg` are token names ("text/primary", "bg/primary"); the WCAG ratio and the APCA Lc are measured, not typed.
 * `min` is the WCAG minimum: 4.5 for text, 3 for graphics. `apca` is the |Lc| target; the default follows `min`: 75 for body text, 45 for graphics.
 * Use `apca: 60` for large text.
 */
export function ContrastPairs({ pairs }: { pairs: { fg: string; bg: string; min?: number; apca?: number }[] }) {
  return (
    <div className="sb-unstyled grid grid-cols-1 gap-32 lg:grid-cols-2">
      {pairs.map((p) => (
        <ContrastPair
          key={p.fg + p.bg}
          fg={p.fg}
          bg={p.bg}
          min={p.min ?? 4.5}
          apca={p.apca ?? ((p.min ?? 4.5) < 4.5 ? 45 : 75)}
        />
      ))}
    </div>
  );
}
