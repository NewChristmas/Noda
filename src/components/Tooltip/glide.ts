import { toMs } from '../../utils/toMs';

const parts = (popup: Element) => ({
  surface: popup.querySelector<HTMLElement>('[data-tooltip-surface]'),
  content: popup.querySelector<HTMLElement>('[data-tooltip-content]'),
  arrow: popup.querySelector<SVGElement>('[data-tooltip-arrow]'),
});

/** Stops the glide a popup is in. */
const running = new WeakMap<Element, () => void>();

/** How the popup looks at one moment, even halfway through a glide. */
export interface Pose {
  box: DOMRect;
  color: string;
  content: HTMLElement;
  arrow?: { box: DOMRect; side: string | null; color: string };
}

/** Remembers the popup before it moves to another trigger. */
export function capture(popup: Element): Pose | null {
  const { surface, content, arrow } = parts(popup);
  if (!surface || !content) return null;
  // The old text fades out as a copy; it must not repeat ids or be read twice.
  const copy = content.cloneNode(true) as HTMLElement;
  for (const el of [copy, ...copy.querySelectorAll('[id]')]) el.removeAttribute('id');
  copy.removeAttribute('data-tooltip-content');
  copy.setAttribute('aria-hidden', 'true');
  copy.setAttribute('inert', '');
  Object.assign(copy.style, { width: getComputedStyle(content).width, maxWidth: 'none' });
  const pose = {
    box: surface.getBoundingClientRect(),
    color: getComputedStyle(surface).backgroundColor,
    content: copy,
    arrow: arrow
      ? {
          box: arrow.getBoundingClientRect(),
          side: arrow.getAttribute('data-tooltip-arrow'),
          color: getComputedStyle(arrow).fill,
        }
      : undefined,
  };
  // An unfinished glide holds the old size, and the next position depends on the size.
  running.get(popup)?.();
  return pose;
}

/** Moves the popup from the remembered look to where it is now: the box slides and resizes, the text cross-fades. */
export function glide(popup: HTMLElement, from: Pose) {
  const { surface, content, arrow } = parts(popup);
  if (!surface || !content || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const css = getComputedStyle(document.documentElement);
  const timing = {
    duration: toMs(css.getPropertyValue('--duration-medium')) || 200,
    easing: css.getPropertyValue('--ease-enter').trim() || 'ease-out',
  };
  const to = surface.getBoundingClientRect();

  // The popup and the text keep their final size while the box between them changes: the position stays put and the text doesn't rewrap.
  const { width, height } = getComputedStyle(popup);
  Object.assign(popup.style, { width, height });
  Object.assign(content.style, { width: getComputedStyle(content).width, maxWidth: 'none' });
  surface.style.overflow = 'hidden';
  Object.assign(from.content.style, { position: 'absolute', top: '50%', left: '50%', translate: '-50% -50%' });
  surface.append(from.content);

  const animations = [
    surface.animate(
      [
        {
          translate: `${from.box.x - to.x}px ${from.box.y - to.y}px`,
          width: `${from.box.width}px`,
          height: `${from.box.height}px`,
          backgroundColor: from.color,
        },
        {},
      ],
      timing,
    ),
    content.animate([{ opacity: 0 }, {}], timing),
    from.content.animate([{ opacity: 1 }, { opacity: 0 }], {
      ...timing,
      duration: timing.duration / 2,
      fill: 'forwards',
    }),
  ];
  if (arrow && from.arrow) {
    const { box, side, color } = from.arrow;
    const at = arrow.getBoundingClientRect();
    animations.push(
      arrow.animate(
        side === arrow.getAttribute('data-tooltip-arrow')
          ? [{ translate: `${box.x - at.x}px ${box.y - at.y}px`, fill: color }, {}]
          : [{ opacity: 0 }, {}],
        timing,
      ),
    );
  }

  const stop = () => {
    running.delete(popup);
    for (const animation of animations) animation.cancel();
    from.content.remove();
    Object.assign(popup.style, { width: '', height: '' });
    Object.assign(content.style, { width: '', maxWidth: '' });
    surface.style.overflow = '';
  };
  running.set(popup, stop);
  animations[0].onfinish = stop;
}
