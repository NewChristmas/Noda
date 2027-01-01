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
  // The swipe starts the exit at once. The sheet then slides out before it unmounts, and a busy browser may draw no frame
  // for seconds, so the wait is as long as the one for stories.
  await expect
    .poll(() => !dialog.isConnected || dialog.closest('[data-exiting]') !== null, {
      timeout: 15000,
      message: 'the swipe did not start closing the sheet',
    })
    .toBe(true);
  await expect
    .poll(() => screen.queryByRole('dialog'), { timeout: 15000, message: 'the sheet did not finish sliding out' })
    .toBeNull();
});
