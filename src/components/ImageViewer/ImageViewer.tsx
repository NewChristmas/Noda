import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Button as AriaButton, Dialog, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import { CaretLeft, CaretRight, ImageBroken, ShareNetwork, X } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { useScrollStop } from '../../utils/useScrollStop';
import { ModalContainer, ModalOverlay } from '../Modal/Modal';

/** Text under the photo. A long one scrolls, so the photo keeps most of the screen. */
function Caption({ children }: { children?: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);
  return (
    <p
      ref={ref}
      tabIndex={useScrollStop(ref)}
      className="max-h-[30%] min-h-56 shrink-0 overflow-y-auto p-16 text-center text-p2 break-words outline-none focus-visible:focus-ring-inset"
    >
      {children}
    </p>
  );
}

export interface ViewerButtonProps extends Omit<AriaButtonProps, 'children'> {
  /** Figma "Size": md 40, lg 48. */
  size?: 'md' | 'lg';
  icon: ReactNode;
  'aria-label': string;
}

/** Figma _Viewer Button: round white-on-dark button for media (Image Viewer, Video Player). Surface is icon/inverse at 16 %. */
export function ViewerButton({ size = 'md', icon, className = '', ...props }: ViewerButtonProps) {
  return (
    <AriaButton
      {...props}
      className={`hit-area inline-flex shrink-0 cursor-default items-center justify-center rounded-full bg-(--noda-neutral-50)/16 text-(--noda-neutral-50) outline-none transition-colors duration-(--duration-fast) data-hovered:bg-(--noda-neutral-50)/24 data-pressed:bg-(--noda-neutral-50)/32 data-focus-visible:focus-ring data-disabled:opacity-50 ${size === 'lg' ? 'size-48 [&_svg]:size-24' : 'size-40 [&_svg]:size-20'} ${className}`}
    >
      {icon}
    </AriaButton>
  );
}

export interface ImageViewerItem {
  src: string;
  alt: string;
  /** Figma "Caption": text under the photo. */
  caption?: ReactNode;
}

export interface ImageViewerProps {
  images: ImageViewerItem[];
  /** Current photo (controlled). */
  index: number;
  onIndexChange: (index: number) => void;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** Shows the Share button. */
  onShare?: (index: number) => void;
  /** Figma "Counter": "3 / 12". On by default when there is more than one photo. */
  hideCounter?: boolean;
}

/**
 * Figma Image Viewer: full-screen, always dark. Esc closes and focus returns to the opener (react-aria);
 * ← → switch photos; Previous/Next arrows show from 768 px (Figma Platform=desktop).
 * Zoom: pinch, double tap or double click (toggles 2.5×), + − 0 keys; drag pans while zoomed, swipe switches photos at 1×.
 */
