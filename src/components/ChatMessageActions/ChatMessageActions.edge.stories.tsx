import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { MenuItem } from '../Menu/Menu';
import { ChatMessageActions } from './ChatMessageActions';

const meta = { title: 'AI/Chat Message Actions', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ChatMessageActions moreItems={<MenuItem id="report">Report</MenuItem>}>
        <Button variant="ghost" size="sm">
          Translate
        </Button>
        <Button variant="ghost" size="sm">
          {long.label}
        </Button>
      </ChatMessageActions>
      <ChatMessageActions variant="minimal" showRetry={false} />
    </Edge>
  ),
};
