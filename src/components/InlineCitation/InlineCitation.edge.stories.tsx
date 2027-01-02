import type { Meta, StoryObj } from '@storybook/react-vite';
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
