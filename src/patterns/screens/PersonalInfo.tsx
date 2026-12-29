import { useState, type FormEvent } from 'react';
import { parseDate, type CalendarDate } from '@internationalized/date';
import { Avatar } from '../../components/Avatar/Avatar';
import { Button } from '../../components/Button/Button';
import { DateField } from '../../components/DateField/DateField';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { PhoneField } from '../../components/PhoneField/PhoneField';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { TextField } from '../../components/TextField/TextField';
import { toast, ToastRegion } from '../../components/Toast/Toast';
import { AppScreen } from './parts';

const start = {
  name: 'Aleksey Kolesnikov',
  email: 'aleksey@example.com',
  phone: '4155550142',
  birth: parseDate('1994-03-14') as CalendarDate | null,
  address: '12 Harbor Street, San Francisco',
};

/** “Save” wakes up only when something has changed, so the person sees that there is something to save. */
export function PersonalInfo({ onBack }: { onBack?: () => void }) {
  const [saved, setSaved] = useState(start);
  const [form, setForm] = useState(start);
  const [isPending, setPending] = useState(false);
  const set =
    <K extends keyof typeof start>(key: K) =>
    (value: (typeof start)[K]) =>
      setForm((f) => ({ ...f, [key]: value }));
  const isChanged = (Object.keys(start) as (keyof typeof start)[]).some((k) => String(form[k]) !== String(saved[k]));
  const badEmail = !/^\S+@\S+\.\S+$/.test(form.email);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!isChanged || badEmail || isPending) return;
    setPending(true);
    setTimeout(() => {
      setPending(false);
      setSaved(form);
      toast.success('Saved');
    }, 800);
  };

  return (
    <AppScreen tone="tinted">
      <PageHeader title="Personal info" onBack={onBack ?? (() => {})} backLabel="Back to settings" />
      <form noValidate onSubmit={save} className="flex flex-col gap-16">
        <Section variant="island" aria-label="Photo">
          <div className="flex items-center gap-16">
            <Avatar name={form.name || undefined} size={72} color="blue" />
            <Button variant="secondary">Change photo</Button>
          </div>
        </Section>
        <Section variant="island" title="About you">
          <div className="flex flex-col gap-16">
            <TextField
              label="Full name"
              size="lg"
              autoComplete="name"
              description="As in your passport."
              value={form.name}
              onChange={set('name')}
            />
            <DateField label="Date of birth" size="lg" value={form.birth} onChange={set('birth')} />
          </div>
        </Section>
        <Section variant="island" title="Contacts">
          <div className="flex flex-col gap-16">
            <TextField
              label="Email"
              size="lg"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={set('email')}
              isInvalid={badEmail}
              errorMessage="Enter an address like name@example.com."
            />
            <PhoneField
              label="Phone number"
              size="lg"
              defaultCountry="US"
              description="We will send a code to a new number."
              value={form.phone}
              onChange={set('phone')}
            />
            <TextField
              label="Address"
              size="lg"
              autoComplete="street-address"
              value={form.address}
              onChange={set('address')}
            />
          </div>
        </Section>
        <Button type="submit" size="lg" fullWidth isDisabled={!isChanged || badEmail} isPending={isPending}>
          Save
        </Button>
      </form>
      <ToastRegion />
    </AppScreen>
  );
}
