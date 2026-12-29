import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { UNSTABLE_ToastQueue as ToastQueue } from 'react-aria-components';
import { BottomActionBar } from '../BottomActionBar/BottomActionBar';
import { Button } from '../Button/Button';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from '../Drawer/Drawer';
import { Sheet } from '../Sheet/Sheet';
import { MAX_VISIBLE, toast, ToastRegion, type ToastContent, type ToastType, type ToastVariant } from './Toast';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

type Args = ToastContent & { timeout: number };

const meta = {
  title: 'Feedback/Toast',
  args: {
    type: 'success',
    variant: 'surface',
    title: 'Payment sent',
    description: '$125.00 to Aleksey K.',
    closeButton: true,
    icon: true,
    timeout: 4000,
  },
  argTypes: {
    type: { control: 'select', options: ['default', 'success', 'warning', 'danger', 'loading'] },
    variant: { control: 'inline-radio', options: ['surface', 'inverse'] },
    action: { control: false },
    icon: { control: 'boolean' },
    timeout: { control: 'number', description: 'Auto-close after this many ms; 0 keeps it open.' },
  },
  // Toast regions are fixed-position and announce as landmarks: give each docs story its own document, like the story view.
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 380 } } },
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Playground: the region is mounted in the story; apps mount it once at the root. */
export const Playground: Story = {
  render: ({ timeout, ...content }) => (
    <div className="grid min-h-screen place-items-center p-16">
      <Button onPress={() => toast(content.title, { ...content }, { timeout: timeout || undefined })}>
        Show toast
      </Button>
      <ToastRegion />
    </div>
  ),
};

// Own queue per story with no timeout, so the toasts render open for tests.
const open = (toasts: ToastContent[]) => {
  const queue = new ToastQueue<ToastContent>({ maxVisibleToasts: MAX_VISIBLE });
  for (const t of toasts) queue.add(t);
  return queue;
};

function Static({ toasts, stacked = false }: { toasts: ToastContent[]; stacked?: boolean }) {
  const [queue] = useState(() => open(toasts));
  return (
    <div className="min-h-screen">
      <ToastRegion
        queue={queue}
        stacked={stacked}
        className={
          stacked
            ? 'right-auto! bottom-48! left-1/2! -translate-x-1/2!'
            : 'top-1/2! right-auto! bottom-auto! left-1/2! -translate-x-1/2! -translate-y-1/2!'
        }
      />
    </div>
  );
}

const types: ToastType[] = ['default', 'success', 'warning', 'danger', 'loading'];
const copy: Record<ToastType, string> = {
  default: 'Card number copied',
  success: 'Payment sent',
  warning: 'Connection is unstable',
  danger: 'Could not send payment',
  loading: 'Sending payment…',
};

const all = (variant: ToastVariant): ToastContent[] => types.map((type) => ({ type, variant, title: copy[type] }));

export const Statuses: Story = { render: () => <Static toasts={all('surface')} /> };
export const Inverse: Story = { render: () => <Static toasts={all('inverse')} /> };

export const WithAction: Story = {
  render: () => (
    <Static
      toasts={[
        { type: 'success', title: 'Payment sent', description: '$125.00 to Aleksey K.', action: { label: 'Undo' } },
        { type: 'danger', title: 'Could not send payment', action: { label: 'Retry' } },
      ]}
    />
  ),
};

/** Hover or Tab into the stack to spread it out. */
export const Stack: Story = { render: () => <Static stacked toasts={all('surface')} /> };

export const Minimal: Story = {
  render: () => <Static toasts={[{ title: 'Link copied', icon: false, closeButton: false }]} />,
};

/** Loading, then the same message becomes the result. */
export const LoadingToResult: Story = {
  render: () => (
    <div className="grid min-h-screen place-items-center p-16">
      <Button
        onPress={() => {
          const key = toast.loading('Sending payment…');
          setTimeout(() => {
            toast.close(key);
            toast.success('Payment sent', { description: '$125.00 to Aleksey K.' });
          }, 1500);
        }}
      >
        Send payment
      </Button>
      <ToastRegion />
    </div>
  ),
};

export const ToastInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  args: { timeout: 0 },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Show toast' }));
    const toastEl = await screen.findByRole('alertdialog');
    await expect(toastEl).toHaveTextContent('Payment sent');
    await userEvent.click(within(toastEl).getByRole('button', { name: /Close/ }));
    await waitFor(() => expect(screen.queryByText('Payment sent')).toBeNull());
  },
};

