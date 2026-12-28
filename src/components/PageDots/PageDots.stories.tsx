import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PageDots } from './PageDots';
import { Button } from '../Button/Button';

const meta = {
  title: 'Navigation/Page Dots',
  component: PageDots,
  args: { count: 5, defaultPage: 0, size: 'sm', inverse: false, isDisabled: false },
  argTypes: {
    count: { control: { type: 'number', min: 2, max: 12 } },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof PageDots>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-16">
      <PageDots count={5} size="sm" aria-label="Small" />
      <PageDots count={5} size="md" aria-label="Medium" />
    </div>
  ),
};

export const Inverse: Story = {
  render: () => (
    <div className="flex h-120 w-320 items-end justify-center rounded-16 bg-(--noda-neutral-900) pb-16">
      <PageDots count={4} inverse aria-label="Photos" />
    </div>
  ),
};

/** The dots follow the content: change the page with the buttons, the dots or by dragging along the row. */
export const Controlled: Story = {
  render: function Render() {
    const [page, setPage] = useState(2);
    return (
      <div className="flex flex-col items-start gap-12">
        <p className="text-p2 text-secondary" aria-live="polite">
          Page {page + 1} of 8
        </p>
        <PageDots count={8} page={page} onPageChange={setPage} size="md" />
        <div className="flex gap-8">
          <Button size="sm" variant="ghost" onPress={() => setPage((p) => Math.max(p - 1, 0))}>
            Previous
          </Button>
          <Button size="sm" variant="ghost" onPress={() => setPage((p) => Math.min(p + 1, 7))}>
            Next
          </Button>
        </div>
      </div>
    );
  },
};

export const Disabled: Story = { args: { isDisabled: true, defaultPage: 1 } };
