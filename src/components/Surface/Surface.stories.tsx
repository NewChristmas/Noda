import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, PaperPlaneTilt, Plus } from 'lucevias';
import { expect } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { Chip } from '../Chip/Chip';
import { CurrencyExchange } from '../CurrencyExchange/CurrencyExchange';
import { IconButton } from '../IconButton/IconButton';
import { Kbd } from '../Kbd/Kbd';
import { NumberStepper } from '../NumberStepper/NumberStepper';
import { Progress } from '../Progress/Progress';
import { QuickAction, QuickActions } from '../QuickActions/QuickActions';
import { SearchField } from '../SearchField/SearchField';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { Skeleton } from '../Skeleton/Skeleton';
import { SliderField } from '../SliderField/SliderField';
import { Tabs } from '../Tabs/Tabs';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { TrendChip } from '../TrendChip/TrendChip';
import { Surface, type SurfaceVariant } from './Surface';

const meta = {
  title: 'Layout/Surface',
  component: Surface,
  args: { variant: 'default', children: 'Your next payment is on January 5' },
  argTypes: {
    variant: { control: 'select', options: ['default', 'secondary', 'tertiary', 'outline'] },
    as: { control: 'inline-radio', options: ['div', 'section', 'aside'] },
  },
} satisfies Meta<typeof Surface>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-16">
      {(['default', 'secondary', 'tertiary', 'outline'] as SurfaceVariant[]).map((variant) => (
        <Surface key={variant} variant={variant} className="text-center">
          {variant}
        </Surface>
      ))}
    </div>
  ),
};

/** Step one level per layer: secondary inside default inside the page. */
export const Nested: Story = {
  render: () => (
    <Surface variant="default">
      <Surface variant="secondary">
        <Surface variant="tertiary">Rent, $980</Surface>
      </Surface>
    </Surface>
  ),
};

/** Quiet controls take another fill on a grey surface, so they don't merge with it. */
export const ControlsInside: Story = {
  render: () => (
    <Surface variant="secondary" className="flex max-w-400 flex-col gap-16">
      <div className="flex items-center gap-8">
        <SearchField className="min-w-0 flex-1" placeholder="Search" />
        <IconButton variant="secondary" icon={<Bell />} aria-label="Notifications" />
      </div>
      <SegmentedControl aria-label="Period" defaultSelectedKey="week">
        <SegmentedControl.Item value="week">Week</SegmentedControl.Item>
        <SegmentedControl.Item value="month">Month</SegmentedControl.Item>
        <SegmentedControl.Item value="year">Year</SegmentedControl.Item>
      </SegmentedControl>
      <QuickActions variant="round" aria-label="Actions">
        <QuickAction icon={<Plus />}>Add</QuickAction>
        <QuickAction icon={<PaperPlaneTilt />}>Send</QuickAction>
      </QuickActions>
      <CurrencyExchange defaultFrom="USD" defaultTo="EUR" defaultAmount="250" rate={0.92} locale="en-US" />
      <div className="flex gap-8">
        <Button variant="secondary">Secondary</Button>
        <Button variant="tertiary">Tertiary</Button>
      </div>
    </Surface>
  ),
};

const smallParts = (
  <>
    <div className="flex flex-wrap items-center gap-8">
      <Chip>Design</Chip>
      <Chip onRemove={() => {}}>Filter</Chip>
      <Badge>Draft</Badge>
      <TrendChip trend="neutral" variant="secondary">
        0.4%
      </TrendChip>
      <Kbd>K</Kbd>
      <Avatar name="Aleksey Kolesnikov" size={32} />
    </div>
    <SliderField label="Opacity" unit="%" defaultValue={40} />
    <Progress label="Upload" value={60} />
    <div className="flex items-center gap-12">
      <NumberStepper aria-label="Quantity" defaultValue={2} />
      <ToggleButton defaultSelected>Bold</ToggleButton>
      <Skeleton shape="text" className="flex-1" />
    </div>
  </>
);

/** Chips, badges, tracks and placeholders do the same. In a white card on the grey surface they are grey again. */
export const SmallPartsInside: Story = {
  render: () => (
    <Surface variant="secondary" className="flex max-w-400 flex-col gap-16">
      {smallParts}
      <div className="flex gap-8 rounded-16 bg-primary p-16">
        <Chip>In a card</Chip>
        <Badge>Draft</Badge>
      </div>
    </Surface>
  ),
};

/** Every small fill differs from what it lies on, in both themes. */
export const SmallPartsInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div>
      {(['light', 'dark'] as const).map((theme) => (
        <div key={theme} data-theme={theme} className="bg-primary p-16 text-primary">
          {(['default', 'secondary', 'tertiary'] as const).map((variant) => (
            <Surface key={variant} variant={variant} data-testid={`${theme} ${variant}`}>
              {smallParts}
              <div className="bg-primary">{smallParts}</div>
            </Surface>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const fill = (el: Element) => getComputedStyle(el).backgroundColor;
    const under = (el: Element): string => {
      const parent = el.parentElement as Element;
      return fill(parent) === 'rgba(0, 0, 0, 0)' ? under(parent) : fill(parent);
    };
    for (const theme of ['light', 'dark'])
      for (const variant of ['default', 'secondary', 'tertiary']) {
        const filled = canvas.getByTestId(`${theme} ${variant}`).querySelectorAll('[class*="bg-fill-"]');
        await expect(filled.length).toBeGreaterThanOrEqual(20);
        for (const el of filled)
          await expect(fill(el), `${theme} ${variant}: ${el.outerHTML.slice(0, 80)}`).not.toBe(under(el));
      }
  },
};

const surfaces = ['default', 'secondary', 'tertiary'] as const;
/** Every quiet fill differs from the surface under it, in both themes. */
export const FillsInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div>
      {(['light', 'dark'] as const).map((theme) => (
        <div key={theme} data-theme={theme} className="bg-primary p-16 text-primary">
          {surfaces.map((variant) => (
            <Surface key={variant} variant={variant} data-testid={`${theme} ${variant}`}>
              <SearchField aria-label={`Search ${theme} ${variant}`} />
              <IconButton variant="secondary" icon={<Bell />} aria-label="Secondary" />
              <IconButton variant="tertiary" icon={<Bell />} aria-label="Tertiary" />
              <SegmentedControl aria-label={`Period ${theme} ${variant}`} defaultSelectedKey="a">
                <SegmentedControl.Item value="a">Week</SegmentedControl.Item>
                <SegmentedControl.Item value="b">Month</SegmentedControl.Item>
              </SegmentedControl>
              <Tabs variant="pill" defaultSelectedKey="a">
                <Tabs.List aria-label={`View ${theme} ${variant}`}>
                  <Tabs.Tab id="a">List</Tabs.Tab>
                  <Tabs.Tab id="b">Board</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel id="a">A list</Tabs.Panel>
              </Tabs>
              <QuickActions aria-label={`Actions ${theme} ${variant}`}>
                <QuickAction icon={<Plus />}>Add</QuickAction>
              </QuickActions>
            </Surface>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const fill = (el: Element) => getComputedStyle(el).backgroundColor;
    for (const theme of ['light', 'dark'])
      for (const variant of surfaces) {
        const surface = canvas.getByTestId(`${theme} ${variant}`);
        const controls = surface.querySelectorAll('[role=group]:has(input), [role=radiogroup], [role=tablist], button');
        const filled = [...controls].filter((el) => el.getAttribute('aria-label') !== 'Clear search');
        await expect(filled).toHaveLength(6);
        for (const el of filled) await expect(fill(el), el.outerHTML.slice(0, 80)).not.toBe(fill(surface));
      }
  },
};
