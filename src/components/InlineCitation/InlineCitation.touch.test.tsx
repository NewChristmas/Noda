import { composeStories } from '@storybook/react-vite';
import { expect, test } from 'vitest';
import { tap } from '../../../.storybook/finger';
import * as stories from './InlineCitation.stories';

const { CitedAnswer } = composeStories(stories);

const card = () => document.querySelector('[role=dialog]');

test('a tap opens the whole quote and highlights the sentence, a tap outside closes it', async () => {
  await CitedAnswer.run();
  const citation = [...document.querySelectorAll('button')].find((b) => b.textContent === 'react.dev');
  if (!citation) throw new Error('No citation');
  await tap(citation);
  await expect.poll(() => card()?.textContent).toContain('without another request');
  await expect.poll(() => document.querySelectorAll('[data-highlighted]').length).toBe(2);
  await tap({ x: 4, y: 4 });
  await expect.poll(card).toBeNull();
  expect(document.querySelectorAll('[data-highlighted]')).toHaveLength(0);
});
