import type { Meta, StoryObj } from '@storybook/react-vite';
import { SectionNav } from './SectionNav';

const items = [
  { id: 'sn-acceptance', label: 'Acceptance of terms' },
  { id: 'sn-license', label: 'License' },
  { id: 'sn-payments', label: 'Payments' },
  { id: 'sn-refunds', label: 'Refunds' },
  { id: 'sn-contact', label: 'Contact' },
];

const meta = {
  title: 'Navigation/Section Nav',
  component: SectionNav,
  args: { items },
} satisfies Meta<typeof SectionNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div className="flex w-640 gap-32">
      <SectionNav {...args} className="sticky top-16 w-160 shrink-0 self-start" />
      <div className="flex-1">
        {items.map((i) => (
          <section key={i.id} id={i.id} aria-labelledby={`${i.id}-h`} className="mb-32 outline-none">
            <h2 id={`${i.id}-h`} className="mb-8 font-heading text-h5 text-primary">{i.label}</h2>
            {Array.from({ length: 3 }, (_, k) => (
              <p key={k} className="mb-8 text-p2 text-secondary">These terms apply to every account. Read them before you sign up; the section in view is highlighted on the left.</p>
            ))}
          </section>
        ))}
      </div>
    </div>
  ),
};

export const Static: Story = { args: { activeId: 'sn-payments' } };
