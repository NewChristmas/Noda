import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorPicker } from './ColorPicker';

const meta = {
  title: 'Color/Color Picker',
  component: ColorPicker,
  args: {
    label: 'Brand color',
    defaultValue: '#0A6CD6',
    size: 'md',
    isDisabled: false,
    showAlpha: true,
    isInvalid: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
    swatches: { control: 'object' },
  },
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
  decorators: [
    (Story) => (
      <div className="min-h-440">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ColorPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
export const OpenSmall: Story = { args: { defaultOpen: true, size: 'sm' } };
export const OpenLarge: Story = { args: { defaultOpen: true, size: 'lg' } };
export const WithoutOpacity: Story = { args: { defaultOpen: true, showAlpha: false } };
export const WithoutPresets: Story = { args: { defaultOpen: true, swatches: false } };
export const Disabled: Story = { args: { isDisabled: true } };
