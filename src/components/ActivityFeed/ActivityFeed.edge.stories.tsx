import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell } from 'lucevias';
import { userEvent, within } from 'storybook/test';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { ActivityFeed, ActivityFeedGroup, ActivityFeedItem } from './ActivityFeed';
import { ActivityFeedUndo } from './ActivityFeedUndo';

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
      <ActivityFeed aria-label="Changes" size="sm">
        <ActivityFeedItem action="No changes" changes={[]} />
        <ActivityFeedItem action="No label" changes={[{ before: long.text, after: long.word + long.word }, {}]} />
        <ActivityFeedItem
          actor={long.word}
          action={long.text}
          changes={[
            { label: long.word + long.word, before: long.word + long.word, after: long.text },
            { label: 'Total', before: 0, after: 1 },
          ]}
          isUndone
        >
          <ActivityFeedUndo onRedo={() => {}} isPending />
        </ActivityFeedItem>
        <ActivityFeedItem action="Blocked" time="Now">
          <ActivityFeedUndo blocked={long.text + long.word} />
        </ActivityFeedItem>
      </ActivityFeed>
    </Edge>
  ),
};

export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <ActivityFeed aria-label="Changes">
        <ActivityFeedItem action="Moved the payment">
          <ActivityFeedUndo
            title={long.word + long.word}
            alsoUndone={Array.from({ length: 12 }, () => long.label)}
            notUndone={[long.word + long.word, long.text]}
          />
        </ActivityFeedItem>
      </ActivityFeed>
    </Edge>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Undo' }));
    await popupFits('dialog');
  },
};
