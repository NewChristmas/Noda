// Type-checked only: the components accept what the docs promise and refuse the rest.
import { Button, ListBoxItem, LocaleProvider, type Messages, Select, Tabs, TextField, TooltipProvider } from 'noda-ui';
import { ru } from 'noda-ui/locales/ru';

const messages: Messages = ru;

export function App() {
  return (
    <LocaleProvider locale="ru-RU" messages={messages}>
      <TooltipProvider>
        <Tabs variant="pill">
          <Tabs.List aria-label="Sections">
            <Tabs.Tab id="cards">Cards</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel id="cards">
            <TextField label="Recipient" isRequired onChange={(value) => value.trim()} />
            <Select label="Account" items={[{ id: 'visa' }]}>
              {(item) => <ListBoxItem>{item.id}</ListBoxItem>}
            </Select>
            {/* @ts-expect-error: a wrong value has to be an error. If it isn't, the types were lost and became `any`. */}
            <Button variant="no-such-variant">Send</Button>
          </Tabs.Panel>
        </Tabs>
      </TooltipProvider>
    </LocaleProvider>
  );
}
