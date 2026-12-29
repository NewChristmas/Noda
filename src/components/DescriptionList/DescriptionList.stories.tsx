import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Badge } from '../Badge/Badge';
import { Section } from '../SectionHeader/SectionHeader';
import { DescriptionList } from './DescriptionList';

const meta = {
  title: 'Data Display/Description List',
  component: DescriptionList,
  subcomponents: { 'DescriptionList.Item': DescriptionList.Item },
  args: { orientation: 'horizontal', align: 'end', showDividers: false },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    align: { control: 'inline-radio', options: ['start', 'end'] },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-[400px] max-w-[calc(100vw-32px)]">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <DescriptionList {...args}>
      <DescriptionList.Item label="Recipient">Aleksey Kolesnikov</DescriptionList.Item>
      <DescriptionList.Item label="Date">December 23, 9:41</DescriptionList.Item>
      <DescriptionList.Item label="Status">
        <Badge size="sm" color="success">
          Completed
        </Badge>
      </DescriptionList.Item>
      <DescriptionList.Item label="Fee">$0.00</DescriptionList.Item>
      <DescriptionList.Item label="Total" isEmphasized>
        $1,250.00
      </DescriptionList.Item>
    </DescriptionList>
  ),
} satisfies Meta<typeof DescriptionList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithDividers: Story = { args: { showDividers: true } };

export const AlignStart: Story = { args: { align: 'start' } };

export const Copyable: Story = {
  render: (args) => (
    <Section title="Account details">
      <DescriptionList {...args}>
        <DescriptionList.Item label="Account holder">Aleksey Kolesnikov</DescriptionList.Item>
        <DescriptionList.Item label="IBAN" copyText="DE89370400440532013000">
          DE89 3704 0044 0532 0130 00
        </DescriptionList.Item>
        <DescriptionList.Item label="BIC" copyText="COBADEFFXXX">
          COBADEFFXXX
        </DescriptionList.Item>
      </DescriptionList>
    </Section>
  ),
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <DescriptionList {...args}>
      <DescriptionList.Item label="Delivery address">
        14 Riverside Avenue, apartment 7, Berlin 10115
      </DescriptionList.Item>
      <DescriptionList.Item label="Message">
        Leave the parcel with the neighbours if nobody is home
      </DescriptionList.Item>
    </DescriptionList>
  ),
};

export const CopyInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: Copyable.args,
  render: Copyable.render,
  play: async ({ canvasElement }) => {
    const writeText = fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Copy: IBAN' }));
    // The text without the spaces that are only for reading.
    await expect(writeText).toHaveBeenCalledWith('DE89370400440532013000');
    await expect(await canvas.findByText('Copied')).toBeInTheDocument();
  },
};
