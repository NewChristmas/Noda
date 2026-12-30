import { composeStories } from '@storybook/react-vite';
import { fn, screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { swipe, tap } from '../../../.storybook/finger';
import * as stories from './DataGrid.stories';

const { Reordering } = composeStories(stories);
const header = (name: string) => screen.getByRole('columnheader', { name });

test('a swipe over the headers scrolls the grid and does not move a column', async () => {
  const onColumnOrderChange = fn();
  await Reordering.run({ args: { ...Reordering.args, onColumnOrderChange } });
  const scroller = header('Status').closest('table')!.parentElement!;
  await swipe(header('Status'), { x: -150 });
  await expect.poll(() => scroller.scrollLeft).toBeGreaterThan(0);
  expect(onColumnOrderChange).not.toHaveBeenCalled();
});

test('the menu button is visible without hover and moves the column', async () => {
  const onColumnOrderChange = fn();
  await Reordering.run({ args: { ...Reordering.args, onColumnOrderChange } });
  const button = screen.getByRole('button', { name: 'Status: column options' });
  expect(getComputedStyle(button).opacity).toBe('1');
  await tap(button);
  await tap(await screen.findByRole('menuitem', { name: 'Move right' }));
  await expect
    .poll(() => onColumnOrderChange.mock.lastCall?.[0])
    .toEqual(['merchant', 'category', 'status', 'amount', 'date']);
});
