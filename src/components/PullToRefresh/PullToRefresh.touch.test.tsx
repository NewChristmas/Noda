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
  expect(onRefresh).toHaveBeenCalledOnce();
  await screen.findByText('Updated just now');
});
