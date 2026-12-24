import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { press, swipe, tap } from '../../../.storybook/finger';
import * as stories from './Sheet.stories';

const { AttachedMedium, MediumAndLarge } = composeStories(stories);

/** The sheet once it has stopped sliding in. */
const opened = async () => {
  const sheet = await screen.findByRole('dialog');
  const panel = sheet.parentElement!;
  await expect.poll(() => panel.getAnimations().length).toBeGreaterThan(0);
  await Promise.all(panel.getAnimations().map((a) => a.finished));
  return { sheet, panel };
};
const height = (panel: Element) => () => Math.round(panel.getBoundingClientRect().height);
const top = (panel: Element) => () => Math.round(panel.getBoundingClientRect().top);

test('a swipe down on the handle closes the sheet', async () => {
  await AttachedMedium.run();
  const { sheet } = await opened();
  await swipe(sheet.querySelector('.touch-none')!, { y: 200 });
  await expect.poll(() => screen.queryByRole('dialog')).toBeNull();
});

test('a short swipe follows the finger and springs back', async () => {
  await AttachedMedium.run();
  const { sheet, panel } = await opened();
  const start = top(panel)();
  const finger = await press(sheet.querySelector('.touch-none')!);
  await finger.move([[0, 40]]);
  await expect.poll(top(panel)).toBe(start + 40);
  await finger.lift();
  await expect.poll(top(panel)).toBe(start);
});

test('an interrupted swipe puts the sheet back', async () => {
  await AttachedMedium.run();
  const { sheet, panel } = await opened();
  const start = top(panel)();
  const finger = await press(sheet.querySelector('.touch-none')!);
  await finger.move([[0, 150]]);
  await expect.poll(top(panel)).toBe(start + 150);
  await finger.cancel();
  await expect.poll(top(panel)).toBe(start);
});

test('swipes and taps on the handle move between two heights', async () => {
  await MediumAndLarge.run();
  const { panel } = await opened();
  await swipe(screen.getByRole('button', { name: 'Expand' }), { y: -150 });
  await expect.poll(height(panel)).toBe(760);
  await swipe(screen.getByRole('button', { name: 'Collapse' }), { y: 150 });
  await expect.poll(height(panel)).toBe(440);
  await expect.poll(() => panel.getAnimations().length).toBe(0);
  await tap(screen.getByRole('button', { name: 'Expand' }));
  await expect.poll(height(panel)).toBe(760);
});

test('a drag with a mouse changes the height once, though the browser clicks the handle after it', async () => {
  await MediumAndLarge.run();
  const { sheet, panel } = await opened();
  // From the handle up to the page above the sheet.
  await userEvent.dragAndDrop(screen.getByRole('button', { name: 'Expand' }), sheet, {
    targetPosition: { x: 195, y: -150 },
    force: true,
  });
  await expect.poll(height(panel)).toBe(760);
});
