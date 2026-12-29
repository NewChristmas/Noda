import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import { Sheet, SheetTrigger, type SheetDetent, type SheetVariant } from './Sheet';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Overlays/Sheet',
  component: Sheet,
  args: { variant: 'attached', detents: ['medium'], isDraggable: true },
  argTypes: {
    variant: { control: 'inline-radio', options: ['attached', 'inset'] },
    detents: { control: 'check', options: ['fit', 'medium', 'large'] },
    isDraggable: { control: 'boolean' },
    isDismissable: { control: 'boolean' },
  },
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 560 } } },
} satisfies Meta<typeof Sheet>;
export default meta;
type Story = StoryObj<typeof meta>;

const rows = [
  ['Merchant', 'Coffee Lab'],
  ['Amount', '−$4.50'],
  ['Card', '•• 4821'],
  ['Date', '14 March 2026, 09:12'],
  ['Category', 'Cafes and restaurants'],
];

const content = (footer = true) => (
  <>
    <Sheet.Header>Payment details</Sheet.Header>
    <Sheet.Body>
      <dl className="flex flex-col gap-12">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-16">
            <dt>{k}</dt>
            <dd className="text-primary">{v}</dd>
          </div>
        ))}
      </dl>
    </Sheet.Body>
    {footer && (
      <Sheet.Footer>
        <Button slot="close">Download receipt</Button>
      </Sheet.Footer>
    )}
  </>
);

export const Playground: Story = {
  render: (args) => (
    <div className="p-24">
      <SheetTrigger>
        <Button>Payment details</Button>
        <Sheet {...args}>{content()}</Sheet>
      </SheetTrigger>
    </div>
  ),
};

const open = (
  variant: SheetVariant,
  detents: SheetDetent[],
  extra: Partial<Story['args']> = {},
  footer = true,
): Story => ({
  render: (args) => (
    <div className="p-24">
      <SheetTrigger defaultOpen>
        <Button>Payment details</Button>
        <Sheet {...args} variant={variant} detents={detents} {...extra}>
          {content(footer)}
        </Sheet>
      </SheetTrigger>
    </div>
  ),
});

export const AttachedMedium: Story = open('attached', ['medium']);
/** Shorter frame for the docs Hero. */
export const Preview: Story = {
  ...AttachedMedium,
  parameters: { docs: { story: { inline: false, iframeHeight: 380 } } },
};
export const AttachedLarge: Story = open('attached', ['large']);
export const InsetMedium: Story = open('inset', ['medium']);
export const InsetLarge: Story = open('inset', ['large']);
export const AttachedFit: Story = open('attached', ['fit']);
export const InsetFit: Story = open('inset', ['fit']);
export const MediumAndLarge: Story = open('attached', ['medium', 'large']);
export const WithoutHandle: Story = open('attached', ['medium'], { isDraggable: false });
export const WithoutFooter: Story = open('attached', ['medium'], {}, false);

/** Two buttons in the footer: 8 px apart. */
export const TwoActions: Story = {
  render: (args) => (
    <Sheet {...args} detents={['fit']} isOpen>
      <Sheet.Header>Payment details</Sheet.Header>
      <Sheet.Footer>
        <Button>Repeat</Button>
        <Button variant="secondary">Download receipt</Button>
      </Sheet.Footer>
    </Sheet>
  ),
};

export const SheetInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Payment details' }));
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};
