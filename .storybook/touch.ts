/**
 * Pulls an element down with one finger, `distance` px from `from`. Only Chromium lets a page construct `TouchEvent` and
 * `Touch`: Firefox has neither on a desktop and Safari refuses. So this is a plain event with the one field handlers read.
 */
export async function touchDrag(el: Element, distance: number, from = el.getBoundingClientRect().top + 10) {
  const fire = (type: string, touches: { clientY: number }[]) =>
    el.dispatchEvent(Object.assign(new Event(type, { bubbles: true, cancelable: true }), { touches }));
  fire('touchstart', [{ clientY: from }]);
  for (let i = 1; i <= 5; i++) {
    fire('touchmove', [{ clientY: from + (distance * i) / 5 }]);
    await new Promise((r) => requestAnimationFrame(r));
  }
  fire('touchend', []);
}
