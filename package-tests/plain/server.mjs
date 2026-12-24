// Renders on the server without a framework, in English and in Russian.
import { Button, LocaleProvider, Pagination, Tabs, TextField } from 'noda-ui';
import { ru } from 'noda-ui/locales/ru';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';

const page = h(
  'main',
  null,
  h(TextField, { label: 'Recipient' }),
  h(Button, { variant: 'primary' }, 'Send'),
  h(Pagination, { page: 1, pageCount: 5 }),
  h(
    Tabs,
    null,
    h(Tabs.List, { 'aria-label': 'Sections' }, h(Tabs.Tab, { id: 'cards' }, 'Cards')),
    h(Tabs.Panel, { id: 'cards' }, 'Your cards'),
  ),
);
const expectText = (html, ...texts) => {
  for (const text of texts)
    if (!html.includes(text)) throw new Error(`"${text}" is not in the rendered page:\n${html}`);
};
expectText(renderToString(page), 'Recipient', 'Send', 'Next page', 'Your cards');
expectText(renderToString(h(LocaleProvider, { locale: 'ru-RU', messages: ru }, page)), 'Следующая страница');
