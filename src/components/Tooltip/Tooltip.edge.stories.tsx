import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { Edge, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { Tooltip } from './Tooltip';

const meta = { title: 'Overlays/Tooltip', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

/** Long text wraps at 240 px, and next to the edge of the screen the popup stays inside it. */
export const EdgeCases: StoryObj<typeof meta> = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Edge>
      <div className="flex justify-between">
        <Tooltip content={long.text} shortcut="⌘C" placement="left">
          <Button variant="secondary">A</Button>
        </Tooltip>
        <Tooltip content={long.word} placement="top">
          <Button variant="secondary">B</Button>
        </Tooltip>
      </div>
    </Edge>
  ),
  play: async ({ canvasElement }) => {
    for (const button of within(canvasElement).getAllByRole('button')) {
      await userEvent.hover(button);
      await waitFor(() => expect(button).toHaveAttribute('aria-describedby'));
      const popup = screen.getByRole('tooltip');
      // Wait for the glide to end.
      await waitFor(() => expect(popup.getAnimations({ subtree: true })).toHaveLength(0));
      const box = popup.getBoundingClientRect();
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(window.innerWidth);
      expect(box.width).toBeLessThanOrEqual(240);
      const content = popup.querySelector('[data-tooltip-content]') as HTMLElement;
      expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth);
      await userEvent.unhover(button);
    }
  },
};
