import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, AccordionItem } from './Accordion';
import { Clock } from 'lucevias';
import { expect, userEvent, within } from 'storybook/test';

const icon = <Clock aria-hidden />;

const body = 'You get money back for every card payment. Cashback is paid on the 5th day of the next month.';
const titles = ['How does cashback work?', 'Can I change my limits?', 'Where do I see statements?'];

const meta = {
  title: 'Data Display/Accordion',
  component: Accordion,
  args: { variant: 'plain', size: 'md', allowsMultipleExpanded: false, isDisabled: false, defaultExpandedKeys: ['0'] },
  argTypes: {
    variant: { control: 'inline-radio', options: ['plain', 'card', 'bordered'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
  },
  decorators: [
    (Story) => (
      <div className="w-400 p-24">
        <Story />
      </div>
    ),
  ],
  render: ({ ...args }) => (
    <Accordion {...args}>
      {titles.map((t, i) => (
        <AccordionItem key={i} id={String(i)} title={t} subtitle="Rates, limits and payout dates" startContent={icon}>
          {body}
        </AccordionItem>
      ))}
    </Accordion>
  ),
} satisfies Meta<typeof Accordion>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Variants: Story = {
  decorators: [
    (Story) => (
      <div className="w-400 p-24">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <div className="flex flex-col gap-24">
      {(['plain', 'bordered', 'card'] as const).map((variant) => (
        <Accordion key={variant} {...args} variant={variant}>
          {titles.slice(0, 2).map((t, i) => (
            <AccordionItem key={i} id={String(i)} title={`${t} (${variant})`}>
              {body}
            </AccordionItem>
          ))}
        </Accordion>
      ))}
    </div>
  ),
};
export const Plain: Story = { args: { variant: 'plain' } };
export const Card: Story = { args: { variant: 'card' } };
export const Bordered: Story = { args: { variant: 'bordered' } };
export const Small: Story = { args: { size: 'sm' } };
export const Multiple: Story = { args: { allowsMultipleExpanded: true, defaultExpandedKeys: ['0', '1'] } };
export const WithDisabledItem: Story = {
  render: (args) => (
    <Accordion {...args}>
      <AccordionItem id="0" title="Delivery and pickup">
        {body}
      </AccordionItem>
      <AccordionItem id="1" title="Payment by instalments" isDisabled>
        {body}
      </AccordionItem>
    </Accordion>
  ),
};

/** Card, grouped: the open item detaches from its neighbours and the corners round off, all on a bouncy spring. */
export const BouncyGroupedList: Story = {
  args: { variant: 'card', grouped: true, defaultExpandedKeys: ['1'] },
  render: (args) => (
    <Accordion {...args}>
      {['Account', 'Cards', 'Payments', 'Security', 'Notifications'].map((t, i) => (
        <AccordionItem key={t} id={String(i)} title={t}>
          {body}
        </AccordionItem>
      ))}
    </Accordion>
  ),
};

export const AccordionInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const [first, second] = within(canvasElement).getAllByRole('button');
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(second).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(second);
    await expect(second).toHaveAttribute('aria-expanded', 'true');
    // Single mode: opening one item closes the other.
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(second);
    await expect(second).toHaveAttribute('aria-expanded', 'false');
  },
};

export const AccordionMultipleInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { allowsMultipleExpanded: true, defaultExpandedKeys: [] },
  play: async ({ canvasElement }) => {
    const [first, second] = within(canvasElement).getAllByRole('button');
    await userEvent.click(first);
    await userEvent.click(second);
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(second).toHaveAttribute('aria-expanded', 'true');
  },
};

/** The text of an open item starts under its title in every variant. */
export const TextUnderTitleInteraction: Story = {
  ...Variants,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const left = (el: Element) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return Math.round(range.getBoundingClientRect().left);
    };
    for (const variant of ['plain', 'bordered', 'card']) {
      const title = c.getByText(`${titles[0]} (${variant})`);
      const panel = title.closest('.group')!.querySelector('[role=region] > div')!;
      await expect(left(panel)).toBe(left(title));
    }
  },
};
