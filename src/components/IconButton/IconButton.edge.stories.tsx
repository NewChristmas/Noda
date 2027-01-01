import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { Bell } from 'lucevias';
import { IconButton } from './IconButton';

const meta = { title: 'Buttons/Icon Button', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex items-center gap-8">
          <IconButton size={size} aria-label="Notifications" icon={<Bell />} />
          <IconButton size={size} variant="outline" aria-label="Notifications, 3 new" icon={<Bell />} dot />
          <IconButton size={size} variant="ghost" aria-label="Notifications, 5 new" icon={<Bell />} dot />
          <IconButton
            size={size}
            variant="secondary"
            aria-label="Notifications, loading"
            icon={<Bell />}
            dot
            isPending
          />
          <IconButton size={size} aria-label="Notifications, off" icon={<Bell />} dot isDisabled />
        </div>
      ))}
      <div className="flex w-120 items-center gap-8">
        <span className="min-w-0 text-p2">Aleksey Kolesnikov</span>
        <IconButton variant="secondary" aria-label="Menu" icon={<Bell />} />
      </div>
    </Edge>
  ),
};
