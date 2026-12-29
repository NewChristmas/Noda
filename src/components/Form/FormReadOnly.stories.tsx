import type { ReactNode } from 'react';
import { CalendarDate, Time } from '@internationalized/date';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';
import { Autocomplete } from '../Autocomplete/Autocomplete';
import { Cascader } from '../Cascader/Cascader';
import { Checkbox } from '../Checkbox/Checkbox';
import { CheckboxButton } from '../CheckboxButton/CheckboxButton';
import { ColorField } from '../ColorField/ColorField';
import { ComboBox } from '../ComboBox/ComboBox';
import { DateField } from '../DateField/DateField';
import { DatePicker, DateRangePicker } from '../DatePicker/DatePicker';
import { DateRangeField } from '../DateRangeField/DateRangeField';
import { InputGroup } from '../InputGroup/InputGroup';
import { InputOtp } from '../InputOtp/InputOtp';
import { ListBoxItem } from '../ListBox/ListBox';
import { NativeSelect } from '../NativeSelect/NativeSelect';
import { NumberField } from '../NumberField/NumberField';
import { NumberStepper } from '../NumberStepper/NumberStepper';
import { PhoneField } from '../PhoneField/PhoneField';
import { Radio, RadioGroup } from '../Radio/Radio';
import { RadioButton, RadioButtonGroup } from '../RadioButton/RadioButton';
import { SearchField } from '../SearchField/SearchField';
import { Select } from '../Select/Select';
import { Surface } from '../Surface/Surface';
import { Switch } from '../Switch/Switch';
import { TextArea } from '../TextArea/TextArea';
import { TextField } from '../TextField/TextField';
import { TimeField } from '../TimeField/TimeField';
import { TimePicker } from '../TimePicker/TimePicker';

