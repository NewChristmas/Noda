import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { opened } from '../../../.storybook/opened';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Drawer, DrawerBody, DrawerHeader } from '../Drawer/Drawer';
import { Modal, ModalBody, ModalHeader } from '../Modal/Modal';
import { Sheet } from '../Sheet/Sheet';
import { RichTextEditor, defaultSuggestionItems } from './RichTextEditor';

const sample =
  '<h2>Features</h2><blockquote><p>A composable rich text editor with toolbar controls, contextual menus, JSON persistence and common writing shortcuts.</p></blockquote>' +
  '<p>Select the phrase <strong>contextual selection actions</strong> and use the bubble menu to apply bold, italic, underline, strike or a link.</p>' +
  '<h3>What to try</h3><ul><li><p>Use the toolbar to switch headings, lists, quotes and code blocks.</p></li><li><p>Add a link or remove formatting with the clear actions.</p></li><li><p>Type / to open the command menu.</p></li></ul>' +
  '<pre><code>editor.chain().focus().toggleHeading({ level: 2 }).run()</code></pre>';

const meta = {
  title: 'Forms/Rich Text Editor',
  component: RichTextEditor,
  tags: ['autodocs'],
  args: {
    variant: 'primary',
    defaultValue: sample,
    label: 'Description',
    placeholder: 'Start writing…',
    footerText: 'Saved 2 minutes ago',
    toolbar: true,
    showHistory: true,
    showClear: true,
    footer: true,
    bubbleMenu: true,
    floatingMenu: false,
    isDisabled: false,
    isReadOnly: false,
    isInvalid: false,
    minHeight: 120,
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary'] },
    maxLength: { control: 'number' },
    suggestions: { control: false },
    onChange: { control: false },
  },
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div className="w-640 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RichTextEditor>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Compact, fully visible version for the docs Hero. */
export const Preview: Story = {
  args: {
    defaultValue: '<h3>Features</h3><p>A composable editor with a toolbar, menus and shortcuts.</p>',
    minHeight: 64,
  },
};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Empty: Story = { args: { defaultValue: '' } };
export const Disabled: Story = { args: { isDisabled: true } };
export const ReadOnly: Story = { args: { isReadOnly: true, footerText: undefined } };
export const OverLimit: Story = { args: { maxLength: 100, defaultValue: sample } };
export const Invalid: Story = {
  args: {
    isInvalid: true,
    isRequired: true,
    defaultValue: '',
    errorMessage: 'Write a description before saving.',
    description: 'Shown on the public page.',
  },
};
export const Compact: Story = {
  args: {
    toolbar: false,
    footer: false,
    minHeight: 80,
    label: undefined,
    'aria-label': 'Comment',
    placeholder: 'Write a comment… select text to format',
    defaultValue: '',
  },
};
export const WithFloatingMenu: Story = {
  args: { floatingMenu: true, defaultValue: '<p>Start a new line to see the insert menu.</p><p></p>' },
};

/** `value` and `onChange` carry HTML, ready to store or render. */
export const Controlled: Story = {
  render: (args) => {
    const [html, setHtml] = useState('<p>Edit me: <strong>bold</strong> and <em>italic</em>.</p>');
    return (
      <div className="flex flex-col gap-12">
        <RichTextEditor {...args} value={html} onChange={setHtml} />
        <pre
          className="overflow-auto rounded-12 bg-secondary p-12 font-code text-c1 text-secondary"
          aria-label="HTML output"
        >
          {html}
        </pre>
      </div>
    );
  },
};

/** The command menu stays at the "/" while the page scrolls, opens upwards near the bottom edge and closes on a press outside. */
export const SlashMenuInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { defaultValue: '', label: undefined, 'aria-label': 'Comment', toolbar: false },
  render: (args) => (
    <div data-testid="page" className="h-screen overflow-auto">
      <div className="h-screen" />
      <RichTextEditor {...args} />
      <div className="h-screen" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement).getByTestId('page');
    const editor = within(canvasElement).getByRole('textbox');
    const slash = () => (editor.querySelector('.suggestion') as Element).getBoundingClientRect();
    const menu = () => (screen.getByRole('listbox').parentElement as Element).getBoundingClientRect();
    const scrollTo = (top: number) => {
      page.scrollTop += slash().top - top;
    };
    editor.scrollIntoView();
    await userEvent.click(editor);
    await userEvent.keyboard('/');
    await screen.findByRole('listbox');
    for (const top of [80, 40]) {
      scrollTo(top);
      await waitFor(() => expect(Math.abs(menu().top - slash().bottom - 8)).toBeLessThanOrEqual(1));
    }
    scrollTo(window.innerHeight - 60);
    await waitFor(() => expect(Math.abs(slash().top - menu().bottom - 8)).toBeLessThanOrEqual(1));
    await userEvent.click(page);
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    // It also closes when the focus leaves the editor.
    await userEvent.click(editor);
    await userEvent.keyboard('{Enter}/');
    await screen.findByRole('listbox');
    page.tabIndex = -1;
    page.focus();
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  },
};

