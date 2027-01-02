import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { hold } from '../../../.storybook/finger';
import * as stories from './Context.stories';

const { Playground } = composeStories(stories);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

test('a tap opens the card, and it stays open', async () => {
  await Playground.run();
  await hold(screen.getByRole('button', { name: '8% context' }), 50);
  expect(await screen.findByRole('dialog', { name: 'Context' })).toBeTruthy();
  await wait(600);
  expect(screen.queryByRole('dialog', { name: 'Context' })).toBeTruthy();
});

test('a tap outside closes it', async () => {
  await Playground.run();
  await hold(screen.getByRole('button', { name: '8% context' }), 50);
  await screen.findByRole('dialog', { name: 'Context' });
  await hold(document.body, 50);
  await wait(600);
  expect(screen.queryByRole('dialog', { name: 'Context' })).toBeNull();
});
