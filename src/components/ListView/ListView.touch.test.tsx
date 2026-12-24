import { composeStories } from '@storybook/react-vite';
import { fn, screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { hold, press, swipe, tap } from '../../../.storybook/finger';
import * as stories from './ListView.stories';

const { Pinnable, Reorderable } = composeStories(stories);

const HOLD = 700; // the row takes 500 ms for a hold
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const row = (name: RegExp) => screen.getByRole('row', { name });
const order = () => screen.getAllByRole('row').map((r) => r.getAttribute('aria-label') ?? r.textContent);

const pinnable = async () => {
  const onPinnedChange = fn();
  const onAction = fn();
  await Pinnable.run({ args: { ...Pinnable.args, onPinnedChange, onAction } });
  return { onPinnedChange, onAction };
};

test('press and hold pins the row and does not open it', async () => {
  const { onPinnedChange, onAction } = await pinnable();
  await hold(row(/^Photos/), HOLD);
  expect(onPinnedChange).toHaveBeenCalledExactlyOnceWith(new Set(['readme', 'photos']));
  expect(onAction).not.toHaveBeenCalled();
});

test('a tap opens the row and does not pin it', async () => {
  const { onPinnedChange, onAction } = await pinnable();
  await tap(row(/^Photos/));
  await expect.poll(() => onAction.mock.calls.length).toBe(1);
  await wait(HOLD);
  expect(onPinnedChange).not.toHaveBeenCalled();
});

// One step is a fast swipe: the finger is over another row by its first move.
test.each([1, 8])('a swipe over the rows does not pin or open one (%i steps)', async (steps) => {
  const { onPinnedChange, onAction } = await pinnable();
  const finger = await press(row(/^Archive/));
  await finger.move([[0, -150]], steps);
  await wait(HOLD);
  await finger.lift();
  expect(onPinnedChange).not.toHaveBeenCalled();
  expect(onAction).not.toHaveBeenCalled();
});

test('dragging the grip moves the row', async () => {
  await Reorderable.run();
  const before = order();
  await swipe(row(/^Documents/).querySelector('.touch-none')!, { y: 120 });
  await expect.poll(order).toEqual([before[1], before[2], before[0], before[3], before[4]]);
  expect(screen.getByRole('status').textContent).toBe('Moved to position 3 of 5');
});

test('an interrupted drag leaves the order as it was', async () => {
  await Reorderable.run();
  const before = order();
  const finger = await press(row(/^Documents/).querySelector('.touch-none')!);
  await finger.move([[0, 120]]);
  await finger.cancel();
  await wait(100);
  expect(order()).toEqual(before);
  expect(row(/^Documents/).hasAttribute('data-lifted')).toBe(false);
});
