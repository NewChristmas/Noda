import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Avatar } from '../Avatar/Avatar';
import { ListItem, List } from './ListItem';

const meta = { title: 'Data Display/List Item', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <List aria-label="Long texts">
        <ListItem
          lines={2}
          title={long.label}
          description={long.text}
          endContent="−1 234 567 890,00 ₽"
          startContent={<Avatar name="A B" size={40} />}
        />
        <ListItem lines={3} title={long.word} description={long.text} />
        <ListItem lines={1} title={long.text} endContent="0 ₽" />
      </List>
    </Edge>
  ),
};
