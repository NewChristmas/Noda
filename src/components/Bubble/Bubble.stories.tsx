import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions, type BubbleVariant } from './Bubble';
import { EmojiReactionButton } from '../EmojiReactionButton/EmojiReactionButton';

const variants: BubbleVariant[] = ['default', 'secondary', 'muted', 'tinted', 'outline', 'ghost', 'destructive'];

const texts: Record<BubbleVariant, string> = {
  default: 'Where is my new card?',
  secondary: 'It is on the way. The courier comes on Friday, from 10:00 to 14:00.',
  muted: 'Maria joined the chat.',
  tinted: 'Can we make it Saturday?',
  outline: 'Choose a time: Saturday morning or Saturday evening.',
  ghost: 'Done. The courier will come on Saturday, from 10:00 to 12:00, and will call you an hour before.',
  destructive: 'The message was not sent. Check the connection.',
};

const meta = {
  title: 'AI/Bubble',
  component: Bubble,
  args: { variant: 'default', align: 'start' },
  argTypes: {
    variant: { control: 'select', options: variants },
    align: { control: 'inline-radio', options: ['start', 'end'] },
  },
  decorators: [
    (Story) => (
      <div className="flex w-420 flex-col p-24">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Bubble {...args}>
      <BubbleContent>Your card is ready. You can pick it up today.</BubbleContent>
    </Bubble>
  ),
} satisfies Meta<typeof Bubble>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-12">
      {variants.map((v) => (
        <Bubble key={v} variant={v}>
          <BubbleContent>{texts[v]}</BubbleContent>
        </Bubble>
      ))}
    </div>
  ),
};

export const Alignment: Story = {
  render: () => (
    <div className="flex flex-col gap-12">
      <Bubble variant="secondary" align="start">
        <BubbleContent>How do I reset my password?</BubbleContent>
      </Bubble>
      <Bubble align="end">
        <BubbleContent>Open Settings, then Security, and choose Reset password.</BubbleContent>
      </Bubble>
    </div>
  ),
};

export const Group: Story = {
  render: () => (
    <BubbleGroup>
      <Bubble variant="secondary">
        <BubbleContent>Hi! The transfer has not arrived yet.</BubbleContent>
      </Bubble>
      <Bubble variant="secondary">
        <BubbleContent>I sent it yesterday at 18:40.</BubbleContent>
      </Bubble>
      <Bubble variant="secondary">
        <BubbleContent>Can you check, please?</BubbleContent>
      </Bubble>
    </BubbleGroup>
  ),
};

export const LinksAndButtons: Story = {
  render: () => (
    <div className="flex flex-col gap-12">
      <Bubble variant="muted">
        <BubbleContent render={<button type="button" />}>Show my last payments</BubbleContent>
      </Bubble>
      <Bubble variant="outline">
        <BubbleContent render={<a href="https://noda.example" onClick={(e) => e.preventDefault()} />}>
          Open the report
        </BubbleContent>
      </Bubble>
    </div>
  ),
};

export const Reactions: Story = {
  render: () => (
    <div className="flex flex-col gap-48">
      <Bubble variant="secondary">
        <BubbleContent>We hit the savings goal a month early!</BubbleContent>
        <BubbleReactions role="img" aria-label="Reactions: thumbs up, fire, and 8 more">
          <span>👍</span>
          <span>🔥</span>
          <span>+8</span>
        </BubbleReactions>
      </Bubble>
      <Bubble variant="secondary" align="end">
        <BubbleContent>Dinner is on me on Friday.</BubbleContent>
        <BubbleReactions side="top" align="start">
          <span>❤️</span>
        </BubbleReactions>
      </Bubble>
      <Bubble variant="muted">
        <BubbleContent>The new card design is live.</BubbleContent>
        <BubbleReactions>
          <EmojiReactionButton size="sm" emoji="👍" count={3} aria-label="Thumbs up" />
        </BubbleReactions>
      </Bubble>
    </div>
  ),
};
