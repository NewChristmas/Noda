import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Edge, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Context, ContextContent, ContextContentFooter, ContextTrigger } from './Context';

const meta = { title: 'AI/Context', tags: ['!dev', '!autodocs'], parameters: smallPhone } satisfies Meta;
export default meta;

const noop = () => {};

/** Parts that add up to more than the window, long names, more than six parts. */
export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Context
        isOpen
        usedTokens={212_000}
        maxTokens={200_000}
        compactAt={160_000}
        onCompact={noop}
        modelId={long.word}
        parts={[
          { name: long.word + long.word, tokens: 120_000 },
          { name: long.label, tokens: 90_000 },
          { name: 'One token', tokens: 1 },
          { name: 'Nothing', tokens: 0 },
          { name: 'Chat', tokens: 1_500 },
          { name: 'Tools', tokens: 400 },
          { name: 'Memory', tokens: 99 },
        ]}
      >
        <ContextTrigger />
        <ContextContent>
          <ContextContentFooter />
        </ContextContent>
      </Context>
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};

/** An empty conversation in a window of unknown size: no mark, and nothing to compact. */
export const EmptyEdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Context isOpen usedTokens={0} maxTokens={0} compactAt={160_000} onCompact={noop} parts={[]}>
        <ContextTrigger />
        <ContextContent />
      </Context>
    </Edge>
  ),
  play: async () => {
    const card = await popupFits('dialog');
    await expect(card.querySelector('[data-context-mark]')).toBeNull();
    await expect(card.querySelector('button')).toBeDisabled();
  },
};

/** Tokens that no part explains are “Other”. */
export const OtherEdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Context isOpen usedTokens={50_000} maxTokens={200_000} parts={[{ name: 'Files', tokens: 30_000 }]}>
        <ContextTrigger />
        <ContextContent />
      </Context>
    </Edge>
  ),
  play: async () => {
    const card = await popupFits('dialog');
    const rows = [...card.querySelectorAll('li')].map((row) => row.textContent);
    await expect(rows).toEqual(['Files 30k 15%', 'Other 20k 10%']);
  },
};
