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

const text: Record<string, string[]> = {
  principles: [
    'Every part of the system answers one question: what does the person want to do next?',
    'We remove before we add. A screen with one clear action works better than a screen with five equal ones.',
    'Words, colors and movement say the same thing. If they disagree, people stop trusting all three.',
  ],
  composability: [
    'Small parts build big ones. A card knows nothing about the page, and a button knows nothing about the card.',
    'A part takes the size of the place it stands in, so the same list works in a drawer and on a full page.',
  ],
  accessibility: [
    'Every action works from the keyboard, and the focus is always visible.',
    'Text keeps enough contrast in the light and the dark theme, and nothing is said with color alone.',
  ],
  start: [
    'Start with one screen of your product, the one people open most often.',
    'Replace its buttons and fields first, then the lists, and only after that the layout.',
  ],
  install: [
    'Add the package and import its stylesheet once, at the root of the app.',
    'Wrap the app in a locale provider if it speaks more than one language.',
  ],
  core: [
    'Text, buttons, fields and lists cover most of a typical product.',
    'Learn these four well: the rest of the library follows the same sizes, corners and states.',
  ],
  interactive: [
    'An interactive part has five states: rest, hover, press, focus and disabled.',
    'The press answers at once, even when the result takes a second to arrive.',
  ],
  buttons: [
    'One primary button on a screen. It says what will happen: “Send $120”, not “OK”.',
    'A dangerous action asks once more and names what will be lost.',
  ],
  forms: [
    'Ask only for what you need now. Every extra field loses people on the way.',
    'Show an error next to its field and say how to fix it.',
  ],
  theming: [
    'Colors, corners and spacing come from tokens, so a new theme is a new set of values.',
    'Check a theme on real screens: a palette that looks calm in a grid can shout in a list.',
  ],
  changelog: ['Every release lists what is new, what has changed and what to do about it.'],
};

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
              {text[i.id].slice(0, compact ? 1 : undefined).map((p) => (
                <p key={p}>{p}</p>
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
