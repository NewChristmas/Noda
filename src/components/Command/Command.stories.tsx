import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowsLeftRight, CreditCard, Gear, Moon, SignOut, User } from 'lucevias';
import { Button } from '../Button/Button';
import { Kbd } from '../Kbd/Kbd';
import { Command, CommandTrigger, type CommandBackdrop, type CommandSize } from './Command';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

const meta = {
  title: 'Overlays/Command',
  component: Command,
  args: { size: 'md', backdrop: 'opaque', hideFooter: false },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    backdrop: { control: 'inline-radio', options: ['transparent', 'opaque', 'blur'] },
    hideFooter: { control: 'boolean' },
  },
  parameters: { docs: { story: { inline: false, iframeHeight: 480 } } },
} satisfies Meta<typeof Command>;
export default meta;
type Story = StoryObj<typeof meta>;

const cmd = (key: string) => (
  <Kbd>
    <Kbd.Abbr title="Command">⌘</Kbd.Abbr>
    <Kbd.Content>{key}</Kbd.Content>
  </Kbd>
);

const body = (
  <>
    <Command.Input />
    <Command.List>
      <Command.Group title="Suggestions">
        <Command.Item icon={<ArrowsLeftRight />} shortcut={cmd('T')}>
          Transfer money
        </Command.Item>
        <Command.Item icon={<CreditCard />} shortcut={cmd('B')}>
          Pay bills
        </Command.Item>
        <Command.Item icon={<CreditCard />} shortcut={cmd('N')}>
          Add a card
        </Command.Item>
      </Command.Group>
      <Command.Group title="Settings">
        <Command.Item icon={<User />} shortcut={cmd('P')}>
          Profile
        </Command.Item>
        <Command.Item icon={<Moon />}>Dark theme</Command.Item>
        <Command.Item icon={<Gear />}>Settings</Command.Item>
        <Command.Item icon={<SignOut />}>Sign out</Command.Item>
      </Command.Group>
    </Command.List>
  </>
);

export const Playground: Story = {
  render: (args) => {
    const [isOpen, setOpen] = useState(false);
    useEffect(() => {
      const onKey = (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          setOpen((o) => !o);
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, []);
    return (
      <>
        <Button variant="secondary" aria-keyshortcuts="Meta+K" onPress={() => setOpen(true)}>
          Open command menu
        </Button>
        <Command {...args} isOpen={isOpen} onOpenChange={setOpen}>
          {body}
        </Command>
      </>
    );
  },
};

const open = (extra: Partial<Story['args']> = {}): Story => ({
  render: (args) => (
    <CommandTrigger defaultOpen>
      <Button>Search commands</Button>
      <Command {...args} {...extra}>
        {body}
      </Command>
    </CommandTrigger>
  ),
});

export const Default: Story = open();

/** Docs preview: a short list, so the whole palette fits the frame. */
export const Preview: Story = {
  render: (args) => (
    <CommandTrigger defaultOpen>
      <Button>Search commands</Button>
      <Command {...args} size="sm">
        <Command.Input />
        <Command.List>
          <Command.Group title="Suggestions">
            <Command.Item icon={<ArrowsLeftRight />} shortcut={cmd('T')}>
              Transfer money
            </Command.Item>
            <Command.Item icon={<CreditCard />} shortcut={cmd('B')}>
              Pay bills
            </Command.Item>
            <Command.Item icon={<User />} shortcut={cmd('P')}>
              Profile
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </CommandTrigger>
  ),
  parameters: { docs: { story: { inline: false, iframeHeight: 380 } } },
};
export const Searching: Story = open({ defaultInputValue: 'card' });
export const Empty: Story = {
  ...open({ defaultInputValue: 'mortgage' }),
  play: async () => {
    const dialog = await screen.findByRole('dialog');
    const middle = (el: Element) => {
      const { left, width } = el.getBoundingClientRect();
      return left + width / 2;
    };
    const title = await within(dialog).findByText('Nothing found');
    await waitFor(() => expect(Math.abs(middle(title) - middle(dialog))).toBeLessThan(1));
  },
};
export const Small = open({ size: 'sm' as CommandSize });
export const Large = open({ size: 'lg' as CommandSize });
export const BlurBackdrop = open({ backdrop: 'blur' as CommandBackdrop });
export const TransparentBackdrop = open({ backdrop: 'transparent' as CommandBackdrop });
export const WithoutFooter = open({ hideFooter: true });

export const CommandInteraction: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open command menu' }));
    const dialog = await screen.findByRole('dialog');
    const input = within(dialog).getByRole('searchbox');
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, 'card');
    await waitFor(() => expect(within(dialog).getAllByRole('option')).toHaveLength(1));
    await expect(within(dialog).getByRole('option')).toHaveTextContent('Add a card');
    await userEvent.keyboard('{Escape}{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};