export function ImageViewer({
  images,
  index,
  onIndexChange,
  isOpen,
  onOpenChange,
  onShare,
  hideCounter,
}: ImageViewerProps) {
  const t = useMessages();
  const img = images[index];
  const total = images.length;
  const go = (d: number) => {
    const n = index + d;
    if (n >= 0 && n < total) onIndexChange(n);
  };
  const zoom = useZoom(index);
  // The photo that did not load.
  const [broken, setBroken] = useState<string>();
  // Document, capture phase: focus starts on the dialog itself, and react-aria stops key events from bubbling.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '+' || e.key === '=') return zoom.by(1.5);
      if (e.key === '-') return zoom.by(1 / 1.5);
      if (e.key === '0') return zoom.reset();
      if (zoom.scale > 1) return; // arrows do not switch photos while zoomed
      const n = index + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0);
      if (n !== index && n >= 0 && n < total) onIndexChange(n);
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [isOpen, index, total, onIndexChange, zoom]);
  if (!img) return null;
  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable
      layout="[--modal-enter:var(--duration-medium)] bg-(--noda-neutral-800)"
    >
      <ModalContainer size="none" shape="" className="h-full max-w-none bg-transparent shadow-none">
        <Dialog
          aria-label={t('common.photoOf', { index: index + 1, total })}
          // Text colour here, not on the container: ModalContainer sets text-primary.
          className="h-full text-(--noda-neutral-50) outline-none"
        >
          <div className="relative flex h-full flex-col">
            <div className="flex items-center gap-12 p-16">
              <ViewerButton slot="close" icon={<X />} aria-label={t('common.close')} />
              <p aria-live="polite" className="flex-1 text-center text-p1 font-medium tabular-nums">
                {!hideCounter && total > 1 && `${index + 1} / ${total}`}
              </p>
              {onShare ? (
                <ViewerButton icon={<ShareNetwork />} aria-label={t('common.share')} onPress={() => onShare(index)} />
              ) : (
                <span className="size-40" />
              )}
            </div>
            <div
              className="relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden md:px-80"
              onPointerDown={zoom.down}
              onPointerMove={zoom.move}
              onPointerUp={(e) => {
                const dx = zoom.up(e);
                if (dx !== null && Math.abs(dx) > 48) go(dx < 0 ? 1 : -1);
              }}
              onPointerCancel={zoom.up}
            >
              {broken === img.src ? (
                <div className="flex max-h-full max-w-full flex-col items-center gap-12 overflow-y-auto px-24 text-center text-p2 break-words">
                  <ImageBroken aria-hidden className="size-32 shrink-0" />
                  {img.alt}
                </div>
              ) : (
                <img
                  ref={zoom.ref}
                  src={img.src}
                  alt={img.alt}
                  draggable={false}
                  onError={() => setBroken(img.src)}
                  style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` }}
                  className={`max-h-full max-w-full object-contain select-none md:rounded-8 ${zoom.live ? '' : 'transition-transform duration-(--duration-medium) ease-standard motion-reduce:transition-none'}`}
                />
              )}
              {/* On a phone the arrows are out of sight, but there for a screen reader, which takes the swipes for itself. */}
              {total > 1 && (
                <>
                  <ViewerButton
                    icon={<CaretLeft />}
                    aria-label={t('imageViewer.previous')}
                    isDisabled={index === 0}
                    onPress={() => go(-1)}
                    className="absolute top-1/2 left-16 max-md:not-data-focus-visible:sr-only -translate-y-1/2"
                  />
                  <ViewerButton
                    icon={<CaretRight />}
                    aria-label={t('imageViewer.next')}
                    isDisabled={index === total - 1}
                    onPress={() => go(1)}
                    className="absolute top-1/2 right-16 max-md:not-data-focus-visible:sr-only -translate-y-1/2"
                  />
                </>
              )}
            </div>
            <Caption>{img.caption}</Caption>
          </div>
        </Dialog>
      </ModalContainer>
    </ModalOverlay>
  );
}

const MAX = 4;
type Pt = { x: number; y: number };

/** Pinch, double tap and pan for one photo. Resets when the photo changes. */
function useZoom(index: number) {
  const ref = useRef<HTMLImageElement>(null);
  const [t, setT] = useState({ scale: 1, x: 0, y: 0 });
  const [live, setLive] = useState(false); // finger on screen: follow 1:1, no transition
  const pts = useRef(new Map<number, Pt>());
  const g = useRef<{ start: Pt; dist: number; base: typeof t; moved: boolean } | null>(null);
  const lastTap = useRef<{ time: number; at: Pt } | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: moving to another photo resets the zoom.
  useEffect(() => {
    setT({ scale: 1, x: 0, y: 0 });
  }, [index]);

  // Keep the photo covering its box: no empty band at the edges while zoomed.
  const clamp = (scale: number, x: number, y: number) => {
    const s = Math.min(MAX, Math.max(1, scale));
    const w = ref.current?.offsetWidth ?? 0,
      h = ref.current?.offsetHeight ?? 0;
    const mx = (w * (s - 1)) / 2,
      my = (h * (s - 1)) / 2;
    return { scale: s, x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) };
  };
  // Zoom so the point under `at` (screen coords) stays put.
  const zoomAt = (base: typeof t, scale: number, at: Pt) => {
    // The box is centred in its (symmetrically padded) parent, so the parent's centre is the untransformed centre.
    const r = ref.current?.parentElement?.getBoundingClientRect();
    if (!r) return clamp(scale, 0, 0);
    const k = Math.min(MAX, Math.max(1, scale)) / base.scale;
    const px = at.x - (r.left + r.width / 2),
      py = at.y - (r.top + r.height / 2);
    return clamp(scale, px - (px - base.x) * k, py - (py - base.y) * k);
  };
  const two = () => {
    const [a, b] = [...pts.current.values()];
    return { mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, dist: Math.hypot(a.x - b.x, a.y - b.y) };
  };

  const down = (e: ReactPointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setLive(true);
    g.current = {
      start: pts.current.size === 2 ? two().mid : { x: e.clientX, y: e.clientY },
      dist: pts.current.size === 2 ? two().dist : 0,
      base: t,
      moved: pts.current.size > 1,
    };
  };
  const move = (e: ReactPointerEvent) => {
    if (!pts.current.has(e.pointerId) || !g.current) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const { start, dist, base } = g.current;
    if (pts.current.size === 2 && dist) {
      const { mid, dist: d } = two();
      const z = zoomAt(base, (base.scale * d) / dist, start);
      setT(clamp(z.scale, z.x + mid.x - start.x, z.y + mid.y - start.y));
    } else if (pts.current.size === 1) {
      const dx = e.clientX - start.x,
        dy = e.clientY - start.y;
      if (Math.hypot(dx, dy) > 8) g.current.moved = true;
      if (base.scale > 1) setT(clamp(base.scale, base.x + dx, base.y + dy));
    }
  };
  /** Returns the horizontal travel of a one-finger swipe at 1×, else null. */
  const up = (e: ReactPointerEvent): number | null => {
    if (!pts.current.delete(e.pointerId)) return null;
    const gest = g.current;
    if (pts.current.size) {
      // one finger left after a pinch: continue as a pan from here
      const [p] = [...pts.current.values()];
      g.current = { start: p, dist: 0, base: t, moved: true };
      return null;
    }
    setLive(false);
    g.current = null;
    if (!gest || e.type === 'pointercancel') return null;
    if (!gest.moved) {
      const now = e.timeStamp,
        at = { x: e.clientX, y: e.clientY },
        prev = lastTap.current;
      if (prev && now - prev.time < 300 && Math.hypot(at.x - prev.at.x, at.y - prev.at.y) < 24) {
        lastTap.current = null;
        setT(t.scale > 1 ? { scale: 1, x: 0, y: 0 } : zoomAt(t, 2.5, at));
      } else lastTap.current = { time: now, at };
      return null;
    }
    return gest.base.scale === 1 && t.scale === 1 ? e.clientX - gest.start.x : null;
  };
  const by = (k: number) =>
    setT((cur) => {
      const r = ref.current?.parentElement?.getBoundingClientRect();
      return r ? zoomAt(cur, cur.scale * k, { x: r.left + r.width / 2, y: r.top + r.height / 2 }) : cur;
    });
  const reset = () => setT({ scale: 1, x: 0, y: 0 });
  return { ref, ...t, live, down, move, up, by, reset };
}
