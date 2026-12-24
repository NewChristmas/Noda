import { composeStories } from '@storybook/react-vite';
import { fn, screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { swipe } from '../../../.storybook/finger';
import * as stories from './PullToRefresh.stories';

const { Playground } = composeStories(stories);

test('only a pull past the ring refreshes the list', async () => {
  const onRefresh = fn(() => Promise.resolve());
  await Playground.run({ args: { ...Playground.args, onRefresh } });
  const list = document.querySelector('[aria-label="Activity"]')!;
  await swipe(list, { y: 30 });
  expect(onRefresh).not.toHaveBeenCalled();
  await swipe(list, { y: 200 });
  // The browser can hand the lift to the page a moment after it has taken the touch.
  await expect.poll(() => onRefresh.mock.calls.length).toBe(1);
  await screen.findByText('Updated just now');
});

test('a pull counts when the finger lifts before the next frame', async () => {
  const onRefresh = fn(() => Promise.resolve());
  await Playground.run({ args: { ...Playground.args, onRefresh } });
  const list = document.querySelector('[aria-label="Activity"]')!;
  const fire = (type: string, touches: { clientY: number }[]) =>
    list.dispatchEvent(Object.assign(new Event(type, { bubbles: true, cancelable: true }), { touches }));
  fire('touchstart', [{ clientY: 100 }]);
  fire('touchmove', [{ clientY: 300 }]);
  fire('touchend', []);
  expect(onRefresh).toHaveBeenCalledOnce();
  await screen.findByText('Updated just now');
});
