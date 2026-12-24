import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { SocialButton } from './SocialButton';

const providers = ['apple', 'google', 'facebook', 'microsoft', 'github', 'x'] as const;

const meta = {
  title: 'Actions/Social Button',
  component: SocialButton,
  args: {
    provider: 'google',
    variant: 'outline',
    action: 'continue',
    size: 'lg',
    isIconOnly: false,
    fullWidth: false,
    isPending: false,
    isDisabled: false,
  },
  argTypes: {
    provider: { control: 'select', options: providers },
    variant: { control: 'inline-radio', options: ['outline', 'solid'] },
    action: { control: 'inline-radio', options: ['continue', 'signIn', 'signUp'] },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
  },
} satisfies Meta<typeof SocialButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Providers: Story = {
  render: () => (
    <div className="flex w-320 flex-col gap-8">
      {providers.map((provider) => (
        <SocialButton key={provider} provider={provider} fullWidth />
      ))}
    </div>
  ),
};

/** Black in the light theme, white in the dark one. Give every provider on the screen the same variant. */
export const Solid: Story = {
  render: () => (
    <div className="flex w-320 flex-col gap-8">
      {providers.map((provider) => (
        <SocialButton key={provider} provider={provider} variant="solid" fullWidth />
      ))}
    </div>
  ),
};

/** Three or more providers next to a form: only the marks, in one row. */
export const IconOnly: Story = {
  render: () => (
    <div className="flex flex-wrap gap-8">
      {providers.map((provider) => (
        <SocialButton key={provider} provider={provider} action="signIn" isIconOnly />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-12">
      <SocialButton provider="apple" size="lg" />
      <SocialButton provider="apple" size="md" />
    </div>
  ),
};

/** While the provider's window is open, the pressed button waits and the others are off. */
export const Pending: Story = {
  render: function Render() {
    const [waiting, setWaiting] = useState<string | null>('google');
    return (
      <div className="flex w-320 flex-col gap-8">
        {(['google', 'apple'] as const).map((provider) => (
          <SocialButton
            key={provider}
            provider={provider}
            fullWidth
            isPending={waiting === provider}
            isDisabled={!!waiting && waiting !== provider}
            onPress={() => setWaiting(provider)}
          />
        ))}
      </div>
    );
  },
};

export const SocialButtonInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onPress: fn() },
  render: (args) => (
    <div className="flex flex-col gap-8">
      <SocialButton {...args} provider="google" />
      <SocialButton {...args} provider="apple" action="signIn" isIconOnly />
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Continue with Google' }));
    // The words are gone from the button, but not from its name.
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in with Apple' }));
    await expect(args.onPress).toHaveBeenCalledTimes(2);
  },
};
