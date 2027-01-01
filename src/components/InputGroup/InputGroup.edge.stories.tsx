import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Star } from 'lucevias';
import { InputGroup } from './InputGroup';

const meta = { title: 'Forms/Input Group', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <InputGroup label={long.label} description={long.text} defaultValue={long.text}>
        <InputGroup.Prefix>https://</InputGroup.Prefix>
        <InputGroup.Suffix>.com</InputGroup.Suffix>
      </InputGroup>
      <InputGroup label="Long add-on" defaultValue="aleksey" isInvalid errorMessage={long.text}>
        <InputGroup.Prefix>https://payments.example.com/accounts/</InputGroup.Prefix>
      </InputGroup>
      <InputGroup label="Long list" defaultValue="250">
        <InputGroup.Prefix type="icon">
          <Star aria-hidden />
        </InputGroup.Prefix>
        <InputGroup.Suffix type="select" aria-label="Currency">
          <option>{long.label}</option>
        </InputGroup.Suffix>
      </InputGroup>
      <InputGroup label="Long button" defaultValue="NODA-2027">
        <InputGroup.Suffix type="button">Apply the promo code to this order</InputGroup.Suffix>
      </InputGroup>
      <InputGroup label="Without add-ons" placeholder={long.text} />
      <div className="w-160">
        <InputGroup size="sm" label="Narrow" defaultValue="1250.00">
          <InputGroup.Prefix>USD</InputGroup.Prefix>
          <InputGroup.Suffix type="button">Pay</InputGroup.Suffix>
        </InputGroup>
      </div>
    </Edge>
  ),
};
