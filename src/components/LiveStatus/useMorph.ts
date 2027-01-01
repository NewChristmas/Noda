import { useLayoutEffect, useRef, type RefObject } from 'react';
import { SPRING } from '../../utils/spring';

interface Size {
  width: number;
  height: number;
}

interface Morph {
  from: Size;
  to: Size;
  animation: Animation;
}

// The layout size: the entrance scales the surface, and a bounding box would be scaled with it.
const sizeOf = (el: HTMLElement): Size => {
  const { width, height } = getComputedStyle(el);
  return { width: parseFloat(width), height: parseFloat(height) };
};
const isSame = (a: Size, b: Size) => Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1;
const keyframe = ({ width, height }: Size) => ({ width: `${width}px`, height: `${height}px` });

/**
 * When new content makes the surface larger or smaller, it grows or shrinks there with a spring. The content has its final
 * width from the first frame, so the text doesn't wrap again on the way. A change on the way starts from the current size.
 */
export function useMorph(surfaceRef: RefObject<HTMLElement | null>, contentRef: RefObject<HTMLElement | null>) {
  const last = useRef<Size>(null);
  const morph = useRef<Morph>(null);

  // No dependencies: any render can bring content of another size.
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    const content = contentRef.current;
    if (!surface || !content) return;
    const running = morph.current;
    const time = running?.animation.currentTime ?? 0;
    const visible = running ? sizeOf(surface) : last.current;
    running?.animation.cancel();
    content.style.width = '';
    morph.current = null;
    const to = sizeOf(surface);
    last.current = to;
    if (!visible || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // The same target, for example a tick of the clock: the spring goes on and doesn't start again.
    const goesOn = running !== null && isSame(running.to, to);
    const from = goesOn ? running.from : visible;
    if (isSame(from, to)) return;
    content.style.width = `${to.width}px`;
    const animation = surface.animate([keyframe(from), keyframe(to)], {
      duration: 400,
      easing: CSS.supports('transition-timing-function', SPRING) ? SPRING : 'ease-out',
    });
    if (goesOn) animation.currentTime = time;
    morph.current = { from, to, animation };
    animation.onfinish = () => {
      content.style.width = '';
      morph.current = null;
    };
  });

  // The size also changes without a render, when the window does. The next morph starts from there.
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const observer = new ResizeObserver(() => {
      if (!morph.current) last.current = sizeOf(surface);
    });
    observer.observe(surface);
    return () => {
      observer.disconnect();
      morph.current?.animation.cancel();
      morph.current = null;
    };
  }, [surfaceRef]);
}
