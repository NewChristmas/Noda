import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { InputOtp } from './InputOtp';

const meta = { title: 'Forms/Input OTP', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <InputOtp aria-label="Eight digits" maxLength={8} defaultValue="88888888" description={long.text} />
      <InputOtp aria-label="Half" defaultValue="123" isInvalid errorMessage={long.text} />
    </Edge>
  ),
};
