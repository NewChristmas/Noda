import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent, within } from 'storybook/test';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { InlineCitation } from './InlineCitation';

const meta = { title: 'AI/Inline Citation', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const host = `https://${long.word}.example.com`;

export const EdgeCases: Story = {
  play: fits,
  render: () => (
    <Edge>
      <p className="text-p2 text-primary">
        {long.label} <InlineCitation source={{ url: host, title: long.text }} /> and{' '}
        <InlineCitation label={long.text} source={{ url: host, title: long.text }} />
      </p>
      <p className="text-p2 text-primary">
        <InlineCitation label={long.text} source={{ url: host, title: long.text }}>
          {long.text} {long.word}
          {long.word}
        </InlineCitation>
        <InlineCitation source={{ url: 'not an address', title: '', quote: '' }}>{''}</InlineCitation>
      </p>
      <p className="text-p2 text-primary">
        No scheme <InlineCitation source={{ url: 'example.com/brief', title: 'Brief' }} />
      </p>
    </Edge>
  ),
};

export const OpenEdgeCases: Story = {
  parameters: smallPhone,
  play: () => popupFits('dialog').then(() => {}),
  render: () => (
    <InlineCitation
      defaultOpen
      label="Source"
      source={{
        url: `https://${long.word}.${long.word}.example.com`,
        title: long.word + long.word,
        description: `${long.text} ${long.word}${long.word}`,
      }}
    />
  ),
};

/** After a press: a quote longer than a small screen scrolls inside the card. */
export const QuoteEdgeCases: Story = {
  parameters: smallPhone,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'));
    await popupFits('dialog');
  },
  render: () => (
    <InlineCitation
      label="Source"
      source={{
        url: host,
        title: long.word + long.word,
        quote: `${long.word}${long.word} ${`${long.text} `.repeat(12)}`,
      }}
    >
      {long.text}
    </InlineCitation>
  ),
};
