import { composeStories } from '@storybook/react-vite';
import { screen } from 'storybook/test';
import { expect, test } from 'vitest';
import { press, tap } from '../../../.storybook/finger';
import * as stories from './AudioPlayer.stories';
import { getWaveform } from './peaks';

const { WithWaveform } = composeStories(stories);

const slider = () => screen.getByRole('slider', { name: 'Seek Voice message' });
const time = () => slider().getAttribute('aria-valuetext');
const wave = () => (document.querySelector('[aria-hidden] > svg') as SVGElement).getBoundingClientRect();
const at = (part: number) => ({ x: wave().left + wave().width * part, y: wave().top + wave().height / 2 });
const ready = async () => {
  await WithWaveform.run();
  await expect.poll(time).toBe('0:00 of 0:24');
};

test('a tap seeks, a finger along the wave carries the position', async () => {
  await ready();
  await tap(at(0.5));
  await expect.poll(time).toBe('0:12 of 0:24');
  const finger = await press(at(0.25));
  await finger.move([[wave().width / 2, 0]]);
  await finger.lift();
  await expect.poll(time).toBe('0:18 of 0:24');
});

test('a swipe down scrolls the page and leaves the position', async () => {
  await ready();
  await tap(at(0.5));
  await expect.poll(time).toBe('0:12 of 0:24');
  const finger = await press(at(0.9));
  await finger.move([[0, 120]]);
  await finger.lift();
  await expect.poll(time).toBe('0:12 of 0:24');
  // The next touch works as before.
  await tap(at(0.25));
  await expect.poll(time).toBe('0:06 of 0:24');
});

test('getWaveform measures a file and leaves it whole', async () => {
  const file = await (await fetch(WithWaveform.args.src as string)).arrayBuffer();
  const size = file.byteLength;
  expect(await getWaveform(file, 4)).toHaveLength(4);
  expect(file.byteLength).toBe(size);
  await expect(getWaveform(new Blob(['not a sound']))).rejects.toThrow();
});
