import { useEffect, useRef, type ReactNode } from 'react';
import { Button as AriaButton, Dialog, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import { CaretLeft, CaretRight, ShareNetwork, X } from 'lucevias';
import { ModalContainer, ModalOverlay } from '../Modal/Modal';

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
      className={`inline-flex shrink-0 cursor-default items-center justify-center rounded-full bg-(--noda-neutral-50)/16 text-(--noda-neutral-50) outline-none transition-colors duration-(--duration-fast) data-hovered:bg-(--noda-neutral-50)/24 data-pressed:bg-(--noda-neutral-50)/32 data-focus-visible:focus-ring data-disabled:opacity-50 ${size === 'lg' ? 'size-48 [&_svg]:size-24' : 'size-40 [&_svg]:size-20'} ${className}`}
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
 */
export function ImageViewer({ images, index, onIndexChange, isOpen, onOpenChange, onShare, hideCounter }: ImageViewerProps) {
  const startX = useRef<number | null>(null);
  const img = images[index];
  const total = images.length;
  const go = (d: number) => { const n = index + d; if (n >= 0 && n < total) onIndexChange(n); };
  // Document, capture phase: focus starts on the dialog itself, and react-aria stops key events from bubbling.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const n = index + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0);
      if (n !== index && n >= 0 && n < total) onIndexChange(n);
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [isOpen, index, total, onIndexChange]);
  if (!img) return null;
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable layout="bg-(--noda-neutral-800)">
      <ModalContainer size="none" shape="" className="h-full max-w-none bg-transparent shadow-none">
        <Dialog
          aria-label={`Photo ${index + 1} of ${total}`}
          // Text colour here, not on the container: ModalContainer sets text-primary.
          className="h-full text-(--noda-neutral-50) outline-none"
        >
          <div className="relative flex h-full flex-col">
          <div className="flex items-center gap-12 p-16">
            <ViewerButton slot="close" icon={<X />} aria-label="Close" />
            <p aria-live="polite" className="flex-1 text-center text-p1 font-medium tabular-nums">
              {!hideCounter && total > 1 && `${index + 1} / ${total}`}
            </p>
            {onShare ? <ViewerButton icon={<ShareNetwork />} aria-label="Share" onPress={() => onShare(index)} /> : <span className="size-40" />}
          </div>
          <div
            className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center md:px-80"
            // Swipe left/right on touch: the mobile layout has no arrows.
            onPointerDown={(e) => { startX.current = e.clientX; }}
            onPointerUp={(e) => { if (startX.current === null) return; const dx = e.clientX - startX.current; startX.current = null; if (Math.abs(dx) > 48) go(dx < 0 ? 1 : -1); }}
          >
            <img src={img.src} alt={img.alt} className="max-h-full max-w-full object-contain md:rounded-8" />
            {total > 1 && (
              <>
                <ViewerButton icon={<CaretLeft />} aria-label="Previous photo" isDisabled={index === 0} onPress={() => go(-1)} className="absolute top-1/2 left-16 max-md:hidden -translate-y-1/2" />
                <ViewerButton icon={<CaretRight />} aria-label="Next photo" isDisabled={index === total - 1} onPress={() => go(1)} className="absolute top-1/2 right-16 max-md:hidden -translate-y-1/2" />
              </>
            )}
          </div>
          <p className="min-h-56 p-16 text-center text-p2">{img.caption}</p>
          </div>
        </Dialog>
      </ModalContainer>
    </ModalOverlay>
  );
}
