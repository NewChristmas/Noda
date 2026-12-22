import type { Meta, StoryObj } from '@storybook/react-vite';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { FloatingToc, type FloatingTocItem } from './FloatingToc';

const meta = {
  title: 'Navigation/Floating TOC',
  component: FloatingToc,
  args: { placement: 'right', triggerMode: 'hover', heading: 'Contents', 'aria-label': 'Table of contents', items: [] },
  argTypes: {
    placement: { control: 'inline-radio', options: ['right', 'left'] },
    align: { control: 'inline-radio', options: ['top', 'center', 'bottom'] },
    strategy: { control: 'inline-radio', options: ['fixed', 'absolute'] },
    triggerMode: { control: 'inline-radio', options: ['hover', 'press'] },
    open: { control: 'boolean' },
    heading: { control: 'text' },
    items: { control: false },
  },
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 480 } } },
} satisfies Meta<typeof FloatingToc>;
export default meta;
type Story = StoryObj<typeof meta>;

const items: FloatingTocItem[] = [
  { id: 'principles', label: 'Design principles' },
  { id: 'composability', label: 'Composability', level: 2 },
  { id: 'accessibility', label: 'Accessibility first', level: 2 },
  { id: 'start', label: 'Getting started' },
  { id: 'install', label: 'Installation', level: 2 },
  { id: 'core', label: 'Core components' },
  { id: 'interactive', label: 'Interactive elements', level: 2 },
  { id: 'buttons', label: 'Buttons & actions', level: 3 },
  { id: 'forms', label: 'Form controls', level: 3 },
  { id: 'theming', label: 'Theming' },
  { id: 'changelog', label: 'Changelog', isDisabled: true },
];

/** A long page: the headings are the targets of the TOC. */
const Page = ({ compact, ...props }: Partial<React.ComponentProps<typeof FloatingToc>> & { compact?: boolean }) => {
  const list = compact ? items.slice(0, 3) : items;
  // The page scrolls inside its own box and the TOC is pinned to that box, so it stays with the preview, not the window.
  return (
    <div className="relative h-screen">
      <div role="region" aria-label="Page" tabIndex={0} className="h-full overflow-y-auto">
        <article className="mx-auto max-w-560 space-y-16 px-24 py-32 text-p2 text-secondary">
          {list.map((i, n) => (
            <section key={i.id} className="space-y-12">
              <h2 id={i.id} className="scroll-mt-24 font-heading text-h4 text-primary">
                {i.label}
              </h2>
              {!compact && n % 3 === 0 && (
                <img src={placeholder} alt="" className="h-160 w-full rounded-12 object-cover" />
              )}
              {[0, 1, 2].slice(0, compact ? 1 : 3).map((p) => (
                <p key={p}>
                  Section {n + 1}, paragraph {p + 1}. The table of contents highlights the section that is in view while
                  you scroll, and smooth scrolling is skipped when reduced motion is on.
                </p>
              ))}
            </section>
          ))}
        </article>
      </div>
      <FloatingToc strategy="absolute" {...props} items={list} />
    </div>
  );
};

/** Docs preview: a short page with the contents open, so the whole component fits the frame. */
export const Preview: Story = {
  render: () => <Page compact defaultOpen />,
  parameters: { docs: { story: { inline: false, iframeHeight: 400 } } },
};
export const Playground: Story = { render: (args) => <Page {...args} /> };
export const Right: Story = { render: () => <Page /> };
export const Left: Story = { render: () => <Page placement="left" /> };
/** Pinned near the top of the edge instead of the middle. */
export const AlignTop: Story = { render: () => <Page align="top" defaultOpen /> };
export const OpenRight: Story = { render: () => <Page compact defaultOpen /> };
export const OpenLeft: Story = { render: () => <Page compact placement="left" defaultOpen /> };
export const PressMode: Story = { render: () => <Page compact triggerMode="press" /> };
export const NoHeading: Story = { render: () => <Page defaultOpen heading={false} /> };
