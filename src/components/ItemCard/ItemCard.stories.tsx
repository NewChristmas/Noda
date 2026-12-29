import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, CaretRight, CloudArrowUp, Globe, Question, ShieldCheck } from 'lucevias';
import { Button } from '../Button/Button';
import { Switch } from '../Switch/Switch';
import { ItemCard, ItemCardGroup, type ItemCardProps, type ItemCardVariant } from './ItemCard';

const variants: ItemCardVariant[] = ['default', 'secondary', 'tertiary', 'outline', 'transparent'];

const meta = {
  title: 'Data Display/Item Card',
  component: ItemCard,
  args: {
    variant: 'default',
    title: 'Language',
    description: 'Choose your preferred language',
    isPressable: true,
    isDisabled: false,
    icon: <Globe />,
    endContent: (
      <>
        English
        <CaretRight aria-hidden />
      </>
    ),
  },
  argTypes: {
    variant: { control: 'select', options: variants },
    icon: { control: false },
    endContent: { control: false },
    onPress: { action: 'press' },
  },
  decorators: [
    (Story) => (
      <div className="w-400 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ItemCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const examples: (Pick<ItemCardProps, 'title' | 'description' | 'icon'> & { variant: ItemCardVariant })[] = [
  { variant: 'default', title: 'Language', description: 'English, as on your phone', icon: <Globe /> },
  { variant: 'secondary', title: 'Security', description: 'Password and two-step sign-in', icon: <ShieldCheck /> },
  { variant: 'tertiary', title: 'Cloud sync', description: 'Last synced 5 minutes ago', icon: <CloudArrowUp /> },
  { variant: 'outline', title: 'Notifications', description: 'Payments and sign-ins', icon: <Bell /> },
  { variant: 'transparent', title: 'Help', description: 'We answer within a day', icon: <Question /> },
];

export const AllVariants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-12">
      {examples.map(({ variant, ...item }) => (
        <ItemCard key={variant} {...args} {...item} variant={variant} endContent={variant} />
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { isDisabled: true } };

/** The trailing control is its own focus stop, not nested in the card button. */
export const TrailingSwitch: Story = {
  args: {
    isPressable: true,
    endContent: <Switch aria-label="Cloud sync" size="sm" />,
    icon: <CloudArrowUp />,
    title: 'Cloud sync',
    description: 'Sync data across your devices',
  },
};

export const TrailingButton: Story = {
  args: {
    isPressable: false,
    endContent: (
      <Button size="sm" variant="secondary">
        Change
      </Button>
    ),
  },
};

const rows = [
  { title: 'Profile', description: 'Update your personal information', icon: <Globe /> },
  { title: 'Security', description: 'Manage passwords and 2FA', icon: <ShieldCheck /> },
  { title: 'Cloud sync', description: 'Sync data across your devices', icon: <CloudArrowUp /> },
];
const chevron = (
  <>
    English
    <CaretRight aria-hidden />
  </>
);

export const Group: Story = {
  decorators: [
    (Story) => (
      <div className="w-400 max-w-full">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <ItemCardGroup aria-label="Settings">
      {rows.map((r) => (
        <ItemCard key={r.title} {...r} isPressable endContent={chevron} />
      ))}
    </ItemCardGroup>
  ),
};

export const GroupVariants: Story = {
  decorators: [
    (Story) => (
      <div className="w-400 max-w-full">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div className="flex flex-col gap-16">
      {(['secondary', 'outline'] as const).map((variant) => (
        <ItemCardGroup key={variant} variant={variant} aria-label={`${variant} group`}>
          {rows.map((r) => (
            <ItemCard key={r.title} {...r} isPressable endContent={chevron} />
          ))}
        </ItemCardGroup>
      ))}
    </div>
  ),
};

export const GroupGrid: Story = {
  decorators: [
    (Story) => (
      <div className="w-640 max-w-full">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <ItemCardGroup layout="grid" variant="secondary" aria-label="Settings">
      {rows.map((r) => (
        <ItemCard key={r.title} {...r} isPressable endContent={chevron} />
      ))}
    </ItemCardGroup>
  ),
};
