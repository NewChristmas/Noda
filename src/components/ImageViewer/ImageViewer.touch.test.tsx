import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { press, swipe, tap } from '../../../.storybook/finger';
import * as stories from './ImageViewer.stories';

const { Playground } = composeStories(stories);

const photo = () => screen.getByRole('img', { name: /Mountain lake/ });
const scale = () => new DOMMatrix(getComputedStyle(photo()).transform).a;
const open = async () => {
  await Playground.run();
  await screen.findByRole('dialog', { name: /Photo 3 of/ });
  await expect.poll(() => photo().getBoundingClientRect().height).toBeGreaterThan(100);
};

test('swipes move between photos, a short one does not', async () => {
  await open();
  await swipe(photo(), { x: -30 });
  expect(screen.getByRole('dialog', { name: /Photo 3 of/ })).toBeTruthy();
  await swipe(photo(), { x: -120 });
  await screen.findByRole('dialog', { name: /Photo 4 of/ });
  await swipe(photo(), { x: 120 });
  await screen.findByRole('dialog', { name: /Photo 3 of/ });
});

test('a double tap zooms in and out', async () => {
  await open();
  await tap(photo());
  await tap(photo());
  await expect.poll(scale).toBe(2.5);
  await tap(photo());
  await tap(photo());
  await expect.poll(scale).toBe(1);
});

test('two fingers zoom', async () => {
  await open();
  const { left, top, width, height } = photo().getBoundingClientRect();
  const y = top + height / 2;
  const fingers = await press({ x: left + width / 2 - 40, y }, { x: left + width / 2 + 40, y });
  await fingers.move([
    [-40, 0],
    [40, 0],
  ]);
  await fingers.lift();
  await expect.poll(scale).toBeCloseTo(2, 1);
});

test('a screen reader on a phone has buttons for the swipes', async () => {
  await open();
  screen.getByRole('button', { name: 'Next photo' }).click();
  await screen.findByRole('dialog', { name: /Photo 4 of/ });
  screen.getByRole('button', { name: 'Previous photo' }).click();
  await screen.findByRole('dialog', { name: /Photo 3 of/ });
});
