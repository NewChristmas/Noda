import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Link } from '../Link/Link';
import { List, ListItem } from '../ListItem/ListItem';
import { NumberValue } from '../NumberValue/NumberValue';
import { TextField } from '../TextField/TextField';
import { Section, SectionHeader } from './SectionHeader';

const meta = {
  title: 'Layout/Section Header',
  component: SectionHeader,
  subcomponents: { Section },
  args: {
    title: 'Team members',
    description: 'People who can see this workspace',
    actions: (
      <Button size="sm" variant="secondary">
        Invite
      </Button>
    ),
    titleLevel: 2,
    showDivider: false,
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    actions: { control: false },
    titleLevel: { control: 'inline-radio', options: [2, 3, 4] },
  },
  decorators: [
    (Story) => (
      <div className="w-[440px] max-w-[calc(100vw-32px)]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SectionHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithDivider: Story = { args: { showDivider: true } };

export const WithLink: Story = {
  args: { title: 'Recent payments', description: undefined, actions: <Link href="/payments">See all</Link> },
};

const payments = [
  { title: 'Coffee Lab', description: 'Today, 9:41', amount: -12.4 },
  { title: 'Salary', description: 'Yesterday', amount: 4250 },
  { title: 'Green Market', description: 'December 20', amount: -64.15 },
];

const PaymentList = () => (
  <List aria-label="Recent payments">
    {payments.map((p, i) => (
      <ListItem
        key={p.title}
        title={p.title}
        description={p.description}
        endContent={<NumberValue value={p.amount} formatOptions={{ style: 'currency', currency: 'USD' }} />}
        showDivider={i < payments.length - 1}
      />
    ))}
  </List>
);

export const OnSurface: Story = {
  render: () => (
    <Section title="Recent payments" actions={<Link href="/payments">See all</Link>} isFlush>
      <PaymentList />
    </Section>
  ),
};

export const FooterActions: Story = {
  render: () => (
    <form onSubmit={(e) => e.preventDefault()}>
      <Section
        title="Company"
        description="Shown on your invoices"
        footer={
          <>
            <Button size="sm" variant="secondary">
              Cancel
            </Button>
            <Button size="sm" type="submit">
              Save
            </Button>
          </>
        }
      >
        <TextField label="Legal name" defaultValue="Coffee Lab LLC" />
      </Section>
    </form>
  ),
};

export const FooterSeeAll: Story = {
  render: () => (
    <Section
      title="Recent payments"
      isFlush
      footer={
        <Button size="sm" variant="ghost" fullWidth>
          All payments
        </Button>
      }
    >
      <PaymentList />
    </Section>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      <Section title="Outline" description="On a bg/primary page">
        The default surface.
      </Section>
      <Section variant="filled" title="Filled" description="On a bg/primary page">
        A quieter one, without a border.
      </Section>
      <div className="rounded-24 bg-secondary p-16">
        <Section variant="island" title="Island" description="On a bg/secondary page">
          The usual choice on phones.
        </Section>
      </div>
    </div>
  ),
};

export const RegionInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <Section title="Limits" titleLevel={3}>
      Daily limit
    </Section>
  ),
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: 'Limits' });
    await expect(within(region).getByRole('heading', { level: 3, name: 'Limits' })).toBeVisible();
  },
};
