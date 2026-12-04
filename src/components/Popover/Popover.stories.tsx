import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import { Popover, PopoverTrigger, type PopoverPlacement } from './Popover';

const meta = {
  title: 'Overlays/Popover',
  component: Popover,
  args: { placement: 'bottom', showArrow: true },
  argTypes: {
    placement: { control: 'inline-radio', options: ['bottom', 'top', 'left', 'right', 'none'] },
    showArrow: { control: 'boolean' },
    offset: { control: 'number' },
  },
  decorators: [(Story) => <div className="flex min-h-320 items-center justify-center p-64"><Story /></div>],
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
} satisfies Meta<typeof Popover>;
export default meta;
type Story = StoryObj<typeof meta>;

const content = (hideHeader?: boolean, hideFooter?: boolean) => (
  <>
    {!hideHeader && <Popover.Header>Cashback 5 %</Popover.Header>}
    <Popover.Body>You get 5 % back on cafés and restaurants until the end of the month.</Popover.Body>
    {!hideFooter && (
      <Popover.Footer>
        <Button slot="close" variant="secondary" size="sm">Later</Button>
        <Button size="sm">Activate</Button>
      </Popover.Footer>
    )}
  </>
);

export const Playground: Story = {
  render: (args) => (
    <PopoverTrigger>
      <Button variant="secondary">Open popover</Button>
      <Popover {...args}>{content()}</Popover>
    </PopoverTrigger>
  ),
};

/** Open on render, for docs and visual tests. */
const open = (placement: PopoverPlacement, hideHeader?: boolean, hideFooter?: boolean): Story => ({
  render: (args) => (
    <PopoverTrigger defaultOpen>
      <Button variant="secondary">Trigger</Button>
      <Popover {...args} placement={placement} aria-label="Cashback">{content(hideHeader, hideFooter)}</Popover>
    </PopoverTrigger>
  ),
});

export const Bottom: Story = open('bottom');
export const Top: Story = open('top');
export const Left: Story = open('left');
export const Right: Story = open('right');
export const NoArrow: Story = open('none');
export const WithoutFooter: Story = open('bottom', false, true);
export const WithoutHeader: Story = open('bottom', true);
