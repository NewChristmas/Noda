'use client';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowUpRight, Check, Copy, DeviceMobile, DeviceTablet, Monitor, Moon, Sun } from 'lucevias';
import { SegmentedControl, SegmentedControlItem } from '../../src/components/SegmentedControl/SegmentedControl';
import { Tooltip, TooltipProvider } from '../../src/components/Tooltip/Tooltip';

type Viewport = 'desktop' | 'tablet' | 'mobile';
const viewports: Record<Viewport, { width?: number; label: string; next: Viewport; Icon: typeof Monitor }> = {
  desktop: { label: 'Desktop', next: 'tablet', Icon: Monitor },
  tablet: { width: 768, label: 'Tablet', next: 'mobile', Icon: DeviceTablet },
  mobile: { width: 390, label: 'Mobile', next: 'desktop', Icon: DeviceMobile },
};
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

function usePageTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  useEffect(() => {
    const read = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);
  return theme;
}

function Control({ label, onPress, href, children }: { label: string; onPress?: () => void; href?: string; children: React.ReactNode }) {
  const cls = 'flex size-28 items-center justify-center rounded-full text-icon-secondary no-underline outline-none transition-colors duration-(--duration-fast) hover:bg-state-hover hover:text-icon-primary focus-visible:focus-ring [&_svg]:size-16';
  return (
    <Tooltip content={label}>
      {href ? <a aria-label={label} href={href} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a> : <button type="button" aria-label={label} onClick={onPress} className={cls}>{children}</button>}
    </Tooltip>
  );
}

/**
 * The component sandbox: Preview / Code, the frame width (desktop, tablet, mobile),
 * light or dark for this demo only, and the demo on its own page. The demo runs in a frame, so media queries,
 * portals and the theme behave as in an app.
 */
export type DemoInfo = { args: Record<string, unknown>; argTypes: Record<string, { options: string[] | null }>; seen: Record<string, string>; used?: { all: boolean; keys: string[] } };

