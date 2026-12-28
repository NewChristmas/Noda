import { expect, screen, waitFor } from 'storybook/test';

type Role = 'dialog' | 'alertdialog' | 'listbox' | 'menu';

/**
 * Waits until an overlay is open and its entrance has ended. A story that finishes with it leaves the overlay open for axe:
 * the check starts right after `play`, and without the wait it can miss a list that opens a moment later.
 */
export async function opened(role: Role, name?: string | RegExp) {
  const overlay = await screen.findByRole(role, { name });
  // React Aria marks the first frames with `data-entering`, and the transitions start when it goes. A slow browser needs more
  // than a frame or two for that.
  await waitFor(() => expect(overlay.closest('[data-entering]')).toBeNull());
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const container = overlay.closest('[data-rac][data-trigger]') ?? overlay;
  const finite = [...container.getAnimations({ subtree: true }), ...ancestorAnimations(container)].filter(
    (a) => a.effect?.getComputedTiming().iterations !== Infinity,
  );
  await Promise.allSettled(finite.map((a) => a.finished));
  return overlay;
}

/** The scrim and the panel around a dialog fade in too. */
function ancestorAnimations(el: Element) {
  const found: Animation[] = [];
  for (let p = el.parentElement; p; p = p.parentElement) found.push(...p.getAnimations());
  return found;
}
