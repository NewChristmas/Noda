import { composeStories } from '@storybook/react-vite';
import { expect, test } from 'vitest';
import { press } from '../../../.storybook/finger';
import * as stories from './Lanes.stories';

const { Playground } = composeStories(stories);

const item = (id: string) => document.querySelector<HTMLElement>(`[data-lanes-item=${id}]`)!;
const tooltip = () => document.querySelector('[role=tooltip]')?.textContent ?? '';

test('a tap shows what the work is, and a tap on the next one moves there', async () => {
  await Playground.run();
  await (await press(item('review'))).lift();
  await expect.poll(tooltip).toContain('Checking the sources');
  await (await press(item('pages'))).lift();
  await expect.poll(tooltip).toContain('Opening 12 pricing pages');
});

test('a finger scrolls the time', async () => {
  await Playground.run();
  const scroller = [...document.querySelectorAll('*')].find((el) => getComputedStyle(el).overflowX === 'auto')!;
  const before = scroller.scrollLeft;
  expect(before).toBeGreaterThan(0);
  const finger = await press(item('tables'));
  await finger.move([[80, 0]]);
  await finger.lift();
  await expect.poll(() => scroller.scrollLeft).toBeLessThan(before - 20);
});
