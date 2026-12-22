import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { TagGroup, Tag } from './TagGroup';

const meta = { title: 'Selection/Tag Group', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <TagGroup label={long.label} description={long.text} onRemove={() => {}}>
        <Tag id="a">{long.label}</Tag>
        <Tag id="b">
          {long.word}
          {long.word}
        </Tag>
        <Tag id="c">A</Tag>
      </TagGroup>
    </Edge>
  ),
};
