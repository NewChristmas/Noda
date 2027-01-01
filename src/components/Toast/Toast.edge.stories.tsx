import { useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { UNSTABLE_ToastQueue as ToastQueue } from 'react-aria-components';
import { expect, screen, waitFor } from 'storybook/test';
import { Edge, long, overflowing, smallPhone } from '../../../.storybook/edge';
import { ToastRegion, type ToastContent } from './Toast';

const meta = { title: 'Feedback/Toast', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

const toasts: ToastContent[] = [
  { type: 'danger', title: long.label, description: long.text, action: { label: 'Try the payment again' } },
  { type: 'success', title: 'Sent', description: long.word, action: { label: 'Undo' } },
  { title: 'Saved', icon: false, closeButton: false },
  { type: 'loading', variant: 'inverse', title: long.label },
];
const queue = new ToastQueue<ToastContent>({ maxVisibleToasts: 5 });

function Toasts() {
  useEffect(() => {
    for (const content of toasts) queue.add(content);
    return () => queue.clear();
  }, []);
  return <ToastRegion queue={queue} stacked={false} />;
}

export const EdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Toasts />
    </Edge>
  ),
  play: async () => {
    const region = await screen.findByRole('region');
    await waitFor(() => expect(region.querySelectorAll('[role=alertdialog]')).toHaveLength(toasts.length));
    await waitFor(() => {
      const box = region.getBoundingClientRect();
      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(overflowing(region).map((el) => el.textContent?.slice(0, 40))).toEqual([]);
    });
  },
};
