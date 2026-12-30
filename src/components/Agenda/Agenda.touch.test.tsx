import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { opened } from '../../../.storybook/opened';
import * as stories from './Agenda.stories';

const { AddingEvents, KeyboardEditing, Month, DragAndDrop } = composeStories(stories);

const move = (title: string) => screen.getAllByRole('button', { name: `Move ${title}` })[0];
const item = (name: string) => screen.findByRole('menuitem', { name });
const said = () => screen.getByRole('status');
const close = async () => {
  await opened('menu');
  screen.getAllByRole('button', { name: 'Dismiss' })[0].click();
  await expect.poll(() => screen.queryByRole('menu')).toBeNull();
};

// `click()` sends no pointer events, as VoiceOver does.
test('a screen reader moves an event several steps in one menu', async () => {
  await KeyboardEditing.run();
  const button = move('Sprint planning');
  button.click();
  (await item('15 minutes later')).click();
  await expect.poll(() => said().textContent).toMatch(/Sprint planning, 11:15\sAM to 1:15\sPM, Wednesday, May 13/);
  expect(said().closest('[aria-hidden=true], [inert]')).toBeNull();
  (await item('1 hour later')).click();
  await expect.poll(() => said().textContent).toMatch(/12:15\sPM to 2:15\sPM/);
  (await item('15 minutes shorter')).click();
  await expect.poll(() => said().textContent).toMatch(/12:15\sPM to 2:00\sPM/);
  await close();
  await expect.poll(() => document.activeElement).toBe(button);
});

test('the view follows an event that leaves it, and so does the focus', async () => {
  await KeyboardEditing.run();
  move('Sprint planning').click();
  (await item('1 day later')).click();
  await screen.findByRole('heading', { name: 'Thu, May 14' });
  await close();
  await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Move Sprint planning');
});

test('the focus follows an event to another day of the week', async () => {
  await DragAndDrop.run();
  move('Sprint planning').click();
  (await item('1 day later')).click();
  await expect.poll(() => said().textContent).toMatch(/Thursday, May 14/);
  await close();
  await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Move Sprint planning');
});

test('the shortest event can not get shorter', async () => {
  await DragAndDrop.run();
  move('Standup').click();
  await opened('menu');
  (await item('15 minutes shorter')).click();
  await expect.poll(() => said().textContent).toMatch(/9:00\sAM to 9:15\sAM/);
  (await item('15 minutes shorter')).click();
  await expect.poll(() => said().textContent).toBe('The event can’t be shorter');
  expect(screen.getByRole('menu').contains(document.activeElement)).toBe(true);
});

test('pressing the move button does not add an event', async () => {
  await AddingEvents.run();
  const count = () => document.querySelectorAll('[data-agenda-event]').length;
  const before = count();
  // TalkBack does send a touch before the click.
  const touch = { bubbles: true, button: 0, pointerId: 9, pointerType: 'touch', width: 1, height: 1 };
  move('Sprint planning').dispatchEvent(new PointerEvent('pointerdown', touch));
  move('Sprint planning').dispatchEvent(new PointerEvent('pointerup', touch));
  move('Sprint planning').click();
  await item('15 minutes later');
  expect(count()).toBe(before);
});

test('an agenda that can not be edited has no move buttons', async () => {
  await Month.run();
  expect(document.querySelector('[data-agenda-move]')).toBeNull();
});
