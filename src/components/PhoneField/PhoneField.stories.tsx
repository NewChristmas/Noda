import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import { PhoneField } from './PhoneField';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Forms/Phone Field',
  component: PhoneField,
  args: { label: 'Phone', defaultCountry: 'RU', size: 'md', variant: 'outline' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    variant: { control: 'inline-radio', options: ['outline', 'filled', 'underlined'] },
  },
  decorators: [
    (Story) => (
      <div className="w-360">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PhoneField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma Size: the flag is 16 in sm, 20 in md and lg. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      <PhoneField {...args} size="sm" />
      <PhoneField {...args} size="md" />
      <PhoneField {...args} size="lg" />
    </div>
  ),
};

/** Same states as Text Field. */
export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-24">
      <PhoneField
        {...args}
        defaultCountry="US"
        defaultValue="2025550123"
        description="We send a code to this number."
      />
      <PhoneField {...args} defaultValue="91212" isInvalid errorMessage="The number has 10 digits. You entered 5." />
      <PhoneField {...args} defaultCountry="GB" defaultValue="2079460958" isDisabled />
    </div>
  ),
};

/** Controlled: the value is the national digits; `onChange` also gives E.164. Paste "+44 20 7946 0958" to switch the country. */
export const Controlled: Story = {
  render: function Render(args) {
    const [country, setCountry] = useState('RU');
    const [e164, setE164] = useState('');
    return (
      <div className="flex flex-col gap-12">
        <PhoneField {...args} country={country} onCountryChange={setCountry} onChange={(_, full) => setE164(full)} />
        <p className="m-0 text-p3 text-secondary">
          E.164: <span className="tabular-nums text-primary">{e164 || '—'}</span>
        </p>
      </div>
    );
  },
};

export const PhoneFieldInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: /Country: Russia/ }));
    await userEvent.type(await screen.findByRole('searchbox', { name: 'Search country' }), 'Armenia');
    await userEvent.click(await screen.findByRole('option', { name: /Armenia/ }));
    await waitFor(() => expect(c.getByRole('button', { name: /Country: Armenia, \+374/ })).toBeInTheDocument());
    // The accessibility check runs next: let the closing popover go first.
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Country' })).not.toBeInTheDocument());
  },
};

/** Test-only: when the popover is shorter than the list, only the list scrolls and the search stays put. */
export const ScrollInsideList: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /Country: Russia/ }));
    const list = await opened('listbox', 'Countries');
    const scroller = screen.getByRole('dialog', { name: 'Country' }).parentElement!;
    const popover = scroller.parentElement!;
    popover.style.maxHeight = '240px';
    await expect(scroller.scrollHeight).toBe(scroller.clientHeight);
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    await expect(list.getBoundingClientRect().bottom).toBeLessThan(popover.getBoundingClientRect().bottom);
  },
};
