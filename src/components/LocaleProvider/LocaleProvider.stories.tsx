import type { Meta, StoryObj } from '@storybook/react-vite';
import { parseDate } from '@internationalized/date';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { en } from '../../locales/en';
import { ru } from '../../locales/ru';
import { Calendar } from '../Calendar/Calendar';
import { DateRangePicker } from '../DatePicker/DatePicker';
import { PhoneField } from '../PhoneField/PhoneField';
import { RichTextEditor } from '../RichTextEditor/RichTextEditor';
import { Transfer } from '../Transfer/Transfer';
import { LocaleProvider } from './LocaleProvider';

const day = (date: string) => parseDate(date);
const cards = ['4821', '1029', '5544', '0081'].map((digits) => ({ id: digits, label: `•• ${digits}` }));

const meta = {
  title: 'Layout/Locale Provider',
  component: LocaleProvider,
  args: { locale: 'en-GB', messages: en },
  argTypes: { messages: { control: false }, children: { control: false } },
} satisfies Meta<typeof LocaleProvider>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The locale sets dates and numbers: in the United Kingdom the week starts on Monday. */
export const Playground: Story = {
  args: { children: <Calendar today={day('2026-03-05')} defaultValue={day('2026-03-14')} /> },
};

/** Lists take their titles, search field and empty text from the messages. */
export const Lists: Story = {
  args: { children: <Transfer items={cards} /> },
};

/** Change one text and keep the rest. */
export const OneMessage: Story = {
  args: {
    locale: 'en-US',
    messages: { 'transfer.available': 'Your cards', 'transfer.selected': 'In this budget' },
    children: <Transfer items={cards} />,
  },
};

const russian = { locale: 'ru-RU', messages: ru };

export const RussianInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...russian, children: <Transfer items={cards} /> },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Выбрать всё в списке «доступные»' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Переместить в список «выбранные»' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('4 элемента перемещены в список «выбранные»');
    await expect(canvas.getByText('Список пуст')).toBeVisible();
  },
};

export const DatePickerInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    ...russian,
    children: (
      <DateRangePicker
        label="Отпуск"
        today={day('2026-03-05')}
        defaultValue={{ start: day('2026-03-10'), end: day('2026-03-14') }}
      />
    ),
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /Выбрать дату/ }));
    const page = within(document.body);
    await waitFor(() => expect(page.getByRole('button', { name: 'Применить' })).toBeVisible());
    await expect(page.getByRole('button', { name: 'Отмена' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Следующий месяц' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /март 2026/ })).toBeInTheDocument();
  },
};

/** An inner provider changes one text; the others still come from the outer one. */
export const NestedInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: {
    ...russian,
    children: (
      <>
        <LocaleProvider messages={{ 'calendar.nextMonth': 'Вперёд' }}>
          <Calendar aria-label="A" today={day('2026-03-05')} defaultFocusedValue={day('2026-03-05')} />
        </LocaleProvider>
        <LocaleProvider locale="en-US" messages={en}>
          <Calendar aria-label="B" today={day('2026-03-05')} defaultFocusedValue={day('2026-03-05')} />
        </LocaleProvider>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Вперёд' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Предыдущий месяц' })).toBeVisible();
    await expect(canvas.getByRole('heading', { name: 'A, март 2026 г.' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Next month' })).toBeVisible();
    await expect(canvas.getByRole('heading', { name: 'B, March 2026' })).toBeInTheDocument();
  },
};

/** Countries are named and sorted in the language; the English name still finds them. */
export const CountriesInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...russian, children: <PhoneField label="Телефон" defaultCountry="RU" /> },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Страна: Россия, +7' }));
    const page = within(document.body);
    const search = await page.findByRole('searchbox', { name: 'Поиск страны' });
    await expect(page.getAllByRole('option')[0]).toHaveTextContent('Австралия');
    await userEvent.type(search, 'герм');
    await waitFor(() => expect(page.getAllByRole('option')).toHaveLength(1));
    await userEvent.clear(search);
    await userEvent.type(search, 'germany');
    await waitFor(() => expect(page.getAllByRole('option')).toHaveLength(1));
    await expect(page.getByRole('option')).toHaveTextContent('Германия');
    // React Aria highlights the new first option half a second after the list has changed. Until then the field can still
    // point at an option that is gone, which fails the accessibility check.
    await waitFor(() => expect(search).toHaveAttribute('aria-activedescendant', page.getByRole('option').id));
  },
};

/** The slash menu of the editor is filtered by the translated names. */
export const EditorCommandsInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { ...russian, children: <RichTextEditor aria-label="Заметка" /> },
  play: async ({ canvasElement }) => {
    const box = await waitFor(() => {
      const el = canvasElement.querySelector<HTMLElement>('.ProseMirror');
      if (!el) throw new Error('The editor is not ready');
      return el;
    });
    await expect(box.querySelector('[data-placeholder]')).toHaveAttribute('data-placeholder', 'Начните писать…');
    await userEvent.click(box);
    await userEvent.type(box, '/цит');
    const page = within(document.body);
    await waitFor(() => expect(page.getAllByRole('option')).toHaveLength(1));
    await expect(page.getByRole('option')).toHaveTextContent('Цитата');
  },
};
