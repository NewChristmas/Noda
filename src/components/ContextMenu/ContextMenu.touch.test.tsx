import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { hold, press } from '../../../.storybook/finger';
import * as stories from './ContextMenu.stories';

const { Playground } = composeStories(stories);

const HOLD = 700; // the menu opens after 500 ms
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const area = () => screen.getByLabelText(/Report\.pdf/);

test('press and hold opens the menu', async () => {
  await Playground.run();
  await hold(area(), HOLD);
  expect(await screen.findByRole('menu', { name: 'File actions' })).toBeTruthy();
});

test('a finger that trembles still opens it', async () => {
  await Playground.run();
  const finger = await press(area());
  await finger.move([[2, 3]], 2);
  await wait(HOLD);
  await finger.lift();
  expect(await screen.findByRole('menu', { name: 'File actions' })).toBeTruthy();
});

test('a swipe does not', async () => {
  await Playground.run();
  const finger = await press(area());
  await finger.move([[0, 60]]);
  await wait(HOLD);
  await finger.lift();
  expect(screen.queryByRole('menu')).toBeNull();
});
