import { useState, type ReactNode } from 'react';
import { CalendarDate, Time } from '@internationalized/date';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Autocomplete } from '../Autocomplete/Autocomplete';
import { Cascader } from '../Cascader/Cascader';
import { ColorField } from '../ColorField/ColorField';
import { ColorPicker } from '../ColorPicker/ColorPicker';
import { ComboBox } from '../ComboBox/ComboBox';
import { DateField } from '../DateField/DateField';
import { DatePicker, DateRangePicker } from '../DatePicker/DatePicker';
import { DateRangeField } from '../DateRangeField/DateRangeField';
import type { FieldSuccessProps } from '../HelperText/FieldMessages';
import type { InputSize, InputVariant } from '../Input/Input';
import { InputGroup } from '../InputGroup/InputGroup';
import { InputOtp } from '../InputOtp/InputOtp';
import { ListBoxItem } from '../ListBox/ListBox';
import { NativeSelect } from '../NativeSelect/NativeSelect';
import { NumberField } from '../NumberField/NumberField';
import { PhoneField } from '../PhoneField/PhoneField';
import { Select } from '../Select/Select';
import { TextArea } from '../TextArea/TextArea';
import { TextField } from '../TextField/TextField';
import { TimeField } from '../TimeField/TimeField';
import { TimePicker } from '../TimePicker/TimePicker';

const meta = { title: 'Forms/Form/Success', tags: ['!autodocs'], parameters: { layout: 'padded' } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

interface Look extends FieldSuccessProps {
  variant?: InputVariant;
  size?: InputSize;
}
const day = new CalendarDate(2026, 11, 14);
const period = { start: day, end: new CalendarDate(2026, 11, 20) };
const cities = [{ id: 'ru', label: 'Russia', children: [{ id: 'msk', label: 'Moscow' }] }];
const cards = [
  <ListBoxItem key="visa" id="visa">
    Visa ·· 4321
  </ListBoxItem>,
  <ListBoxItem key="mir" id="mir">
    Amex ·· 8765
  </ListBoxItem>,
];

const fields: ((s: Look) => ReactNode)[] = [
  (s) => (
    <TextField label="Email" defaultValue="aleksey@example.com" {...s} successMessage="This address is confirmed." />
  ),
  (s) => <TextArea label="Comment" defaultValue="Call before the visit." {...s} successMessage="Saved." />,
  (s) => (
    <Select label="Account" defaultSelectedKey="visa" {...s} successMessage="Enough money for the payment.">
      {cards}
    </Select>
  ),
  (s) => (
    <ComboBox label="Card" defaultSelectedKey="mir" {...s} successMessage="The card is active.">
      {cards}
    </ComboBox>
  ),
  (s) => (
    <Autocomplete label="Find a card" defaultInputValue="Amex ·· 8765" {...s} successMessage="The card is active.">
      {cards}
    </Autocomplete>
  ),
  (s) => (
    <NativeSelect label="Country" defaultValue="kz" {...s} successMessage="We deliver here.">
      <option value="ru">Russia</option>
      <option value="kz">Kazakhstan</option>
    </NativeSelect>
  ),
  (s) => (
    <Cascader label="City" options={cities} defaultValue={['ru', 'msk']} {...s} successMessage="Delivery tomorrow." />
  ),
  (s) => <PhoneField label="Phone" defaultValue="9121234567" {...s} successMessage="This number is confirmed." />,
  (s) => (
    <InputGroup label="Transfer" defaultValue="120" {...s} successMessage="No fee.">
      <InputGroup.Suffix>EUR</InputGroup.Suffix>
    </InputGroup>
  ),
  (s) => <NumberField label="Guests" defaultValue={3} {...s} successMessage="A table is free." />,
  (s) => <DateField label="Check-in" defaultValue={day} {...s} successMessage="Rooms are available." />,
  (s) => <DateRangeField label="Stay" defaultValue={period} {...s} successMessage="Rooms are available." />,
  (s) => <DatePicker label="Visit" defaultValue={day} {...s} successMessage="The doctor is free." />,
  (s) => <DateRangePicker label="Vacation" defaultValue={period} {...s} successMessage="Approved." />,
  (s) => (
    <TimeField label="Start" hourCycle={24} defaultValue={new Time(9, 30)} {...s} successMessage="The room is free." />
  ),
  (s) => <TimePicker label="Meeting" defaultValue={new Time(9, 30)} {...s} successMessage="The room is free." />,
  (s) => <ColorField label="Brand color" defaultValue="#3366FF" {...s} successMessage="Readable on white." />,
  (s) => <ColorPicker label="Accent" defaultValue="#3366FF" {...s} successMessage="Readable on white." />,
  ({ variant: _, ...s }) => (
    <InputOtp label="Code from SMS" defaultValue="123456" {...s} successMessage="The code is right." />
  ),
];
const grid = (look: Look) => (
  <div className="grid gap-x-24 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
    {fields.map((field, i) => (
      <div key={i}>{field({ isSuccess: true, ...look })}</div>
    ))}
  </div>
);

/** Every field with a checked value. */
export const AllFields: Story = {
  render: () => grid({}),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-success]')).toHaveLength(fields.length);
  },
};
export const FilledVariant: Story = { render: () => grid({ variant: 'filled' }) };
export const UnderlinedVariant: Story = { render: () => grid({ variant: 'underlined' }) };
export const Small: Story = { render: () => grid({ size: 'sm' }) };

