'use client';
import { useEffect, useRef, useState } from 'react';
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
export type DemoInfo = { args: Record<string, unknown>; argTypes: Record<string, { options: string[] | null }>; seen: Record<string, string> };

export function Demo({ id, sourceHtml, sourceText, height: initialHeight = 280, args, onInfo }: { id: string; sourceHtml: string; sourceText?: string; height?: number; args?: Record<string, unknown>; onInfo?: (info: DemoInfo) => void }) {
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const pageTheme = usePageTheme();
  const [override, setOverride] = useState<'light' | 'dark' | null>(null);
  const theme = override ?? pageTheme;
  const other = theme === 'dark' ? 'light' : 'dark';
  const [height, setHeight] = useState(initialHeight);
  const [code, setCode] = useState<{ text: string; html: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  // The frame starts in the site theme (it reads the same saved choice) and gets any override by message.
  const src = `${base}/demos/${id}/`;

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.data?.source !== 'noda-demo') return;
      if (e.data.height) setHeight(Math.max(160, e.data.height));
      if (e.data.ready) frame.current?.contentWindow?.postMessage({ source: 'noda-site', theme: themeRef.current, args: argsRef.current }, '*');
      if (e.data.info) infoRef.current?.(e.data.info);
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
  infoRef.current = onInfo;
  useEffect(() => {
    argsRef.current = args;
    if (args) frame.current?.contentWindow?.postMessage({ source: 'noda-site', args }, '*');
  }, [args]);
  useEffect(() => {
    themeRef.current = theme;
    frame.current?.contentWindow?.postMessage({ source: 'noda-site', theme }, '*');
  }, [theme]);

  const vp = viewports[viewport];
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
              <span className="hidden md:contents"><Control label={`${vp.label} preview. Switch to ${next.label} preview`} onPress={() => setViewport(vp.next)}><vp.Icon aria-hidden /></Control></span>
              <Control label={`Preview in ${other} mode`} onPress={() => setOverride(other === pageTheme ? null : other)}>{other === 'dark' ? <Moon aria-hidden /> : <Sun aria-hidden />}</Control>
            </>
          ) : (
            <Control label={copied ? 'Copied' : 'Copy code'} onPress={copy}>{copied ? <Check aria-hidden /> : <Copy aria-hidden />}</Control>
          )}
          <Control label="Open in new tab" href={`${base}/demos/${id}/?theme=${theme}`}><ArrowUpRight aria-hidden /></Control>
        </div>
        <div hidden={view !== 'preview'} role="region" aria-label="Preview">
          <div className="mx-auto max-w-full transition-[width] duration-(--duration-slow) ease-standard motion-reduce:transition-none" style={{ width: vp.width ? `${vp.width}px` : '100%' }}>
            <div data-theme={theme} className="overflow-hidden rounded-14 bg-primary">
              <iframe ref={frame} title={`${id} demo`} src={src} loading="lazy" className="block w-full border-0" style={{ height }} />
            </div>
          </div>
        </div>
        {view === 'code' && (
          <div role="region" aria-label="Code" className="code-lines max-h-560 overflow-auto rounded-14 bg-primary px-16 py-16 font-code text-[13px] leading-20" dangerouslySetInnerHTML={{ __html: code?.html ?? sourceHtml }} />
        )}
      </div>
    </TooltipProvider>
  );
}
