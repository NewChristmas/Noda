import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { press, swipe, tap } from '../../../.storybook/finger';
import { opened } from '../../../.storybook/opened';
import * as stories from './PromptInput.stories';

const { WithQueue } = composeStories(stories);

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const DRAFT = 'Then draft a reply to the team';
const SUMMARY = 'Summarize the open questions';
const queue = () => screen.getAllByRole('listitem').map((li) => li.textContent);
const handle = (prompt: string) => screen.getByRole('button', { name: `Move ${prompt}` });
const item = (name: string) => screen.findByRole('menuitem', { name });

test('dragging the handle moves the prompt and does not open the menu', async () => {
  await WithQueue.run();
  await swipe(handle(DRAFT), { y: 44 });
  await expect.poll(queue).toEqual([SUMMARY, DRAFT]);
  await wait(300);
  expect(screen.queryByRole('menu')).toBeNull();
});

test('holding the handle again right after a drag does not open the menu', async () => {
  await WithQueue.run();
  const finger = await press(handle(DRAFT));
  await finger.move([[0, 44]]);
  await finger.again();
  await wait(150); // The press of the first drag comes up to 80 ms after it.
  const menu = screen.queryByRole('menu');
  await finger.cancel();
  expect(menu).toBeNull();
});

test('a tap on the handle opens a menu that moves the prompt', async () => {
  await WithQueue.run();
  await tap(handle(DRAFT));
  expect((await item('Move up')).getAttribute('aria-disabled')).toBe('true');
  await opened('menu');
  await tap(await item('Move down'));
  await expect.poll(queue).toEqual([SUMMARY, DRAFT]);
  await expect.poll(() => screen.queryByRole('menu')).toBeNull();
});

test('a screen reader moves the prompt, hears its place and stays on the handle', async () => {
  await WithQueue.run();
  handle(SUMMARY).click(); // no pointer events, as VoiceOver does
  await opened('menu');
  (await item('Move up')).click();
  const said = await screen.findByText('Moved to position 1 of 2');
  expect(said.closest('[aria-hidden=true], [inert]')).toBeNull();
  await expect.poll(() => screen.queryByRole('menu')).toBeNull();
  expect(queue()).toEqual([SUMMARY, DRAFT]);
  await expect.poll(() => document.activeElement).toBe(handle(SUMMARY));
});
