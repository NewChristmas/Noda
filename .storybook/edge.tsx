import type { ReactNode } from 'react';
import { expect, waitFor } from 'storybook/test';
import { opened } from './opened';

/** Long words and sentences for the edge-case stories. */
export const long = {
  word: 'Donaudampfschifffahrtsgesellschaft',
  label: 'Notifications about payments and transfers',
  text: 'Your scheduled payment for the apartment on Riverside Avenue was moved to the next business day because of a public holiday.',
};

/** A column as wide as a small phone's content (320 px minus the margins). */
export function Edge({ children, width = 288 }: { children: ReactNode; width?: number }) {
  return (
    <div data-edge-frame className="flex flex-col gap-24" style={{ width }}>
      {children}
    </div>
  );
}

const clips = (el: Element) => {
  const { overflowX, overflowY } = getComputedStyle(el);
  return overflowX !== 'visible' || overflowY !== 'visible';
};

// Rounding and hairline borders.
const TOLERANCE = 2;

/** Elements whose box or text sticks out of the frame sideways. Content inside a scroller or a truncated line is fine. */
export function overflowing(frame: Element) {
  const box = frame.getBoundingClientRect();
  const range = document.createRange();
  return [...frame.querySelectorAll('*')].filter((el) => {
    // Text that only screen readers get.
    if (el.closest('.sr-only')) return false;
    const rects = [el.getBoundingClientRect()];
    for (const node of el.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || clips(el)) continue;
      range.selectNodeContents(node);
      rects.push(range.getBoundingClientRect());
    }
    const sticksOut = rects.some(
      (r) => r.width > 1 && r.height > 1 && (r.right > box.right + TOLERANCE || r.left < box.left - TOLERANCE),
    );
    if (!sticksOut) return false;
    for (let p = el.parentElement; p && p !== frame; p = p.parentElement) if (clips(p)) return false;
    return true;
  });
}

/** The outermost elements that stick out: their children stick out with them. */
function describeOverflow(canvasElement: HTMLElement) {
  const frame = canvasElement.querySelector('[data-edge-frame]');
  if (!frame) throw new Error('Wrap the edge cases in <Edge>.');
  const out = overflowing(frame);
  return out
    .filter((el) => !out.includes(el.parentElement as Element))
    .map((el) => `<${el.tagName.toLowerCase()}> "${el.textContent?.slice(0, 40)}"`)
    .join(', ');
}

/** `play` of the edge-case stories: nothing may stick out of the frame. */
export async function fits({ canvasElement }: { canvasElement: HTMLElement }) {
  await waitFor(() => expect(describeOverflow(canvasElement), 'Sticks out of the frame').toBe(''));
}

/** Parameters of a story with an open popup: the screen of a small phone, 320 px wide. */
export const smallPhone = { layout: 'padded', viewport: { defaultViewport: 'mobile1' } };

/** Waits for an open popup: it has to stay on the screen, and nothing may stick out of it sideways. */
export async function popupFits(...args: Parameters<typeof opened>) {
  const content = await opened(...args);
  // The surface around the list or the dialog: what is taller than the screen scrolls inside it.
  const popup = content.closest('[data-rac][data-trigger]') ?? content;
  await waitFor(() => {
    const box = popup.getBoundingClientRect();
    expect(box.left, 'Goes off the screen on the left').toBeGreaterThanOrEqual(0);
    expect(box.top, 'Goes off the screen at the top').toBeGreaterThanOrEqual(0);
    expect(box.right, 'Goes off the screen on the right').toBeLessThanOrEqual(document.documentElement.clientWidth);
    expect(box.bottom, 'Goes off the screen at the bottom').toBeLessThanOrEqual(window.innerHeight);
    expect(
      overflowing(popup).map((el) => el.textContent?.slice(0, 40)),
      'Sticks out of the popup',
    ).toEqual([]);
  });
  return popup;
}
