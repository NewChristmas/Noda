import type { Meta, StoryObj } from '@storybook/react-vite';
import { DownloadSimple, Plus } from 'lucevias';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { Badge } from '../Badge/Badge';
import { Breadcrumbs } from '../Breadcrumbs/Breadcrumbs';
import { Button } from '../Button/Button';
import { Tab, TabList, TabPanel, Tabs } from '../Tabs/Tabs';
import { PageHeader } from './PageHeader';

const meta = {
  title: 'Layout/Page Header',
  component: PageHeader,
  args: {
    size: 'md',
    title: 'Payments',
    description: 'Everything you sent and received',
    actions: (
      <>
        <Button variant="secondary">
          <DownloadSimple aria-hidden />
          Export
        </Button>
        <Button>
          <Plus aria-hidden />
          New payment
        </Button>
      </>
    ),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['md', 'lg'] },
    title: { control: 'text' },
    description: { control: 'text' },
    actions: { control: false },
    breadcrumbs: { control: false },
    startContent: { control: false },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="w-[720px] max-w-[calc(100vw-32px)]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithBack: Story = {
  args: {
    title: 'Currency exchange',
    description: 'Between your accounts, around the clock',
    onBack: () => {},
    backLabel: 'Back to accounts',
    actions: undefined,
  },
};

export const WithBreadcrumbs: Story = {
  args: {
    title: 'Invoice 2041',
    description: 'Northwind Trading, due December 30',
    breadcrumbs: (
      <Breadcrumbs size="sm">
        <Breadcrumbs.Item href="/billing">Billing</Breadcrumbs.Item>
        <Breadcrumbs.Item href="/billing/invoices">Invoices</Breadcrumbs.Item>
        <Breadcrumbs.Item>Invoice 2041</Breadcrumbs.Item>
      </Breadcrumbs>
    ),
    actions: <Button>Pay</Button>,
  },
};

export const WithAvatar: Story = {
  args: {
    title: 'Aleksey Kolesnikov',
    description: 'Product designer, joined in March 2024',
    startContent: <Avatar name="Aleksey Kolesnikov" size={56} />,
    actions: <Button variant="secondary">Edit profile</Button>,
  },
};

export const WithTabs: Story = {
  args: { size: 'lg', title: 'Workspace', description: undefined, actions: <Button>Invite people</Button> },
  render: (args) => (
    <Tabs>
      <PageHeader {...args}>
        <TabList aria-label="Workspace">
          <Tab id="overview">Overview</Tab>
          <Tab id="members" count={8}>
            Members
          </Tab>
          <Tab id="billing">Billing</Tab>
        </TabList>
      </PageHeader>
      <TabPanel id="overview">What happened this week</TabPanel>
      <TabPanel id="members">Eight people</TabPanel>
      <TabPanel id="billing">Next payment on January 1</TabPanel>
    </Tabs>
  ),
};

export const WithStatus: Story = {
  args: {
    title: (
      <span className="flex flex-wrap items-center gap-x-12 gap-y-4">
        Release 0.4.0 <Badge color="success">Published</Badge>
      </span>
    ),
    description: undefined,
    actions: undefined,
  },
};

export const BackInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onBack: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1, name: 'Payments' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Back' }));
    await expect(args.onBack).toHaveBeenCalledOnce();
  },
};
