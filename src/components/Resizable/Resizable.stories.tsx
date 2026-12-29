import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { SidebarSimple } from 'lucevias';
import { Resizable } from './Resizable';

const Label = ({ title, size }: { title: string; size?: ReactNode }) => (
  <div className="grid h-full place-items-center p-8 text-center">
    <div>
      <div className="text-p2 font-medium text-primary">{title}</div>
      {size && <div className="text-c2 text-secondary">{size}</div>}
    </div>
  </div>
);

const meta = {
  title: 'Layout/Resizable',
  component: Resizable,
  args: { orientation: 'horizontal' },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
  parameters: { docs: { story: { inline: false, iframeHeight: 300 } } },
  decorators: [
    (Story) => (
      <div className="h-240 w-[min(560px,calc(100vw-48px))] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Resizable>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Handle props are story-level controls: `type`, `variant`, `isDisabled`. */
export const Playground: StoryObj<{
  orientation: 'horizontal' | 'vertical';
  type: 'line' | 'drag' | 'pill' | 'handle';
  variant: 'primary' | 'secondary' | 'tertiary';
  isDisabled: boolean;
}> = {
  args: { orientation: 'horizontal', type: 'drag', variant: 'primary', isDisabled: false },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    type: { control: 'inline-radio', options: ['line', 'drag', 'pill', 'handle'] },
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'tertiary'] },
    isDisabled: { control: 'boolean' },
  },
  render: ({ orientation, type, variant, isDisabled }) => (
    <Resizable orientation={orientation} className="size-full">
      <Resizable.Panel defaultSize={30} minSize={15} maxSize={70}>
        {({ size }) => <Label title="Sidebar" size={`${Math.round(size)}%`} />}
      </Resizable.Panel>
      <Resizable.Handle type={type} variant={variant} isDisabled={isDisabled} aria-label="Resize sidebar" />
      <Resizable.Panel defaultSize={70}>
        {({ size }) => <Label title="Content" size={`${Math.round(size)}%`} />}
      </Resizable.Panel>
    </Resizable>
  ),
};

export const Horizontal: Story = Playground as Story;

export const Vertical: Story = {
  render: () => (
    <Resizable orientation="vertical" className="size-full">
      <Resizable.Panel defaultSize={50}>
        {({ size }) => <Label title="Top" size={`${Math.round(size)}%`} />}
      </Resizable.Panel>
      <Resizable.Handle aria-label="Resize top and bottom" />
      <Resizable.Panel defaultSize={50}>
        {({ size }) => <Label title="Bottom" size={`${Math.round(size)}%`} />}
      </Resizable.Panel>
    </Resizable>
  ),
};

export const ThreePane: Story = {
  render: () => (
    <Resizable className="size-full">
      <Resizable.Panel defaultSize={20} minSize={10} surface="tertiary">
        {({ size }) => <Label title="Navigation" size={`${Math.round(size)}%`} />}
      </Resizable.Panel>
      <Resizable.Handle type="drag" variant="tertiary" aria-label="Resize navigation" />
      <Resizable.Panel defaultSize={55}>
        {({ size }) => <Label title="Editor" size={`${Math.round(size)}%`} />}
      </Resizable.Panel>
      <Resizable.Handle type="drag" variant="tertiary" aria-label="Resize inspector" />
      <Resizable.Panel defaultSize={25} minSize={10} surface="tertiary">
        {({ size }) => <Label title="Inspector" size={`${Math.round(size)}%`} />}
      </Resizable.Panel>
    </Resizable>
  ),
};

export const Nested: Story = {
  render: () => (
    <Resizable className="size-full">
      <Resizable.Panel defaultSize={25} minSize={15} surface="tertiary">
        {({ size }) => <Label title="Files" size={`${Math.round(size)}%`} />}
      </Resizable.Panel>
      <Resizable.Handle type="handle" aria-label="Resize files" />
      <Resizable.Panel defaultSize={75}>
        <Resizable orientation="vertical" className="size-full rounded-none border-0">
          <Resizable.Panel defaultSize={65}>
            {({ size }) => <Label title="Editor" size={`${Math.round(size)}%`} />}
          </Resizable.Panel>
          <Resizable.Handle type="pill" aria-label="Resize terminal" />
          <Resizable.Panel defaultSize={35} surface="tertiary">
            {({ size }) => <Label title="Terminal" size={`${Math.round(size)}%`} />}
          </Resizable.Panel>
        </Resizable>
      </Resizable.Panel>
    </Resizable>
  ),
};

