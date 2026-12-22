import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { ArrowUpRight, Plus } from 'lucevias';
import { QuickActions, QuickAction } from './QuickActions';

const meta = { title: 'Buttons/Quick Actions', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['tile', 'round'] as const).map((variant) => (
        <QuickActions key={variant} variant={variant} aria-label={variant}>
          <QuickAction icon={<Plus />}>Top up the balance</QuickAction>
          <QuickAction icon={<ArrowUpRight />}>Transfer</QuickAction>
          <QuickAction icon={<Plus />}>Subscriptions</QuickAction>
          <QuickAction icon={<Plus />}>More</QuickAction>
        </QuickActions>
      ))}
    </Edge>
  ),
};
