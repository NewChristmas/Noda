import { useState } from 'react';
import { Bell, DeviceMobile, Key, Laptop, Lock, UserFocus } from 'lucevias';
import { Avatar } from '../../components/Avatar/Avatar';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { List, ListItem } from '../../components/ListItem/ListItem';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { ProgressCircle } from '../../components/Progress/Progress';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { toast, ToastRegion } from '../../components/Toast/Toast';
import { AppScreen, LinkRow, SwitchRow } from './parts';

const devices = [
  { id: 'laptop', name: 'MacBook Pro', last: 'Lisbon · 2 days ago', icon: <Laptop /> },
  { id: 'tablet', name: 'iPad', last: 'Porto · 3 weeks ago', icon: <DeviceMobile /> },
];

/** The score says what to do next, not only how good things are, and answers a switch at once. */
export function Security({ onBack }: { onBack?: () => void }) {
  const [on, setOn] = useState({ face: true, code: true, alerts: false });
  const [signedOut, setSignedOut] = useState<string[]>([]);
  const set = (key: keyof typeof on) => (value: boolean) => setOn((s) => ({ ...s, [key]: value }));
  const score = 25 + Object.values(on).filter(Boolean).length * 25;
  const next = !on.face
    ? 'Turn on Face ID'
    : !on.code
      ? 'Turn on the code from a message'
      : !on.alerts
        ? 'Turn on sign-in alerts'
        : undefined;

  const signOut = (id: string, name: string) => {
    setSignedOut((s) => [...s, id]);
    toast.success(`${name} is signed out`, {
      action: { label: 'Undo', onPress: () => setSignedOut((s) => s.filter((d) => d !== id)) },
    });
  };

  return (
    <AppScreen tone="tinted">
      <PageHeader title="Security" onBack={onBack ?? (() => {})} backLabel="Back to settings" />
      <Section variant="island" aria-label="Protection">
        <div className="flex items-center gap-16">
          <ProgressCircle
            aria-label="Protection"
            size="lg"
            value={score}
            color={next ? 'default' : 'success'}
            showValueLabel
          />
          <div aria-live="polite" className="flex min-w-0 flex-col gap-4">
            <p className="m-0 font-heading text-h5">{next ? 'Almost there' : 'Well protected'}</p>
            <p className="m-0 text-p2 text-secondary">{next ? `${next} to be safer.` : 'Everything is on.'}</p>
          </div>
        </div>
      </Section>
      <Section variant="island" title="Signing in" isFlush>
        <ul className="m-0 list-none p-0">
          <SwitchRow
            icon={<UserFocus />}
            title="Face ID"
            description="To sign in and to pay"
            isSelected={on.face}
            onChange={set('face')}
          />
          <SwitchRow
            icon={<Key />}
            title="Code from a message"
            description="On a new device"
            isSelected={on.code}
            onChange={set('code')}
          />
          <SwitchRow
            icon={<Bell />}
            title="Sign-in alerts"
            description="When someone signs in as you"
            isSelected={on.alerts}
            onChange={set('alerts')}
          />
          <LinkRow icon={<Lock />} title="Change the passcode" />
        </ul>
      </Section>
      <Section variant="island" title="Devices" isFlush>
        <List aria-label="Devices">
          <ListItem
            title="iPhone"
            description="Lisbon · now"
            startContent={<Avatar icon={<DeviceMobile />} size={40} />}
            endContent={<Badge color="success">This phone</Badge>}
          />
          {devices
            .filter((d) => !signedOut.includes(d.id))
            .map((d) => (
              <ListItem
                key={d.id}
                title={d.name}
                description={d.last}
                startContent={<Avatar icon={d.icon} size={40} />}
                endContent={
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={`Sign out ${d.name}`}
                    onPress={() => signOut(d.id, d.name)}
                  >
                    Sign out
                  </Button>
                }
              />
            ))}
        </List>
      </Section>
      <ToastRegion />
    </AppScreen>
  );
}
