import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell } from 'lucevias';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { ActivityFeed, ActivityFeedGroup, ActivityFeedItem } from './ActivityFeed';

const meta = { title: 'Data Display/Activity Feed', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ActivityFeed aria-label="Empty" />
      <ActivityFeed aria-label="Only the text">
        <ActivityFeedItem action="Signed in" />
      </ActivityFeed>
      <ActivityFeed aria-label="Long" variant="connected">
        <ActivityFeedItem
          avatar={<Avatar name="Maria Sokolova" />}
          icon={<Bell weight="fill" />}
          actor={long.word + long.word}
          action={long.text}
          time={long.label}
          description={long.text + long.text}
          isUnread
          onPress={() => {}}
        >
          <Button size="sm">Accept the invitation</Button>
          <Button size="sm" variant="secondary">
            Decline the invitation
          </Button>
        </ActivityFeedItem>
        <ActivityFeedItem
          icon={<Bell />}
          action={long.word + long.word}
          time="Now"
          href="https://nodaui.com"
          isUnread
        />
      </ActivityFeed>
      <ActivityFeed aria-label="Long, small" size="sm" variant="connected">
        <ActivityFeedGroup title={long.label}>
          <ActivityFeedItem
            avatar={<Avatar name="Maria Sokolova" size={32} />}
            icon={<Bell weight="fill" />}
            color="danger"
            action={long.text}
            time="Now"
            isUnread
          />
          <ActivityFeedItem icon={<Bell />} color="danger" action="Last" time="Now" />
        </ActivityFeedGroup>
      </ActivityFeed>
    </Edge>
  ),
};
