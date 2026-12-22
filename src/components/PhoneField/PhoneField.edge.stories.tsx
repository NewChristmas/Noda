import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { PhoneField } from './PhoneField';

const meta = { title: 'Forms/Phone Field', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <PhoneField label={long.label} description={long.text} />
      <PhoneField label="Three-digit code" defaultCountry="AM" />
    </Edge>
  ),
};