export const Collapsed: Story = {
  render: () => (
    <Resizable className="size-full">
      <Resizable.Panel
        defaultSize={25}
        minSize={15}
        collapsible
        collapsedSize={56}
        surface="tertiary"
        aria-label="Sidebar"
      >
        {({ isCollapsed }) =>
          isCollapsed ? (
            <div className="grid h-full place-items-start justify-center pt-16 text-icon-tertiary">
              <SidebarSimple className="size-20" aria-label="Sidebar" />
            </div>
          ) : (
            <Label title="Sidebar" size="Enter on the handle collapses it" />
          )
        }
      </Resizable.Panel>
      <Resizable.Handle type="handle" aria-label="Resize sidebar" />
      <Resizable.Panel defaultSize={75}>
        <Label title="Content" size="Sidebar collapsed to 56 px" />
      </Resizable.Panel>
    </Resizable>
  ),
};

/** `autoSaveId` saves the sizes to `localStorage` and restores them on the next mount. Resize it and reload the story. */
export const Persisted: Story = {
  render: () => (
    <Resizable autoSaveId="story" className="size-full">
      <Resizable.Panel defaultSize={30} minSize={15} maxSize={70}>
        <Label title="Sidebar" size="The width stays after a reload" />
      </Resizable.Panel>
      <Resizable.Handle type="drag" aria-label="Resize sidebar" />
      <Resizable.Panel defaultSize={70}>
        <Label title="Content" />
      </Resizable.Panel>
    </Resizable>
  ),
};

const TEST_KEY = 'noda-resizable:story-test';

/** Saved sizes are restored on mount, and new sizes are saved. */
export const RestoresSizes: Story = {
  tags: ['!dev', '!autodocs'],
  beforeEach: () =>
    window.localStorage.setItem(TEST_KEY, JSON.stringify({ sizes: [40, 60], collapsed: [false, false] })),
  render: () => (
    <Resizable autoSaveId="story-test" className="size-full">
      <Resizable.Panel defaultSize={30} minSize={15} maxSize={70}>
        <Label title="Sidebar" />
      </Resizable.Panel>
      <Resizable.Handle type="drag" aria-label="Resize sidebar" />
      <Resizable.Panel defaultSize={70}>
        <Label title="Content" />
      </Resizable.Panel>
    </Resizable>
  ),
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole('separator');
    await expect(handle).toHaveAttribute('aria-valuenow', '40');
    handle.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(JSON.parse(window.localStorage.getItem(TEST_KEY)!).sizes).toEqual([39, 61]);
  },
};

/** Dragging the handle next to a collapsed panel expands it. */
export const DragExpandsCollapsed: Story = {
  tags: ['!dev', '!autodocs'],
  render: Collapsed.render,
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole('separator');
    handle.focus();
    await userEvent.keyboard('{Enter}');
    await expect(canvasElement.querySelector('[data-collapsed]')).not.toBeNull();
    // Simulated pointers can't be captured in Firefox: it throws for a pointer that doesn't exist.
    handle.setPointerCapture = () => {};
    const { x, y } = handle.getBoundingClientRect();
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: handle, coords: { clientX: x, clientY: y + 20 } },
      { coords: { clientX: x + 40, clientY: y + 20 } },
      { keys: '[/MouseLeft]' },
    ]);
    await expect(canvasElement.querySelector('[data-collapsed]')).toBeNull();
  },
};

export const HandleTypes: Story = {
  decorators: [
    (Story) => (
      <div className="w-[min(560px,calc(100vw-48px))] max-w-full">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div className="grid grid-cols-2 gap-16">
      {(['line', 'drag', 'pill', 'handle'] as const).map((t) => (
        <div key={t} className="h-96">
          <Resizable className="size-full">
            <Resizable.Panel defaultSize={50}>
              <Label title={t} />
            </Resizable.Panel>
            <Resizable.Handle type={t} aria-label={`Resize (${t})`} />
            <Resizable.Panel defaultSize={50}>
              <Label title="" />
            </Resizable.Panel>
          </Resizable>
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Resizable className="size-full">
      <Resizable.Panel defaultSize={50}>
        {({ size }) => <Label title="Fixed" size={`${Math.round(size)}%`} />}
      </Resizable.Panel>
      <Resizable.Handle type="drag" isDisabled aria-label="Resize (disabled)" />
      <Resizable.Panel defaultSize={50}>
        {({ size }) => <Label title="Fixed" size={`${Math.round(size)}%`} />}
      </Resizable.Panel>
    </Resizable>
  ),
};
