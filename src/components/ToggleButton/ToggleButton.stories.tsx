import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Tooltip, TooltipTrigger } from 'react-aria-components';
import { Heart, TextB, TextItalic, TextUnderline } from 'lucevias';
import { ToggleButton } from './ToggleButton';
import { ToggleButtonGroup } from './ToggleButtonGroup';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Buttons/Toggle Button',
  component: ToggleButton,
  args: {
    children: 'Grid view',
    variant: 'outline',
    size: 'md',
    isSelected: undefined,
    isDisabled: false,
    isIconOnly: false,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'ghost'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isSelected: { control: 'boolean' },
    isDisabled: { control: 'boolean' },
    isIconOnly: { control: 'boolean' },
  },
} satisfies Meta<typeof ToggleButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-[repeat(4,auto)] items-center justify-start gap-16">
      {(['outline', 'ghost'] as const).flatMap((variant) =>
        (['sm', 'md', 'lg'] as const).flatMap((size) => [
          <ToggleButton key={`${variant + size}off`} variant={variant} size={size}>
            Grid view
          </ToggleButton>,
          <ToggleButton key={`${variant + size}on`} variant={variant} size={size} defaultSelected>
            Grid view
          </ToggleButton>,
          <ToggleButton key={`${variant + size}dis`} variant={variant} size={size} isDisabled>
            Grid view
          </ToggleButton>,
          <ToggleButton key={`${variant + size}icon`} variant={variant} size={size} isIconOnly aria-label="Favorite">
            <Heart aria-hidden />
          </ToggleButton>,
        ]),
      )}
    </div>
  ),
};

export const WithIcon: Story = {
  args: {
    children: (
      <>
        <Heart aria-hidden />
        Favorite
      </>
    ),
  },
};
export const Selected: Story = { args: { isSelected: true } };
export const Disabled: Story = { args: { isDisabled: true } };

export const IconOnlyWithTooltip: Story = {
  render: () => (
    <TooltipTrigger>
      <ToggleButton isIconOnly aria-label="Favorite">
        <Heart aria-hidden />
      </ToggleButton>
      <Tooltip className="rounded-8 bg-inverse px-8 py-4 text-c2 text-inverse">Favorite</Tooltip>
    </TooltipTrigger>
  ),
};

export const GroupSingle: Story = {
  render: () => (
    <ToggleButtonGroup aria-label="Range" selectionMode="single" defaultSelectedKeys={['week']} disallowEmptySelection>
      <ToggleButton id="day">Day</ToggleButton>
      <ToggleButton id="week">Week</ToggleButton>
      <ToggleButton id="month">Month</ToggleButton>
    </ToggleButtonGroup>
  ),
};

export const GroupMultipleSpaced: Story = {
  render: () => (
    <ToggleButtonGroup
      aria-label="Text formatting"
      selectionMode="multiple"
      isAttached={false}
      defaultSelectedKeys={['bold']}
    >
      <ToggleButton id="bold" isIconOnly aria-label="Bold">
        <TextB aria-hidden />
      </ToggleButton>
      <ToggleButton id="italic" isIconOnly aria-label="Italic">
        <TextItalic aria-hidden />
      </ToggleButton>
      <ToggleButton id="underline" isIconOnly aria-label="Underline">
        <TextUnderline aria-hidden />
      </ToggleButton>
    </ToggleButtonGroup>
  ),
};

export const GroupVertical: Story = {
  render: () => (
    <ToggleButtonGroup aria-label="Range" orientation="vertical" selectionMode="single" defaultSelectedKeys={['day']}>
      <ToggleButton id="day">Day</ToggleButton>
      <ToggleButton id="week">Week</ToggleButton>
    </ToggleButtonGroup>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [on, setOn] = useState(false);
    return (
      <ToggleButton isSelected={on} onChange={setOn}>
        {on ? 'On' : 'Off'}
      </ToggleButton>
    );
  },
};

export const ToggleButtonInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Grid view' });
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-pressed', 'false');
  },
};
