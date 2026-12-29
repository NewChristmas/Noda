import { composeStories } from '@storybook/react-vite';
import { screen, within } from 'storybook/test';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { tap } from '../../../.storybook/finger';
import * as stories from './Form.stories';

const { Playground } = composeStories(stories);

// A click made by a script runs all listeners in one go; a real one lets promises run between the fields.
// The summary once listed only the last field because of that, and the story tests could not see it.
test('a real tap on the button lists every field, and a tap on a line goes to it', async () => {
  await Playground.run();
  const submit = screen.getByRole('button', { name: 'Open account' });
  submit.scrollIntoView();
  await tap(submit);
  const summary = await screen.findByRole('alert');
  expect(within(summary).getAllByRole('listitem')).toHaveLength(2);
  await expect.poll(() => document.activeElement).toBe(summary);

  await tap(within(summary).getByRole('link', { name: 'Email' }));
  await expect.poll(() => document.activeElement).toBe(screen.getByRole('textbox', { name: /Email/ }));
});

test('one click submits, though the error of the last field goes away and the button moves from under the pointer', async () => {
  await Playground.run();
  const submit = screen.getByRole('button', { name: 'Open account' });
  await userEvent.click(submit);
  const summary = await screen.findByRole('alert');
  // Typed, not filled in: the field reports the change when it loses the focus, that is while the button is pressed.
  await userEvent.type(screen.getByRole('textbox', { name: /Email/ }), 'aleksey@example.com');
  await expect.poll(() => within(summary).getAllByRole('listitem')).toHaveLength(1);
  // The second attempt fails on the checkbox alone and puts the focus back on the summary.
  await userEvent.click(submit);
  await expect.poll(() => document.activeElement).toBe(summary);
});
