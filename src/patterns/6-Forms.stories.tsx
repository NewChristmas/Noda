import type { Meta, StoryObj } from '@storybook/react-vite';
import { CaretLeft, Lightning, Package, Storefront } from 'lucevias';
import { Button } from '../components/Button/Button';
import { Checkbox, CheckboxGroup } from '../components/Checkbox/Checkbox';
import { IconButton } from '../components/IconButton/IconButton';
import { Navbar } from '../components/Navbar/Navbar';
import { RadioButton, RadioButtonGroup } from '../components/RadioButton/RadioButton';
import { TextField } from '../components/TextField/TextField';
import { Island, Screen } from './Screen';

const meta = {
  title: 'Patterns/6 Forms',
  parameters: { layout: 'centered', docs: { description: { component: 'Input is not a punishment: fields accept what people mean and complain only when they cannot guess.' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const LongFormWithError: Story = {
  name: '6.1 · Long form with an error',
  parameters: { docs: { description: { story: 'Fields are grouped in cards. An error replaces the description under its field and says how to fix it. The button comes after the last field, not stuck to the bottom: on a long form the person reads to the end first. Choices confirmed by a button are checkboxes, not switches — a switch acts at once.' } } },
  render: () => (
    <Screen header={<Navbar variant="mobile" start="New payee" menu={<IconButton variant="ghost" icon={<CaretLeft />} aria-label="Back" />} />}>
      <Island title="Payee">
        <div className="flex flex-col gap-16 px-16 pt-8 pb-16">
          <TextField label="Name" defaultValue="Anna Kuznetsova" />
          <TextField label="Account number" defaultValue="4081 7810" isInvalid errorMessage="Account number has 20 digits. You entered 8." />
          <TextField label="Note" isOptional description="Only you see it." />
        </div>
      </Island>
      <Island title="Notify me">
        <div className="px-16 pt-8 pb-16">
          <CheckboxGroup aria-label="Notify me" defaultValue={['sent']}>
            <Checkbox value="sent">When the money is sent</Checkbox>
            <Checkbox value="arrived">When it arrives</Checkbox>
          </CheckboxGroup>
        </div>
      </Island>
      <div className="px-8"><Button size="lg" fullWidth>Save payee</Button></div>
    </Screen>
  ),
};

const price = (label: string, value: string) => <span className="flex justify-between gap-12"><span>{label}</span><span className="font-medium">{value}</span></span>;

export const RichChoice: Story = {
  name: '6.2 · Choose one, with the price',
  parameters: { docs: { description: { story: 'If a choice can be shown richer, show it richer: an icon, the term and the price at each option, not a bare radio. The price sits on the right next to the mark, where the eye compares. One — radio on the right; several — checkboxes. The first option is selected, so the button works at once.' } } },
  render: () => (
    <Screen header={<Navbar variant="mobile" start="Delivery" menu={<IconButton variant="ghost" icon={<CaretLeft />} aria-label="Back" />} />} footer={<Button size="lg" fullWidth>Continue</Button>}>
      <RadioButtonGroup aria-label="Delivery" defaultValue="courier" className="px-8">
        <RadioButton value="courier" icon={<Package />} description="Tomorrow, 10:00–18:00">{price('Courier', '$4.90')}</RadioButton>
        <RadioButton value="express" icon={<Lightning />} description="Today within 2 hours">{price('Express', '$9.90')}</RadioButton>
        <RadioButton value="pickup" icon={<Storefront />} description="From Friday · 3 points nearby">{price('Pickup', 'Free')}</RadioButton>
      </RadioButtonGroup>
    </Screen>
  ),
};
