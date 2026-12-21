import type { Meta, StoryObj } from '@storybook/react-vite';
import { Slider, type SliderProps } from './Slider';
import { expect, fn, userEvent, within } from 'storybook/test';

type Args = SliderProps & { showOutput?: boolean; showSteps?: boolean; showMarks?: boolean };

const meta = {
  title: 'Forms/Slider',
  component: Slider,
  args: {
    label: 'Volume',
    size: 'md',
    orientation: 'horizontal',
    defaultValue: 40,
    minValue: 0,
    maxValue: 100,
    step: 1,
    isDisabled: false,
    showOutput: true,
    showSteps: false,
    showMarks: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    defaultValue: { control: 'object', description: 'A number for a single slider, `[min, max]` for a range.' },
    showOutput: { control: 'boolean', description: 'Renders `<Slider.Output />`.' },
    showSteps: { control: 'boolean', description: 'Renders `<Slider.Steps />`.' },
    showMarks: { control: 'boolean', description: 'Renders `<Slider.Marks />`.' },
  },
  render: ({ showOutput, showSteps, showMarks, ...args }: Args) => (
    <div className={args.orientation === 'vertical' ? 'h-240' : 'w-320'}>
      <Slider {...args}>
        {showOutput && <Slider.Output />}
        {showSteps && <Slider.Steps />}
        {showMarks && <Slider.Marks />}
      </Slider>
    </div>
  ),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Range: Story = { args: { label: 'Price', defaultValue: [20, 80] } };
export const StepsAndMarks: Story = { args: { step: 10, showSteps: true, showMarks: true } };
export const RangeStepsAndMarks: Story = {
  args: { label: 'Price', defaultValue: [20, 80], step: 10, showSteps: true, showMarks: true },
};
export const Vertical: Story = { args: { orientation: 'vertical', step: 10, showSteps: true, showMarks: true } };
export const Small: Story = { args: { size: 'sm', defaultValue: [20, 80] } };
export const Disabled: Story = { args: { isDisabled: true, showMarks: true } };
export const Formatted: Story = {
  args: {
    label: 'Budget',
    defaultValue: [200, 800],
    minValue: 0,
    maxValue: 1000,
    step: 50,
    formatOptions: { style: 'currency', currency: 'USD', maximumFractionDigits: 0 },
  },
};

export const SliderInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const thumb = within(canvasElement).getByRole('slider');
    await expect(thumb).toHaveValue('40');
    await userEvent.click(thumb);
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(thumb).toHaveValue('42');
    await expect(args.onChange).toHaveBeenLastCalledWith(42);
    await userEvent.keyboard('{End}');
    await expect(thumb).toHaveValue('100');
  },
};