const meta = { title: 'Forms/Form/Read only', tags: ['!autodocs'], parameters: { layout: 'padded' } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

interface State {
  isReadOnly?: boolean;
  isDisabled?: boolean;
}
const day = new CalendarDate(2026, 11, 14);
const period = { start: day, end: new CalendarDate(2026, 11, 20) };
const cities = [
  { id: 'ru', label: 'Russia', children: [{ id: 'msk', label: 'Moscow' }] },
  { id: 'kz', label: 'Kazakhstan', children: [{ id: 'ala', label: 'Almaty' }] },
];
const accounts = [
  <ListBoxItem key="visa" id="visa">
    Visa ·· 4321
  </ListBoxItem>,
  <ListBoxItem key="mir" id="amex">
    Amex ·· 8765
  </ListBoxItem>,
  <ListBoxItem key="savings" id="savings">
    Savings
  </ListBoxItem>,
];
const currency = (isDisabled?: boolean) => (
  <InputGroup.Suffix type="select" isDisabled={isDisabled} aria-label="Currency" defaultValue="EUR">
    <option>USD</option>
    <option>EUR</option>
  </InputGroup.Suffix>
);

const fields: ((s: State) => ReactNode)[] = [
  (s) => <TextField label="Name" isRequired defaultValue="Aleksey Kolesnikov" {...s} />,
  (s) => <TextField label="Filled" variant="filled" defaultValue="Aleksey Kolesnikov" {...s} />,
  (s) => <TextField label="Underlined" variant="underlined" defaultValue="Aleksey Kolesnikov" {...s} />,
  (s) => <TextField label="Inside label" labelPlacement="inside" defaultValue="Aleksey Kolesnikov" {...s} />,
  (s) => <TextArea label="Comment" size="sm" defaultValue="Call before the visit." {...s} />,
  (s) => (
    <Select label="Account" defaultSelectedKey="visa" {...s}>
      {accounts}
    </Select>
  ),
  (s) => (
    <Select label="Accounts" selectionMode="multiple" defaultValue={['visa', 'amex', 'savings']} {...s}>
      {accounts}
    </Select>
  ),
  (s) => (
    <ComboBox label="Card" defaultSelectedKey="mir" {...s}>
      {accounts}
    </ComboBox>
  ),
  (s) => (
    <Autocomplete label="Search a card" defaultInputValue="Amex" {...s}>
      {accounts}
    </Autocomplete>
  ),
  (s) => (
    <NativeSelect label="Country" defaultValue="kz" {...s}>
      <option value="ru">Russia</option>
      <option value="kz">Kazakhstan</option>
    </NativeSelect>
  ),
  (s) => <Cascader label="City" options={cities} defaultValue={['ru', 'msk']} {...s} />,
  (s) => <PhoneField label="Phone" defaultValue="9121234567" {...s} />,
  (s) => (
    <InputGroup label="Price" defaultValue="120" {...s}>
      {currency(s.isDisabled)}
    </InputGroup>
  ),
  (s) => <NumberField label="Guests" defaultValue={3} {...s} />,
  (s) => <NumberField label="Weight" layout="stacked" unit="kg" defaultValue={12} {...s} />,
  (s) => <DateField label="Date" defaultValue={day} {...s} />,
  (s) => <DateRangeField label="Period" defaultValue={period} {...s} />,
  (s) => <DatePicker label="Date picker" defaultValue={day} {...s} />,
  (s) => <DateRangePicker label="Period picker" defaultValue={period} {...s} />,
  (s) => <TimeField label="Time" hourCycle={24} defaultValue={new Time(9, 30)} {...s} />,
  (s) => <TimePicker label="Time picker" defaultValue={new Time(9, 30)} {...s} />,
  (s) => <ColorField label="Color" defaultValue="#3366FF" {...s} />,
  (s) => (
    <SearchField
      aria-label={s.isReadOnly ? 'Read-only search' : s.isDisabled ? 'Disabled search' : 'Search'}
      defaultValue="Coffee"
      {...s}
    />
  ),
  (s) => <InputOtp label="Code" size="sm" defaultValue="123456" {...s} />,
  (s) => <NumberStepper label="Quantity" variant="bordered" defaultValue={2} {...s} />,
  (s) => (
    <div className="flex flex-wrap gap-16">
      <Checkbox defaultSelected {...s}>
        On
      </Checkbox>
      <Checkbox {...s}>Off</Checkbox>
      <Switch defaultSelected {...s}>
        On
      </Switch>
      <Switch {...s}>Off</Switch>
    </div>
  ),
  (s) => (
    <RadioGroup aria-label="Plan" orientation="horizontal" defaultValue="year" {...s}>
      <Radio value="year">Year</Radio>
      <Radio value="month">Month</Radio>
    </RadioGroup>
  ),
  (s) => (
    <RadioButtonGroup aria-label="Delivery" defaultValue="courier" {...s}>
      <RadioButton value="courier">Courier</RadioButton>
      <RadioButton value="pickup">Pickup</RadioButton>
    </RadioButtonGroup>
  ),
  (s) => (
    <CheckboxButton defaultSelected {...s}>
      Insurance
    </CheckboxButton>
  ),
];

const columns: [string, State][] = [
  ['Editable', {}],
  ['Read only', { isReadOnly: true }],
  ['Disabled', { isDisabled: true }],
];

const grid = (
  <div className="grid gap-x-32 gap-y-20 sm:grid-cols-3">
    {columns.map(([title]) => (
      <p key={title} className="m-0 hidden text-p1 font-semibold text-primary sm:block">
        {title}
      </p>
    ))}
    {fields.flatMap((field, i) => columns.map(([title, state]) => <div key={title + i}>{field(state)}</div>))}
  </div>
);

/** Every field: editable, read only and disabled. */
export const AllFields: Story = { render: () => grid };

export const OnGrey: Story = {
  render: () => (
    <Surface variant="secondary" className="p-24">
      {grid}
    </Surface>
  ),
};

/** Without a value the placeholder is hidden: it would ask for an answer that can't be given. */
export const EmptyAndInvalid: Story = {
  render: () => (
    <div className="flex max-w-320 flex-col gap-20">
      <TextField label="Middle name" placeholder="Not provided" isReadOnly />
      <Select label="Select" isReadOnly>
        {accounts}
      </Select>
      <Cascader label="Cascader" options={cities} isReadOnly />
      <DateField label="Date" isReadOnly />
      <TextField label="Invalid" defaultValue="12" isReadOnly isInvalid errorMessage="The number is too short." />
      <Checkbox isReadOnly isInvalid>
        Invalid
      </Checkbox>
    </div>
  ),
};

const changed = fn();

/** Nothing in a read-only field changes the value or opens a list, and the keyboard still reaches it. */
export const ReadOnlyInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <form aria-label="Order" className="flex max-w-320 flex-col gap-16">
      <Select
        label="Account"
        name="account"
        description="Debited every month."
        defaultSelectedKey="visa"
        onSelectionChange={changed}
        isReadOnly
      >
        {accounts}
      </Select>
      <Cascader label="City" options={cities} defaultValue={['ru', 'msk']} onChange={changed} isReadOnly />
      <NativeSelect label="Country" name="country" defaultValue="kz" isReadOnly>
        <option value="ru">Russia</option>
        <option value="kz">Kazakhstan</option>
      </NativeSelect>
      <ComboBox label="Card" defaultSelectedKey="mir" onSelectionChange={changed} isReadOnly>
        {accounts}
      </ComboBox>
      <DatePicker label="Date" defaultValue={day} onChange={changed} isReadOnly />
      <DateRangePicker label="Period" defaultValue={period} onChange={changed} isReadOnly />
      <TimePicker label="Time" defaultValue={new Time(9, 30)} onChange={changed} isReadOnly />
      <NumberField label="Guests" defaultValue={3} onChange={changed} isReadOnly />
      <Checkbox defaultSelected onChange={changed} isReadOnly>
        Insurance
      </Checkbox>
      <Switch onChange={changed} isReadOnly>
        Reminders
      </Switch>
    </form>
  ),
  play: async ({ canvasElement }) => {
    changed.mockClear();
    const canvas = within(canvasElement);
    const account = canvas.getByRole('textbox', { name: 'Account' });
    await expect(account).toHaveTextContent('Visa ·· 4321');
    await expect(account).toHaveAttribute('aria-readonly', 'true');
    await expect(account).toHaveAccessibleDescription('Debited every month.');
    await expect(canvas.getByRole('textbox', { name: 'City' })).toHaveTextContent('Russia / Moscow');

    // No carets, steppers, calendars or Clear.
    await expect(canvas.queryAllByRole('button')).toHaveLength(0);

    // Every field takes the focus, and the keys that open a list or change a value do nothing.
    const country = canvas.getByRole('combobox', { name: 'Country' });
    const targets = [
      account,
      canvas.getByRole('textbox', { name: 'City' }),
      country,
      canvas.getByRole('combobox', { name: 'Card' }),
      canvas.getAllByRole('spinbutton')[0],
      canvas.getByRole('spinbutton', { name: /hour/i }),
      canvas.getByRole('textbox', { name: 'Guests' }),
      canvas.getByRole('checkbox', { name: 'Insurance' }),
      canvas.getByRole('switch', { name: 'Reminders' }),
    ];
    for (const el of targets) {
      el.focus();
      await expect(el).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}{Alt>}{ArrowDown}{/Alt} r');
      await expect(document.querySelector('[role=listbox], [role=dialog], [role=grid]')).toBeNull();
    }
    await userEvent.click(account);
    await userEvent.click(canvas.getByText('Insurance'));
    await userEvent.click(canvas.getByText('Reminders'));
    // What a screen reader does when it opens the native list by itself.
    country.focus();
    await fireEvent.change(country, { target: { value: 'ru' } });
    await expect(country).toHaveValue('kz');
    await expect(document.querySelector('[role=listbox], [role=dialog]')).toBeNull();
    await expect(changed).not.toHaveBeenCalled();

    // Unlike disabled fields, read-only ones are sent with the form.
    const data = new FormData(canvas.getByRole('form'));
    await expect(data.get('account')).toBe('visa');
    await expect(data.get('country')).toBe('kz');
  },
};
