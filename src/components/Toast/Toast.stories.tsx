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
    description: '12 500 ₽ to Anna K.',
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
    <div className="p-16">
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
    <div className={stacked ? 'relative m-16 h-320' : 'p-16'}>
      <ToastRegion
        queue={queue}
        stacked={stacked}
        className={
          stacked ? 'fixed! bottom-16! left-16! translate-x-0! md:w-360' : 'static! translate-x-0! max-w-full! md:w-360'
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
        { type: 'success', title: 'Payment sent', description: '12 500 ₽ to Anna K.', action: { label: 'Undo' } },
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
    <>
      <Button
        onPress={() => {
          const key = toast.loading('Sending payment…');
          setTimeout(() => {
            toast.close(key);
            toast.success('Payment sent', { description: '12 500 ₽ to Anna K.' });
          }, 1500);
        }}
      >
        Send payment
      </Button>
      <ToastRegion />
    </>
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