/** An error, a disabled and a read-only field come first; without `isSuccess` the message is not shown. */
export const Priority: Story = {
  render: () => {
    const field = {
      defaultValue: 'aleksey@example.com',
      description: 'We send receipts here.',
      errorMessage: 'This address is taken.',
      successMessage: 'This address is free.',
    };
    return (
      <div className="flex max-w-320 flex-col gap-20">
        <TextField label="Not checked" {...field} />
        <TextField label="Checked" {...field} isSuccess />
        <TextField label="With an error" {...field} isSuccess isInvalid />
        <TextField label="Read only" {...field} isSuccess isReadOnly />
        <TextField label="Disabled" {...field} isSuccess isDisabled />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = (name: string) => canvas.getByRole('textbox', { name });
    const border = (name: string) =>
      getComputedStyle(field(name).closest<HTMLElement>('[role=group], [role=presentation]')!).borderTopColor;
    await expect(field('Not checked')).toHaveAccessibleDescription('We send receipts here.');
    await expect(field('Checked')).toHaveAccessibleDescription('This address is free.');
    await expect(field('With an error')).toHaveAccessibleDescription(/This address is taken\.$/);
    await expect(field('With an error')).not.toHaveAccessibleDescription(/free/);
    const colors = ['Not checked', 'Checked', 'With an error', 'Read only', 'Disabled'].map(border);
    await expect(colors.filter((c) => c === colors[1])).toHaveLength(1);
  },
};

const taken = ['aleksey', 'admin'];

/** The app checks the name while it is typed. */
export const CheckedWhileTyping: Story = {
  render: () => {
    const [name, setName] = useState('');
    const isTaken = taken.includes(name);
    return (
      <TextField
        label="Username"
        className="max-w-320"
        value={name}
        onChange={setName}
        description="Latin letters and numbers."
        isInvalid={isTaken}
        errorMessage="This username is taken."
        isSuccess={name.length > 2 && !isTaken}
        successMessage="This username is available."
      />
    );
  },
};

export const SuccessInteraction: Story = {
  ...CheckedWhileTyping,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Username' });
    await expect(input).toHaveAccessibleDescription('Latin letters and numbers.');
    await userEvent.type(input, 'aleksey');
    await expect(input).toHaveAccessibleDescription(/This username is taken\.$/);
    await userEvent.type(input, 'k');
    await expect(input).toHaveAccessibleDescription('This username is available.');
  },
};
