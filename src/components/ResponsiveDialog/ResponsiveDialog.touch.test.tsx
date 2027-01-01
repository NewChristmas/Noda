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
  // What the finger hit and which pointer events came: the swipe is lost now and then, and this says where.
  const grip = dialog.querySelector('.touch-none')!;
  const log: string[] = [];
  const note = (e: PointerEvent) => log.push(`${e.type} ${Math.round(e.clientY)} ${(e.target as Element).tagName}`);
  const types = ['pointerdown', 'pointerup', 'pointercancel', 'lostpointercapture'] as const;
  for (const t of types) document.addEventListener(t, note, true);
  // A person touches the handle once it stands still where they see it. On the Mac the page under the sheet took the
  // touch now and then, with the handle already in place by its box: wait until a touch there reaches the handle.
  const where = () => {
    const box = grip.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return `grip ${Math.round(box.top)}-${Math.round(box.bottom)}, hit ${grip.contains(hit) ? 'grip' : hit?.outerHTML.slice(0, 80)}`;
  };
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  const settled = async () => {
    const now = where();
    await frame();
    await frame();
    const next = where();
    if (log.at(-1) !== next) log.push(next);
    return now === next && next.endsWith('hit grip');
  };
  await expect
    .poll(settled, { timeout: 15000 })
    .toBe(true)
    .catch(() => {
      throw new Error(`the handle did not settle: ${log.join('; ')}`);
    });
  let moves = 0;
  const moved = () => moves++;
  document.addEventListener('pointermove', moved, true);
  await swipe(grip, { y: 200 });
  for (const t of types) document.removeEventListener(t, note, true);
  document.removeEventListener('pointermove', moved, true);
  log.push(`${moves} moves`);
  // The swipe starts the exit at once. The sheet then slides out before it unmounts, and a busy browser may draw no frame
  // for seconds, so the wait is as long as the one for stories.
  await expect
    .poll(() => !dialog.isConnected || dialog.closest('[data-exiting]') !== null, {
      timeout: 15000,
      message: `the swipe did not start closing the sheet: ${log.join('; ')}`,
    })
    .toBe(true);
  await expect
    .poll(() => screen.queryByRole('dialog'), { timeout: 15000, message: 'the sheet did not finish sliding out' })
    .toBeNull();
});
