import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { swipe, tap } from '../../../.storybook/finger';
import * as stories from './TabBar.stories';

const { Playground } = composeStories(stories);

const tab = (name: string) => screen.getByRole('link', { name });
const selected = () => screen.getAllByRole('link').filter((a) => a.getAttribute('aria-current') === 'page');

test('a tap selects the tab', async () => {
  await Playground.run();
  await tap(tab('Cards'));
  await expect.poll(selected).toEqual([tab('Cards')]);
});

test('a swipe that starts on the bar does not select a tab', async () => {
  await Playground.run();
  await swipe(tab('Cards'), { y: -80 });
  await swipe(tab('Cards'), { x: -120 });
  expect(selected()).toEqual([tab('Home')]);
});

test('the page scrolls under the bar', async () => {
  await Playground.run();
  const page = screen.getByRole('region', { name: 'Payments' });
  await swipe(page, { y: -100 });
  await expect.poll(() => page.scrollTop).toBeGreaterThan(50);
  expect(selected()).toEqual([tab('Home')]);
});
