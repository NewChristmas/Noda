import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Passcode } from './Passcode';

const noop = () => {};

const meta = { title: 'Forms/Passcode', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Passcode
        title={long.label}
        length={6}
        state="error"
        message={long.text}
        onComplete={noop}
        onBiometric={noop}
        onForgot={noop}
      />
      <Passcode title={long.word} length={4} state="locked" message={long.word + long.word} onComplete={noop} />
    </Edge>
  ),
};
