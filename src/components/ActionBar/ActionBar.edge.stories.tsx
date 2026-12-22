import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { FolderOpen, TrashSimple } from 'lucevias';
import { Button } from '../Button/Button';
import { ActionBar } from './ActionBar';

const meta = { title: 'Buttons/Action Bar', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {[0, 1, 12345].map((n) => (
        <ActionBar key={n} aria-label={`${n} selected`} selectedCount={n} onClear={() => {}}>
          <Button variant="ghost" size="sm">
            <FolderOpen aria-hidden />
            Move
          </Button>
          <Button variant="danger-soft" size="sm">
            <TrashSimple aria-hidden />
            Delete
          </Button>
        </ActionBar>
      ))}
    </Edge>
  ),
};
