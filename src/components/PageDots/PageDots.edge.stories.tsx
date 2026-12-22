import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { PageDots } from './PageDots';

const meta = { title: 'Navigation/Page Dots', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <PageDots count={1} aria-label="One" />
      <PageDots count={3} defaultPage={2} aria-label="Last" />
      <PageDots count={40} defaultPage={20} aria-label="Many" />
    </Edge>
  ),
  play: async (context) => {
    await fits(context);
    // Only the dots around the current page are drawn, and the keyboard still reaches the last one.
    const many = within(within(context.canvasElement).getByRole('group', { name: 'Many' }));
    many.getByRole('button', { name: 'Page 21' }).focus();
    await userEvent.keyboard('{End}');
    await waitFor(() => expect(many.getByRole('button', { name: 'Page 40' })).toHaveFocus());
    await expect(many.getByRole('button', { name: 'Page 40' })).toHaveAttribute('aria-current', 'true');
    await fits(context);
  },
};
