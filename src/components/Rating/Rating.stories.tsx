import type { Meta, StoryObj } from '@storybook/react-vite';
import { Rating, type RatingIcon, type RatingSize } from './Rating';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Forms/Rating',
  component: Rating,
  args: {
    defaultValue: 4,
    size: 'md',
    icon: 'star',
    showValue: false,
    isDisabled: false,
    isReadOnly: false,
    'aria-label': 'Rating',
  },
  argTypes: {
    value: { control: { type: 'number', min: 0, max: 5, step: 0.5 } },
    defaultValue: { control: { type: 'number', min: 0, max: 5, step: 0.5 } },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    icon: { control: 'inline-radio', options: ['star', 'heart'] },
    count: { control: 'number' },
  },
} satisfies Meta<typeof Rating>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Review: Story = {
  args: { isReadOnly: true, defaultValue: 4.5, showValue: true, count: 128, 'aria-label': undefined },
};
export const Interactive: Story = { args: { label: 'How was it?', defaultValue: 0, 'aria-label': undefined } };
export const Hearts: Story = { args: { icon: 'heart', isReadOnly: true, defaultValue: 3.5, showValue: true } };
export const Disabled: Story = { args: { isDisabled: true } };

export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      {(['sm', 'md', 'lg'] as RatingSize[]).flatMap((size) =>
        (['star', 'heart'] as RatingIcon[]).map((icon) => (
          <Rating key={size + icon} size={size} icon={icon} isReadOnly defaultValue={3.5} showValue count={128} />
        )),
      )}
    </div>
  ),
};

export const RatingInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('radio', { name: '4 stars' })).toBeChecked();
    await userEvent.click(c.getByRole('radio', { name: '2 stars' }));
    await expect(c.getByRole('radio', { name: '2 stars' })).toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(2);
  },
};

export const RatingReadOnlyInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { isReadOnly: true, defaultValue: 3 },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByRole('radio')).toBeNull();
    await expect(c.getByRole('img')).toBeInTheDocument();
  },
};
