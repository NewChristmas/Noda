import { useEffect, type RefObject } from 'react';

const holds = (r: DOMRect, { clientX: x, clientY: y }: PointerEvent) =>
  x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;

/**
 * Pressing the submit button takes the focus from the last field. The field turns valid, its error goes away, and the
 * button moves up from under the pointer: the browser sees the press end elsewhere and makes no click. The press still
 * counts when it ends where the button was at its start.
 */
export function useSteadySubmit(ref: RefObject<HTMLFormElement | null>) {
  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    let press: { button: HTMLButtonElement; place: DOMRect } | null = null;
    const onDown = (e: PointerEvent) => {
      const button = (e.target as Element).closest('button');
      press =
        e.button === 0 && button?.type === 'submit' && button.form === form
          ? { button, place: button.getBoundingClientRect() }
          : null;
    };
    const onUp = (e: PointerEvent) => {
      if (!press) return;
      const { button, place } = press;
      press = null;
      if (!holds(place, e) || holds(button.getBoundingClientRect(), e)) return;
      // After the button itself has finished with the press.
      setTimeout(() => button.click());
    };
    const onCancel = () => {
      press = null;
    };
    form.addEventListener('pointerdown', onDown, true);
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('pointercancel', onCancel, true);
    return () => {
      form.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('pointercancel', onCancel, true);
    };
  }, [ref]);
}
