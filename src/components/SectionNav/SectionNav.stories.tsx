import type { Meta, StoryObj } from '@storybook/react-vite';
import { SectionNav } from './SectionNav';
import { expect, fn, within } from 'storybook/test';

const items = [
  { id: 'sn-acceptance', label: 'Acceptance of terms' },
  { id: 'sn-license', label: 'License' },
  { id: 'sn-payments', label: 'Payments' },
  { id: 'sn-refunds', label: 'Refunds' },
  { id: 'sn-contact', label: 'Contact' },
];

const text: Record<string, string[]> = {
  'sn-acceptance': [
    'By opening an account you agree to these terms. If you do not agree with a part of them, please do not use the service.',
    'You must be at least 18 years old and give your real name, as in your passport.',
    'We may change the terms. We write to you 30 days before a change, and you can close the account for free.',
  ],
  'sn-license': [
    'You may install the app on any number of your own devices and use it for yourself or your company.',
    'You may not copy the app, resell it or build another product from its parts.',
    'The license ends when you close the account.',
  ],
  'sn-payments': [
    'Transfers inside the bank arrive in a minute. Transfers to other banks take up to one working day.',
    'We take the monthly fee on the first day of the month from your main account.',
    'If there is not enough money, we try again for five days and then pause the paid services.',
  ],
  'sn-refunds': [
    'You can cancel a paid plan within 14 days and get all of the money back.',
    'After that we return the part for the full months that are left.',
    'The money comes back to the card you paid with, usually within three days.',
  ],
  'sn-contact': [
    'Write to us in the chat of the app: we answer day and night, usually within five minutes.',
    'For documents and complaints, write to the address on the first page of your contract.',
    'Tell us at once if you lose your phone or your card, and we will block the account.',
  ],
};

const meta = {
  title: 'Navigation/Section Nav',
  component: SectionNav,
  args: { items },
} satisfies Meta<typeof SectionNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div className="flex w-640 gap-32">
      <SectionNav {...args} className="sticky top-16 w-160 shrink-0 self-start" />
      <div className="flex-1">
        {items.map((i) => (
          <section key={i.id} id={i.id} aria-labelledby={`${i.id}-h`} className="mb-32 outline-none">
            <h2 id={`${i.id}-h`} className="mb-8 font-heading text-h5 text-primary">
              {i.label}
            </h2>
            {text[i.id].map((p) => (
              <p key={p} className="mb-8 text-p2 text-secondary">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  ),
};

export const Static: Story = { args: { activeId: 'sn-payments' } };

export const SectionNavInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { activeId: 'sn-payments', onActiveChange: fn() },
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'On this page' });
    await expect(within(nav).getByRole('link', { name: 'Payments' })).toHaveAttribute('aria-current', 'location');
    await expect(within(nav).getByRole('link', { name: 'License' })).not.toHaveAttribute('aria-current');
    await expect(within(nav).getByRole('link', { name: 'Refunds' })).toHaveAttribute('href', '#sn-refunds');
  },
};
