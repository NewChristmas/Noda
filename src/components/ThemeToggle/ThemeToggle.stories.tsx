import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { useThemeTransition } from './useThemeTransition';
import { expect, fn, userEvent, within } from 'storybook/test';

const meta = {
  title: 'Buttons/Theme Toggle',
  component: ThemeToggle,
  args: { variant: 'ghost', size: 'md', isDisabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: ['ghost', 'outline', 'secondary'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof ThemeToggle>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      <ThemeToggle aria-label="Dark theme (off)" />
      <ThemeToggle aria-label="Dark theme (on)" defaultSelected />
      <ThemeToggle aria-label="Dark theme (outline)" variant="outline" />
      <ThemeToggle aria-label="Dark theme (secondary)" variant="secondary" defaultSelected />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <ThemeToggle key={size} size={size} aria-label={`Dark theme ${size}`} variant="outline" />
      ))}
    </div>
  ),
};

/** Switches the Storybook page theme with the circular reveal from the button. */
export const WithThemeTransition: Story = {
  render: function Render() {
    const ref = useRef<HTMLDivElement>(null);
    const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
    const transition = useThemeTransition();
    return (
      <div ref={ref} className="flex items-center gap-12 text-p2 text-secondary">
        <ThemeToggle
          variant="outline"
          isSelected={dark}
          onChange={(next) =>
            transition(
              () => {
                setDark(next);
                document.documentElement.dataset.theme = next ? 'dark' : 'light';
              },
              { origin: ref.current?.querySelector('button') },
            )
          }
        />
        Switch the theme
      </div>
    );
  },
};

export const ThemeToggleInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const toggle = within(canvasElement).getByRole('button', { name: 'Dark theme' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
  },
};
