'use client';

import { Button, Checkbox, Form, ListBoxItem, LocaleProvider, Select, TextField, toast, ToastRegion } from 'noda-ui';
import { ru } from 'noda-ui/locales/ru';
import { useState } from 'react';

export default function FormPage() {
  const [name, setName] = useState('');
  return (
    <LocaleProvider locale="ru-RU" messages={ru}>
      <Form
        title="Open an account"
        actions={<Button type="submit">Open account</Button>}
        onSubmit={(event) => {
          event.preventDefault();
          toast.success(`Welcome, ${name}`);
        }}
      >
        <TextField label="First name" value={name} onChange={setName} isRequired />
        <Select label="Account">
          <ListBoxItem id="visa">Visa</ListBoxItem>
        </Select>
        <Checkbox>I agree</Checkbox>
      </Form>
      <ToastRegion />
    </LocaleProvider>
  );
}
