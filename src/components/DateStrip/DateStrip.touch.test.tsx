import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { press, swipe, tap } from '../../../.storybook/finger';
import * as stories from './DateStrip.stories';

const { Playground, Prices } = composeStories(stories);

const days = () => screen.getAllByRole('gridcell').map((cell) => cell.textContent!.match(/\d+/)![0]);
const day = (name: RegExp) => screen.getByRole('button', { name });
const scroller = () => screen.getByRole('grid').closest<HTMLElement>('.overflow-x-auto')!;
const week9 = ['9', '10', '11', '12', '13', '14', '15'];

test.each([8, 1])('a swipe brings the next days and picks nothing (%i steps)', async (steps) => {
  await Playground.run();
  await swipe(day(/March 13/), { x: -260, steps });
  await expect.poll(days).toEqual(['16', '17', '18', '19', '20', '21', '22']);
  expect(screen.queryByRole('gridcell', { selected: true })).toBeNull();
  await swipe(day(/March 17/), { x: 260, steps });
  await expect.poll(days).toEqual(week9);
  expect(screen.getByRole('gridcell', { selected: true }).textContent).toContain('10');
});

test('a short pull goes back', async () => {
  await Playground.run();
  const middle = scroller().scrollLeft;
  const finger = await press(day(/March 13/));
  await finger.move([[-60, 0]]);
  expect(scroller().scrollLeft).toBeGreaterThan(middle);
  // A finger that stops before it lifts doesn't throw the row.
  await new Promise((done) => setTimeout(done, 200));
  await finger.lift();
  await expect.poll(() => scroller().scrollLeft).toBe(middle);
  expect(days()).toEqual(week9);
});

test('nothing to swipe to before the first day', async () => {
  await Prices.run();
  await swipe(day(/March 13/), { x: 260 });
  expect(days()).toEqual(['12', '13', '14', '15', '16']);
  expect(scroller().scrollLeft).toBe(0);
});

test('a tap picks the day', async () => {
  await Playground.run();
  await tap(day(/March 12/));
  await expect.poll(() => screen.getByRole('gridcell', { selected: true }).textContent).toContain('12');
});
