import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heading } from 'react-aria-components';
import { DeviceMobile, Devices, Trash } from 'lucevias';
import { AlertDialog } from '../components/AlertDialog/AlertDialog';
import { Button } from '../components/Button/Button';
import { Checkbox, CheckboxGroup } from '../components/Checkbox/Checkbox';
import { ModalTrigger } from '../components/Modal/Modal';
import { Sheet, SheetTrigger } from '../components/Sheet/Sheet';
import { TextField } from '../components/TextField/TextField';
import { IconButton } from '../components/IconButton/IconButton';
import { ListItem } from '../components/ListItem/ListItem';
import { toast, ToastRegion } from '../components/Toast/Toast';
import { Island, Screen } from './Screen';

const meta = {
  title: 'Patterns/4 Sheets and dialogs',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Friction matches the cost of a mistake: undo for what can be undone, a confirmation for what is expensive. Questions use the words of the case and a verb on the button.',
      },
      story: { inline: false, iframeHeight: 560 },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const note = (story: string) => ({ docs: { description: { story } } });

export const ConfirmDestructive: Story = {
  name: '4.1 · Confirm a destructive action',
  parameters: note(
    'The question names the object, the text says what will be lost, the button is the verb. Red only because this cannot be undone. Cancel is the safe default.',
  ),
  render: () => (
    <ModalTrigger defaultOpen>
      <Button variant="danger-soft">Delete card</Button>
      <AlertDialog status="danger" title="Delete the Travel card?" confirmLabel="Delete card">
        Payments set up with this card will stop. You cannot undo this.
      </AlertDialog>
    </ModalTrigger>
  ),
};

function FilterSheetDemo() {
  const all = ['Food & drink', 'Transport', 'Shopping', 'Subscriptions'];
  const [value, setValue] = useState<string[]>(['Transport']);
  return (
    <SheetTrigger defaultOpen>
      <Button variant="secondary">Filters</Button>
      <Sheet aria-label="Filters">
        <div className="flex items-center justify-between pt-12 pr-16 pb-16 pl-24">
          <Heading slot="title" className="font-heading text-h5">
            Filters
          </Heading>
          <Button variant="ghost" size="sm" isDisabled={value.length === 0} onPress={() => setValue([])}>
            Reset
          </Button>
        </div>
        <Sheet.Body>
          <CheckboxGroup label="Category" value={value} onChange={setValue}>
            {all.map((c) => (
              <Checkbox key={c} value={c}>
                {c}
              </Checkbox>
            ))}
          </CheckboxGroup>
        </Sheet.Body>
        <Sheet.Footer>
          <Button slot="close" size="lg" fullWidth>
            Show {value.length ? value.length * 6 : 24} payments
          </Button>
        </Sheet.Footer>
      </Sheet>
    </SheetTrigger>
  );
}

export const FilterSheet: Story = {
  name: '4.2 · Filter sheet',
  parameters: note(
    '“Reset” is a word in the sheet header, not a second button at the bottom. One main button at the bottom says what happens: “Show N payments”. Multiple choice always ends with this confirm button.',
  ),
  render: () => <FilterSheetDemo />,
};

const templates = [
  { id: 'rent', title: 'Rent', description: 'Monthly · 1st' },
  { id: 'phone', title: 'Phone', description: 'Monthly · 12th' },
  { id: 'gym', title: 'Gym membership', description: 'Monthly · 20th' },
];

function UndoDelete() {
  const [rows, setRows] = useState(templates);
  const remove = (id: string) => {
    setRows((r) => r.filter((t) => t.id !== id));
    toast(`“${templates.find((t) => t.id === id)?.title}” deleted`, {
      variant: 'inverse',
      action: { label: 'Undo', onPress: () => setRows((r) => templates.filter((t) => t.id === id || r.includes(t))) },
    });
  };
  return (
    <Screen>
      <Island title="Templates">
        <ul>
          {rows.map((t) => (
            <ListItem
              key={t.id}
              title={t.title}
              description={t.description}
              endContent={
                <IconButton
                  variant="ghost"
                  size="sm"
                  icon={<Trash />}
                  aria-label={`Delete ${t.title}`}
                  onPress={() => remove(t.id)}
                />
              }
            />
          ))}
        </ul>
      </Island>
      <ToastRegion stacked={false} />
    </Screen>
  );
}

export const UndoInsteadOfConfirm: Story = {
  name: '4.3 · Undo instead of a confirmation',
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        story:
          'If it can be undone, do it at once and offer “Undo” in a toast. No dialog: a question for every small action teaches people to press “Yes” without reading. Delete a template to try it.',
      },
    },
  },
  render: () => <UndoDelete />,
};

export const ActionSheet: Story = {
  name: '4.4 · Action sheet',
  parameters: note(
    'A choice between a few actions, as rows on a sheet: an icon, the verb, a line on what it does. Not two buttons side by side when the difference needs explaining.',
  ),
  render: () => (
    <SheetTrigger defaultOpen>
      <Button variant="secondary">Sign out</Button>
      <Sheet detents={['fit']}>
        <Sheet.Header>Sign out</Sheet.Header>
        <Sheet.Body className="px-8!">
          <ul className="overflow-hidden rounded-(--shape-list-group) bg-secondary">
            <ListItem
              title="On this device"
              description="Other devices stay signed in."
              startContent={<DeviceMobile className="size-24" aria-hidden />}
              onPress={() => {}}
              className="bg-secondary!"
            />
            <ListItem
              title="On all devices"
              description="Including the web and the tablet."
              startContent={<Devices className="size-24" aria-hidden />}
              onPress={() => {}}
              className="bg-secondary!"
            />
          </ul>
        </Sheet.Body>
      </Sheet>
    </SheetTrigger>
  ),
};

function EditSheet() {
  const [open, setOpen] = useState(true);
  const [name, setName] = useState('Travel card');
  const [asking, setAsking] = useState(false);
  const dirty = name !== 'Travel card';
  const close = (next: boolean) => (next ? setOpen(true) : dirty ? setAsking(true) : setOpen(false));
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        Rename card
      </Button>
      <Sheet isOpen={open} onOpenChange={close}>
        <Sheet.Header>Card name</Sheet.Header>
        <Sheet.Body>
          <TextField label="Name" value={name} onChange={setName} />
        </Sheet.Body>
        <Sheet.Footer>
          <Button size="lg" fullWidth isDisabled={!dirty} onPress={() => setOpen(false)}>
            Save
          </Button>
        </Sheet.Footer>
      </Sheet>
      <AlertDialog
        isOpen={asking}
        onOpenChange={setAsking}
        title="Leave without saving?"
        cancelLabel="Keep editing"
        confirmLabel="Leave"
        onConfirm={() => {
          setAsking(false);
          setOpen(false);
          setName('Travel card');
        }}
      >
        The new name will be lost.
      </AlertDialog>
    </>
  );
}

export const EditAndUnsaved: Story = {
  name: '4.5 · Edit sheet and unsaved changes',
  parameters: note(
    'The sheet fits its content and has one “Save”. If it is closed with changes, the question opens on top of the sheet; the sheet stays where it is, so nothing typed is lost. “Leave” is not red: leaving is a normal choice. Change the name and swipe or tap outside to try it.',
  ),
  render: () => <EditSheet />,
};
