import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions, type BubbleVariant } from './Bubble';
import { EmojiReactionButton } from '../EmojiReactionButton/EmojiReactionButton';

const variants: BubbleVariant[] = ['default', 'secondary', 'muted', 'tinted', 'outline', 'ghost', 'destructive'];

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
      <BubbleContent>Message text goes here.</BubbleContent>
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
          <BubbleContent>{v === 'ghost' ? 'ghost: no fill, no padding, full width' : `Bubble ${v}`}</BubbleContent>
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
        <BubbleContent>First message.</BubbleContent>
      </Bubble>
      <Bubble variant="secondary">
        <BubbleContent>Second message in the same group.</BubbleContent>
      </Bubble>
      <Bubble variant="secondary">
        <BubbleContent>Third one.</BubbleContent>
      </Bubble>
    </BubbleGroup>
  ),
};

export const LinksAndButtons: Story = {
  render: () => (
    <div className="flex flex-col gap-12">
      <Bubble variant="muted">
        <BubbleContent render={<button type="button" />}>Click here</BubbleContent>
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
        <BubbleContent>Reactions below, at the end.</BubbleContent>
        <BubbleReactions role="img" aria-label="Reactions: thumbs up, fire, and 8 more">
          <span>👍</span>
          <span>🔥</span>
          <span>+8</span>
        </BubbleReactions>
      </Bubble>
      <Bubble variant="secondary" align="end">
        <BubbleContent>Reactions on top, at the start.</BubbleContent>
        <BubbleReactions side="top" align="start">
          <span>❤️</span>
        </BubbleReactions>
      </Bubble>
      <Bubble variant="muted">
        <BubbleContent>Interactive reactions.</BubbleContent>
        <BubbleReactions>
          <EmojiReactionButton size="sm" emoji="👍" count={3} aria-label="Thumbs up" />
        </BubbleReactions>
      </Bubble>
    </div>
  ),
};
