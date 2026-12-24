import { composeStories } from '@storybook/react-vite';
import { fn, screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { press, swipe } from '../../../.storybook/finger';
import * as stories from './PullToSearch.stories';

const { Playground } = composeStories(stories);

const start = async () => {
  const onOpenChange = fn();
  await Playground.run({ args: { ...Playground.args, onOpenChange } });
  return { list: screen.getByRole('region', { name: 'People' }), onOpenChange };
};

test('a pull past the threshold opens the search with the cursor in it', async () => {
  const { list, onOpenChange } = await start();
  await swipe(list, { y: 200 });
  // The browser can hand the lift to the page a moment after it has taken the touch.
  await expect.poll(() => onOpenChange.mock.calls).toEqual([[true]]);
  expect(document.activeElement).toBe(screen.getByRole('searchbox'));
});

test('a short pull springs back', async () => {
  const { list, onOpenChange } = await start();
  await swipe(list, { y: 30 });
  expect(onOpenChange).not.toHaveBeenCalled();
  await expect.poll(() => document.querySelector('[data-state]')?.getBoundingClientRect().height).toBe(0);
});

test('a pull taken back does not open it', async () => {
  const { list, onOpenChange } = await start();
  const finger = await press(list);
  await finger.move([[0, 200]]);
  await finger.move([[0, -200]]);
  await finger.lift();
  expect(onOpenChange).not.toHaveBeenCalled();
});

test('swipes up and down scroll the list', async () => {
  const { list, onOpenChange } = await start();
  await swipe(list, { y: -150 });
  await expect.poll(() => list.scrollTop).toBeGreaterThan(100);
  const scrolled = list.scrollTop;
  await swipe(list, { y: 60 });
  await expect.poll(() => list.scrollTop).toBeLessThan(scrolled);
  expect(onOpenChange).not.toHaveBeenCalled();
});

test('a swipe sideways does nothing', async () => {
  const { list, onOpenChange } = await start();
  await swipe(list, { x: 120, y: 5 });
  expect(onOpenChange).not.toHaveBeenCalled();
});
