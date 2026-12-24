import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { swipe, tap } from '../../../.storybook/finger';
import * as stories from './PageDots.stories';

const { Playground } = composeStories(stories);

const dot = (page: number) => screen.getByRole('button', { name: `Page ${page}` });
const middle = (el: Element) => el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2;
const current = () => document.querySelector('[aria-current]')?.getAttribute('aria-label');

test('a tap picks a page, a finger along the row goes through them', async () => {
  await Playground.run();
  await tap(dot(2));
  await expect.poll(current).toBe('Page 2');
  // The dots stand still again: while the last pill closes, the dots after it are further right.
  await expect.poll(() => dot(1).style.width).toBe(dot(3).style.width);
  await swipe(dot(2), { x: middle(dot(4)) - middle(dot(2)) });
  await expect.poll(current).toBe('Page 4');
});
