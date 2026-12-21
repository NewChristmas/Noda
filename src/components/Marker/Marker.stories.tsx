import type { Meta, StoryObj } from '@storybook/react-vite';
import { Clock } from 'lucevias';
import { Marker, MarkerContent, MarkerIcon } from './Marker';

const meta = {
  title: 'AI/Marker',
  component: Marker,
  args: { variant: 'separator' },
  argTypes: { variant: { control: 'inline-radio', options: ['default', 'separator', 'border'] } },
  decorators: [
    (Story) => (
      <div className="w-420 p-24">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Marker {...args}>
      <MarkerContent>Today</MarkerContent>
    </Marker>
  ),
} satisfies Meta<typeof Marker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-24">
      <Marker>
        <MarkerContent>default</MarkerContent>
      </Marker>
      <Marker variant="separator">
        <MarkerContent>separator</MarkerContent>
      </Marker>
      <Marker variant="border">
        <MarkerContent>border</MarkerContent>
      </Marker>
    </div>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <Marker variant="separator">
      <MarkerIcon>
        <Clock />
      </MarkerIcon>
      <MarkerContent>Earlier today</MarkerContent>
    </Marker>
  ),
};

export const Link: Story = {
  render: () => (
    <Marker variant="separator">
      <MarkerContent>
        <a href="https://noda.example" onClick={(e) => e.preventDefault()}>
          3 new messages
        </a>
      </MarkerContent>
    </Marker>
  ),
};
