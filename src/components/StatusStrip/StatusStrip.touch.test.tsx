import { composeStories } from '@storybook/react-vite';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { press } from '../../../.storybook/finger';
import * as stories from './StatusStrip.stories';

const { Playground } = composeStories(stories);

const bars = () => [...document.querySelectorAll<HTMLElement>('[data-status]')];
const slider = () => document.querySelector<HTMLInputElement>('input[type=range]')!;
const tooltip = () => document.querySelector('[role=tooltip]')?.textContent ?? '';
const middle = (el: Element) => {
  const { left, width } = el.getBoundingClientRect();
  return left + width / 2;
};

test('a finger slides along the bars, and the last one stays in view', async () => {
  await Playground.run();
  const finger = await press(bars()[2]);
  await expect.poll(tooltip).toContain('December 5');
  await finger.move([[middle(bars()[10]) - middle(bars()[2]), 0]]);
  await expect.poll(tooltip).toContain('December 13');
  await finger.lift();
  expect(slider()).toHaveFocus();
  expect(tooltip()).toContain('December 13');
});

test('a swipe up or down belongs to the page', async () => {
  await Playground.run();
  const finger = await press(bars()[2]);
  await finger.cancel();
  await expect.poll(tooltip).toBe('');
});

test('the arrow keys go from bar to bar', async () => {
  await Playground.run();
  await userEvent.keyboard('{Tab}');
  await expect.poll(tooltip).toContain('January 1');
  await userEvent.keyboard('{Home}');
  await expect.poll(tooltip).toContain('December 3');
  await userEvent.keyboard('{ArrowRight}');
  await expect.poll(tooltip).toContain('December 4');
  await userEvent.keyboard('{Escape}');
  await expect.poll(tooltip).toBe('');
  await userEvent.keyboard('{ArrowRight}');
  await expect.poll(tooltip).toContain('December 5');
});