const dialogs = {
  Modal: (editor: ReactNode) => (
    <Modal defaultOpen>
      <ModalHeader>New note</ModalHeader>
      <ModalBody>{editor}</ModalBody>
    </Modal>
  ),
  Sheet: (editor: ReactNode) => (
    <Sheet defaultOpen>
      <Sheet.Header>New note</Sheet.Header>
      <Sheet.Body>{editor}</Sheet.Body>
    </Sheet>
  ),
  Drawer: (editor: ReactNode) => (
    <Drawer defaultOpen>
      <DrawerHeader>New note</DrawerHeader>
      <DrawerBody>{editor}</DrawerBody>
    </Drawer>
  ),
};

/** In a dialog the command menu lies over it and answers the pointer; a pick or Escape closes the menu, not the dialog. */
const slashIn = (dialog: keyof typeof dialogs): Story => ({
  tags: ['!dev', '!autodocs'],
  args: { variant: 'secondary', defaultValue: '', label: undefined, 'aria-label': 'Note', toolbar: false },
  render: (args) => dialogs[dialog](<RichTextEditor {...args} />),
  play: async () => {
    const editor = await screen.findByRole('textbox', { name: 'Note' });
    // A dialog that is closing is still there and visible, so its exit is checked too.
    const staysOpen = () => {
      const dialog = screen.getByRole('dialog', { name: 'New note' });
      expect(dialog.closest('[data-exiting]')).toBeNull();
    };
    const type = async (text: string) => {
      await userEvent.click(editor);
      await userEvent.keyboard(text);
    };
    await type('/');
    const option = await screen.findByRole('option', { name: /Heading 2/ });
    // Visible and pressable: the point at its centre belongs to it, not to the dialog above.
    await waitFor(() => {
      const box = option.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      expect(option.contains(top)).toBe(true);
    });
    await userEvent.click(option);
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    expect(editor.querySelector('h2')).not.toBeNull();
    staysOpen();

    await type('/');
    await screen.findByRole('listbox');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    staysOpen();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
});

export const SlashMenuInModalInteraction: Story = slashIn('Modal');
export const SlashMenuInSheetInteraction: Story = slashIn('Sheet');
export const SlashMenuInDrawerInteraction: Story = slashIn('Drawer');

/** Test-only: ends with the command menu open over a dialog, for the axe check. */
export const SlashMenuOpenInteraction: Story = {
  ...SlashMenuInModalInteraction,
  play: async () => {
    const editor = await screen.findByRole('textbox', { name: 'Note' });
    await opened('dialog', 'New note');
    await userEvent.click(editor);
    await userEvent.keyboard('/');
    await expect(await opened('listbox', 'Commands')).toBeVisible();
    await waitFor(() => expect(editor).toHaveAttribute('aria-activedescendant', 'rte-suggestion-h1'));
    // The list is taller than the menu: the arrows scroll it to the chosen command.
    await userEvent.keyboard('{ArrowUp}');
    const last = screen.getByRole('option', { name: /Code block/ });
    const bottom = () => screen.getByRole('listbox').getBoundingClientRect().bottom;
    await waitFor(() => expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(bottom() + 1));
    await expect(last).toHaveAttribute('aria-selected', 'true');
  },
};

/** Test-only: ends with the link popover of the toolbar open, for the axe check. */
export const LinkOpenInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Link' }));
    await expect(within(await opened('dialog', 'Link')).getByRole('textbox', { name: 'Link URL' })).toHaveFocus();
  },
};

function StaticMenus() {
  const editor = useEditor({ extensions: [StarterKit], content: '<p>Selected text</p>' });
  return (
    <div className="flex flex-col items-start gap-24">
      <RichTextEditor.BubbleMenu editor={editor} isStatic />
      <RichTextEditor.FloatingMenu editor={editor} isStatic />
      <div className="border border-secondary bg-overlay shadow-3 rounded-(--shape-rich-text-editor-link-popover-container)">
        <RichTextEditor.LinkPopover defaultUrl="https://tiptap.dev" onApply={() => {}} onRemove={() => {}} />
      </div>
    </div>
  );
}

/** Bubble menu, floating menu and link popover, shown in place. In the editor the first follows a selection, the second an empty line. */
export const Menus: Story = { render: () => <StaticMenus /> };

export const SuggestionMenu: Story = {
  render: () => (
    <div className="flex items-start gap-24">
      <RichTextEditor.SuggestionMenu items={defaultSuggestionItems.slice(0, 5)} selectedIndex={1} />
      <RichTextEditor.SuggestionMenu items={[]} />
    </div>
  ),
};
