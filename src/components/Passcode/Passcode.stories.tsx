import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Passcode, type PasscodeState } from './Passcode';

const meta = {
  title: 'Forms/Passcode',
  component: Passcode,
  args: { title: 'Enter passcode', length: 4, onComplete: () => {}, onBiometric: () => {}, onForgot: () => {} },
  argTypes: { length: { control: 'inline-radio', options: [4, 5, 6] }, state: { control: 'inline-radio', options: ['default', 'error', 'success', 'locked'] } },
} satisfies Meta<typeof Passcode>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The code is 1234. A wrong one shakes, clears and keeps the message; three wrong tries lock the keypad. */
export const Flow: Story = {
  render: function Render(args) {
    const [state, setState] = useState<PasscodeState>('default');
    const [tries, setTries] = useState(0);
    const message = { default: '', success: 'Unlocked', error: `Wrong passcode. ${3 - tries} tries left`, locked: 'Too many tries. Wait 30 seconds' }[state];
    return (
      <Passcode
        {...args}
        state={state}
        message={message}
        onComplete={(code) => {
          if (code === '1234') return setState('success');
          const n = tries + 1;
          setTries(n);
          setState(n >= 3 ? 'locked' : 'error');
          if (n < 3) setTimeout(() => setState('default'), 600);
        }}
      />
    );
  },
};

export const Locked: Story = { args: { state: 'locked', message: 'Too many tries. Wait 30 seconds' } };
