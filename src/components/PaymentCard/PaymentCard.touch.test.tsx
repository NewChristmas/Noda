import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { swipe } from '../../../.storybook/finger';
import * as stories from './PaymentCard.stories';

const { Stack } = composeStories(stories);

const current = () => document.querySelector('[aria-current]')?.getAttribute('aria-label');
const front = () => document.querySelector('[role="group"] .absolute:not([inert])')!;

test('swipes sideways change the front card, a swipe down does not', async () => {
  await Stack.run();
  await screen.findByRole('button', { name: 'Card 1' });
  expect(current()).toBe('Card 1');
  await swipe(front(), { y: 100 });
  expect(current()).toBe('Card 1');
  await swipe(front(), { x: -150 });
  await expect.poll(current).toBe('Card 2');
});