/** A closed toast fades out before it leaves the page, and the next one moves to the front meanwhile. */
export const LeavingInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => <Static stacked toasts={[{ title: 'Payment sent' }, { title: 'Card frozen' }]} />,
  play: async () => {
    // The newest toast is in front.
    const front = await screen.findByRole('alertdialog', { name: 'Card frozen' });
    const next = screen.getByRole('alertdialog', { name: 'Payment sent' });
    const layer = front.parentElement as HTMLElement;
    await waitFor(() => expect(getComputedStyle(layer).opacity).toBe('1'));
    // Read at the moment the toast starts to leave: a busy machine may draw no frame before the end.
    const transitions = new Promise<string[]>((resolve) => {
      new MutationObserver(() =>
        resolve(layer.getAnimations().map((a) => (a as CSSTransition).transitionProperty)),
      ).observe(layer, { attributeFilter: ['class'] });
    });
    within(front).getByRole('button', { name: 'Close' }).click();
    await expect(await transitions).toContain('opacity');
    await waitFor(() => expect(front).not.toBeInTheDocument());
    await expect(next).toBeInTheDocument();
    await waitFor(() => expect(getComputedStyle(next.parentElement as HTMLElement).scale).toMatch(/^(1|none)$/));
  },
};

/** An action runs once, even when its button is pressed again while the toast leaves. */
export const ActionOnceInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: function ActionOnce() {
    const [count, setCount] = useState(0);
    const [queue] = useState(() =>
      open([{ title: 'Card frozen', action: { label: 'Undo', onPress: () => setCount((n) => n + 1) } }]),
    );
    return (
      <>
        <p>Undone: {count}</p>
        <ToastRegion queue={queue} />
      </>
    );
  },
  play: async () => {
    const undo = await screen.findByRole('button', { name: 'Undo' });
    undo.click();
    await screen.findByText('Undone: 1');
    undo.click();
    await waitFor(() => expect(undo).not.toBeInTheDocument());
    await expect(screen.getByText('Undone: 1')).toBeInTheDocument();
  },
};

/** With a bar at the bottom of the screen, toasts sit above it. */
export const AboveBottomBarInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: function AboveBottomBar() {
    const [queue] = useState(() => open([{ title: 'Payment sent' }]));
    const [hasBar, setHasBar] = useState(true);
    return (
      <div className="flex min-h-screen flex-col justify-between">
        <Button onPress={() => setHasBar(false)}>Hide the bar</Button>
        {hasBar && (
          <BottomActionBar data-testid="bar">
            <Button size="lg">Continue</Button>
          </BottomActionBar>
        )}
        <ToastRegion queue={queue} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = await screen.findByRole('region');
    const bar = canvas.getByTestId('bar').getBoundingClientRect();
    await waitFor(() => expect(region.getBoundingClientRect().bottom).toBeLessThanOrEqual(bar.top));
    await userEvent.click(canvas.getByRole('button', { name: 'Hide the bar' }));
    await waitFor(() => expect(window.innerHeight - region.getBoundingClientRect().bottom).toBe(16));
  },
};

/** A bar that moves without changing its size, here because the page above it grew, still pushes the toasts up. */
export const BarMovesInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: function BarMoves() {
    const [queue] = useState(() => open([{ title: 'Payment sent' }]));
    return (
      <div className="flex h-screen flex-col">
        <div data-testid="page" />
        <BottomActionBar data-testid="bar">
          <Button size="lg">Continue</Button>
        </BottomActionBar>
        <ToastRegion queue={queue} />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const region = await screen.findByRole('region');
    const bar = canvas.getByTestId('bar');
    await waitFor(() => expect(window.innerHeight - region.getBoundingClientRect().bottom).toBe(16));
    // The end of any transition used to measure the bars again and hid the bug.
    await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
    canvas.getByTestId('page').style.flexGrow = '1';
    await waitFor(() =>
      expect(region.getBoundingClientRect().bottom).toBeLessThanOrEqual(bar.getBoundingClientRect().top),
    );
  },
};

/** The buttons of an open Sheet or Drawer stay free. */
const aboveFooter = (panel: ReactNode): Story => ({
  tags: ['!dev', '!autodocs'],
  render: function AboveFooter() {
    const [queue] = useState(() => open([{ title: 'Card frozen' }]));
    return (
      <>
        {panel}
        <ToastRegion queue={queue} />
      </>
    );
  },
  play: async () => {
    const region = await screen.findByRole('region');
    const button = await screen.findByRole('button', { name: 'Show 9' });
    await waitFor(() => {
      const top = button.getBoundingClientRect().top;
      expect(top).toBeLessThan(window.innerHeight);
      expect(region.getBoundingClientRect().bottom).toBeLessThanOrEqual(top);
    });
  },
});

export const AboveSheetFooterInteraction: Story = aboveFooter(
  <Sheet variant="inset" detents={['fit']} isOpen>
    <Sheet.Header>Filters</Sheet.Header>
    <Sheet.Footer>
      <Button slot="close">Show 9</Button>
      <Button variant="ghost">Clear all</Button>
    </Sheet.Footer>
  </Sheet>,
);

export const AboveDrawerFooterInteraction: Story = aboveFooter(
  <Drawer isOpen>
    <DrawerHeader>Filters</DrawerHeader>
    <DrawerBody>Categories</DrawerBody>
    <DrawerFooter>
      <Button slot="close">Show 9</Button>
    </DrawerFooter>
  </Drawer>,
);
