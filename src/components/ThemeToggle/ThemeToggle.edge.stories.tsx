import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { ThemeToggle } from './ThemeToggle';

const meta = { title: 'Buttons/Theme Toggle', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex items-center gap-8">
          <p className="min-w-0 flex-1 text-p2">{long.label}</p>
          <ThemeToggle size={size} aria-label={`Dark theme, ${size}`} />
          <ThemeToggle size={size} variant="outline" defaultSelected aria-label={`Dark theme on, ${size}`} />
          <ThemeToggle size={size} variant="secondary" isDisabled aria-label={`Dark theme off, ${size}`} />
        </div>
      ))}
    </Edge>
  ),
};