export function Demo({ id, sourceHtml, sourceText, height: initialHeight = 280, args, onInfo }: { id: string; sourceHtml: string; sourceText?: string; height?: number; args?: Record<string, unknown>; onInfo?: (info: DemoInfo) => void }) {
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const pageTheme = usePageTheme();
  const [override, setOverride] = useState<'light' | 'dark' | null>(null);
  const theme = override ?? pageTheme;
  const other = theme === 'dark' ? 'light' : 'dark';
  const [height, setHeight] = useState(initialHeight);
  const settleUntil = useRef(Infinity);
  const [code, setCode] = useState<{ text: string; html: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  // The frame starts in the site theme (it reads the same saved choice) and gets any override by message.
  const src = `${base}/demos/${id}/`;

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.data?.source !== 'noda-demo') return;
      // The frame takes the example's height while it settles, then keeps it: opening a tree node or a menu
      // scrolls inside the frame instead of moving the page. A new width lets it settle again.
      if (e.data.height && performance.now() < settleUntil.current) setHeight(Math.max(160, e.data.height));
      if (e.data.ready) frame.current?.contentWindow?.postMessage({ source: 'noda-site', theme: themeRef.current, args: argsRef.current }, '*');
      if (e.data.used) settleUntil.current = performance.now() + 1200;
      if (e.data.info) infoRef.current?.((lastInfo.current = e.data.info));
      if (e.data.used && lastInfo.current) infoRef.current?.((lastInfo.current = { ...lastInfo.current, used: e.data.used }));
      if (e.data.code) showCode(e.data.code as string);
    };
    addEventListener('message', onMsg);
    return () => removeEventListener('message', onMsg);
  }, []);
  const showCode = (text: string) =>
    import('shiki').then(({ codeToHtml }) => codeToHtml(text, { lang: 'tsx', themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: 'light' })).then((html) => setCode({ text, html }));
  // Inside docs pages the source arrives as text: highlight it when the Code tab first opens.
  useEffect(() => {
    if (view === 'code' && !code && !sourceHtml && sourceText) showCode(sourceText);
  }, [view]);
  const themeRef = useRef(theme);
  const argsRef = useRef(args);
  const infoRef = useRef(onInfo);
  const lastInfo = useRef<DemoInfo | null>(null);
  infoRef.current = onInfo;
  useEffect(() => {
    if (settleUntil.current !== Infinity) settleUntil.current = performance.now() + 800;
    argsRef.current = args;
    if (args) frame.current?.contentWindow?.postMessage({ source: 'noda-site', args }, '*');
  }, [args]);
  useEffect(() => {
    themeRef.current = theme;
    frame.current?.contentWindow?.postMessage({ source: 'noda-site', theme }, '*');
  }, [theme]);

  // Width set by the grip beside the preview; null follows the viewport button.
  const grip = 16;
  const minWidth = 280;
  const stage = useRef<HTMLDivElement>(null);
  const [custom, setWidth] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const full = () => (stage.current?.clientWidth ?? 1200) - grip;
  const clamp = (w: number) => Math.min(full(), Math.max(minWidth, w));
  const startDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const box = el.parentElement!.getBoundingClientRect();
    const centered = box.left + box.width / 2;
    setDragging(true);
    // The preview stays centered, so the width is twice the distance from the center to the pointer.
    const move = (ev: PointerEvent) => setWidth(clamp((ev.clientX - centered) * 2));
    const up = () => { setDragging(false); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  };
  const onGripKey = (e: ReactKeyboardEvent) => {
    const now = custom ?? viewports[viewport].width ?? full();
    const step = e.shiftKey ? 64 : 16;
    if (e.key === 'ArrowLeft') setWidth(clamp(now - step));
    else if (e.key === 'ArrowRight') setWidth(clamp(now + step));
    else if (e.key === 'Home' || e.key === 'Escape') setWidth(null);
    else if (e.key === 'End') setWidth(minWidth);
    else return;
    e.preventDefault();
  };

  const vp = viewports[viewport];
  const width = custom ?? vp.width ?? null;
  useEffect(() => {
    if (!dragging && settleUntil.current !== Infinity) settleUntil.current = performance.now() + 800;
  }, [width, dragging]);
  const next = viewports[vp.next];
  const copy = async () => {
    const text = code?.text ?? sourceText ?? new DOMParser().parseFromString(sourceHtml, 'text/html').body.textContent ?? '';
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <TooltipProvider>
      <div className="rounded-20 bg-secondary p-8">
        <div className="flex items-center justify-end gap-4 pb-8 pe-2">
          <SegmentedControl size="sm" aria-label="Demo view" selectedKey={view} onSelectionChange={(k) => setView(k as 'preview' | 'code')} className="me-auto w-auto! bg-tertiary!">
            <SegmentedControlItem value="preview">Preview</SegmentedControlItem>
            <SegmentedControlItem value="code">Code</SegmentedControlItem>
          </SegmentedControl>
          {view === 'preview' ? (
            <>
              <span className="hidden md:contents"><Control label={`${vp.label} preview. Switch to ${next.label} preview`} onPress={() => { setViewport(vp.next); setWidth(null); }}><vp.Icon aria-hidden /></Control></span>
              <Control label={`Preview in ${other} mode`} onPress={() => setOverride(other === pageTheme ? null : other)}>{other === 'dark' ? <Moon aria-hidden /> : <Sun aria-hidden />}</Control>
            </>
          ) : (
            <Control label={copied ? 'Copied' : 'Copy code'} onPress={copy}>{copied ? <Check aria-hidden /> : <Copy aria-hidden />}</Control>
          )}
          <Control label="Open in new tab" href={`${base}/demos/${id}/?theme=${theme}`}><ArrowUpRight aria-hidden /></Control>
        </div>
        <div hidden={view !== 'preview'} role="region" aria-label="Preview">
          <div ref={stage} className="relative">
            <div
              className={`mx-auto flex max-w-full ${dragging ? '' : 'transition-[width] duration-(--duration-slow) ease-standard motion-reduce:transition-none'}`}
              style={{ width: width ? `${width + grip}px` : '100%' }}
            >
              <div data-theme={theme} className="min-w-0 flex-1 overflow-hidden rounded-14 bg-primary">
                <iframe ref={frame} title={`${id} demo`} src={src} loading="lazy" className={`block w-full border-0 ${dragging ? 'pointer-events-none' : ''}`} style={{ height }} />
              </div>
              {/* Drag to try the demo at any width; arrows step by 16 px, Home and double-click go back to full width. */}
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Preview width"
                aria-valuemin={minWidth}
                aria-valuemax={Math.round(full())}
                aria-valuenow={Math.round(width ?? full())}
                tabIndex={0}
                onPointerDown={startDrag}
                onDoubleClick={() => setWidth(null)}
                onKeyDown={onGripKey}
                className="group flex w-(--grip) shrink-0 cursor-ew-resize touch-none items-center justify-center outline-none"
                style={{ '--grip': `${grip}px` } as CSSProperties}
              >
                <span className="h-40 w-4 rounded-full bg-(--border-color-primary) transition-colors group-hover:bg-(--text-color-tertiary) group-focus-visible:bg-(--border-color-focus) group-focus-visible:ring-2 group-focus-visible:ring-(--border-color-focus) group-active:bg-(--text-color-secondary)" />
              </div>
            </div>
            {dragging && width != null && (
              <span className="pointer-events-none absolute top-8 left-1/2 -translate-x-1/2 rounded-full bg-inverse px-10 py-2 font-code text-c2 text-inverse tabular-nums">{Math.round(width)} px</span>
            )}
          </div>
        </div>
        {view === 'code' && (
          <div role="region" aria-label="Code" className="code-lines max-h-560 overflow-auto rounded-14 bg-primary px-16 py-16 font-code text-[13px] leading-20" dangerouslySetInnerHTML={{ __html: code?.html ?? sourceHtml }} />
        )}
      </div>
    </TooltipProvider>
  );
}
