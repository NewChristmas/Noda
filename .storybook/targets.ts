/**
 * Pressable zones, checked after every story: at least 24 by 24 px (WCAG 2.2, 2.5.8). axe looks at the box of an element only
 * and doesn't see the zone that `hit-area` adds around it, so this check asks the browser what it would press at each point.
 */

const MIN = 24;

const controls =
  'button, summary, select, [role=button], [role=checkbox], [role=radio], [role=switch], [role=tab], [role=option], [role^=menuitem], input[type=checkbox], input[type=radio]';
/** For these it is enough that nothing else to press is close by, as the rule allows. */
const spaced =
  'a[href], [role=link], [role=separator][tabindex], textarea, input:not([type=checkbox], [type=radio], [type=range], [type=hidden], [type=file])';
const any = `${controls}, ${spaced}`;

/** Smaller on purpose, each with the reason WCAG accepts. */
const exceptions = [
  // Dots stand 12 to 16 px apart. The same pages open with a swipe, with a slide along the row or with arrow buttons.
  '[class*="shape-carousel-dot-container"]',
  // The height of an event is its duration, and its neighbours start where it ends.
  '[class*="shape-agenda-event"]',
  // The same for work on a time axis: its width is its duration, and the arrow keys go through all of it.
  '[data-lanes-item]',
  // As high as the line of text it stands in, which WCAG allows. Its zone is 24 px, but two of them can stand on neighbouring
  // lines, 20 px apart. A story of Inline Citation checks the zone.
  '[data-inline-citation]',
  // Events in the month grid are 20 px high and 2 px apart: a day opens in the Day view, where they are larger.
  '[class*="shape-agenda-month-event"]',
  // Stacked carets of a number field: the value can be typed into the field itself.
  '[slot=increment][class*="[--hit-y:0px]"], [slot=decrement][class*="[--hit-y:0px]"]',
].join(', ');

/** A checkbox, a radio and a switch hide the native input inside a label: the label is what people press. */
const pressed = (el: Element) => (el.matches('input') && el.closest('label')) || el;

const size = (el: Element) => {
  const { left, top, width, height } = el.getBoundingClientRect();
  // Some stories shrink their content with `zoom`.
  const zoom = el.currentCSSZoom ?? 1;
  return { x: left + width / 2, y: top + height / 2, width, height, zoom };
};

function isLive(el: Element) {
  if (el.closest('[inert], [aria-hidden=true], [data-disabled], [aria-disabled=true], :disabled')) return false;
  if (!el.checkVisibility({ visibilityProperty: true }) || getComputedStyle(el).pointerEvents === 'none') return false;
  const { width, height } = el.getBoundingClientRect();
  // Buttons only for screen readers, such as "Dismiss" of a dialog.
  return width > 2 && height > 2;
}

/** How far the zone reaches from the middle of the element, both ways along one axis. */
function reach(el: Element, dx: number, dy: number, limit: number) {
  const { x, y } = size(el);
  const owns = (step: number) => {
    const hit = document.elementFromPoint(x + dx * step, y + dy * step);
    return hit !== null && pressed(hit.closest(any) ?? hit.closest('label') ?? hit) === el;
  };
  if (!owns(0)) return undefined; // Covered by an open overlay or scrolled out of its box.
  const inside = (step: number) => {
    const [left, top] = [x + dx * step, y + dy * step];
    return left >= 0 && top >= 0 && left < innerWidth && top < innerHeight;
  };
  const go = (way: 1 | -1) => {
    let n = 0;
    while (n < limit && inside(way * (n + 1)) && owns(way * (n + 1))) n++;
    return { n, cut: !inside(way * (n + 1)) };
  };
  const [before, after] = [go(-1), go(1)];
  // The test page has no margins, so the edge of the screen can cut a zone. Both halves are the same size.
  if (before.cut) return 2 * after.n + 1;
  if (after.cut) return 2 * before.n + 1;
  return before.n + after.n + 1;
}

/** WCAG "Spacing": a 24 px circle on the middle of the element touches no other target. */
function hasSpace(el: Element, others: Element[]) {
  const a = size(el);
  return others.every((other) => {
    if (other === el || other.contains(el) || el.contains(other)) return true;
    const r = other.getBoundingClientRect();
    const dx = Math.max(r.left - a.x, a.x - r.right, 0);
    const dy = Math.max(r.top - a.y, a.y - r.bottom, 0);
    return Math.hypot(dx, dy) >= (MIN / 2 - 0.5) * a.zoom;
  });
}

const describe = (el: Element, width: number, height: number) =>
  `<${el.tagName.toLowerCase()}> "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)}": ${width} × ${height}`;

export function smallTargets() {
  const all = [...new Set([...document.querySelectorAll(any)].map(pressed))].filter(isLive);
  const small: string[] = [];
  for (const el of all) {
    if (el.matches(exceptions) || el.closest(exceptions)) continue;
    const { width, height, zoom } = size(el);
    const min = MIN * zoom;
    if (width >= min - 0.5 && height >= min - 0.5) continue;
    // A link inside a sentence is as high as its line.
    if (el.matches('a, [role=link]') && getComputedStyle(el).display === 'inline') continue;
    if (el.matches(spaced) && hasSpace(el, all)) continue;
    const measure = () => [reach(el, 1, 0, min), reach(el, 0, 1, min)] as const;
    // The steps are whole pixels, the element may stand on a fraction of one.
    const enough = (n?: number) => n === undefined || n >= min - 1;
    if (measure().every(enough)) continue;
    // Half of it may be scrolled under a sticky header or out of the screen.
    el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const [w, h] = measure();
    if (w === undefined || h === undefined || (enough(w) && enough(h))) continue;
    small.push(describe(el, Math.round(w / zoom), Math.round(h / zoom)));
  }
  return small;
}

/** Controls that pop in are smaller while they do: only a zone that stays small counts. */
export async function checkTargets() {
  let small = smallTargets();
  for (let i = 0; small.length && i < 10; i++) {
    await new Promise((done) => setTimeout(done, 100));
    small = smallTargets();
  }
  if (small.length)
    throw new Error(`Pressable zone under ${MIN} px (see "hit-area" in CONTRIBUTING.md):\n${small.join('\n')}`);
}
