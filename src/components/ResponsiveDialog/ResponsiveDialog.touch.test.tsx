import { composeStories } from '@storybook/react-vite';
import { screen, within } from 'storybook/test';
import { expect, test } from 'vitest';
import { swipe } from '../../../.storybook/finger';
import { opened } from '../../../.storybook/opened';
import * as stories from './ResponsiveDialog.stories';

const { Details } = composeStories(stories);

test('details open at the bottom of a phone and close with a swipe down', async () => {
  await Details.run();
  const dialog = await opened('dialog', 'Payment');
  const panel = dialog.parentElement!;
  expect(Math.round(panel.getBoundingClientRect().bottom)).toBe(window.innerHeight);
  expect(Math.round(panel.getBoundingClientRect().width)).toBe(window.innerWidth);
  // The main button is above the other one, next to the content.
  const y = (name: string) => within(dialog).getByRole('button', { name }).getBoundingClientRect().top;
  expect(y('Repeat')).toBeLessThan(y('Dispute'));
  await swipe(dialog.querySelector('.touch-none')!, { y: 200 });
  // The sheet slides out before it unmounts; on a busy machine that takes longer than the default second.
  await expect.poll(() => screen.queryByRole('dialog'), { timeout: 5000 }).toBeNull();
});
