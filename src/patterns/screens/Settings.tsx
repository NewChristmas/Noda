import { Bell, Globe, Palette, ShieldCheck, SignOut, User } from 'lucevias';
import { AlertDialog } from '../../components/AlertDialog/AlertDialog';
import { Button } from '../../components/Button/Button';
import { List } from '../../components/ListItem/ListItem';
import { ModalTrigger } from '../../components/Modal/Modal';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { AppScreen, LinkRow } from './parts';

export type SettingsPage = 'personal' | 'security' | 'notifications' | 'appearance';

/** Every row says its current value, so many visits end here without going deeper. */
export function Settings({
  onBack,
  onOpen,
  theme = 'System',
}: {
  onBack?: () => void;
  onOpen?: (page: SettingsPage) => void;
  /** The name of the chosen theme. */
  theme?: string;
}) {
  return (
    <AppScreen tone="tinted">
      <PageHeader title="Settings" onBack={onBack ?? (() => {})} backLabel="Back to profile" />
      <Section variant="island" title="Account" isFlush>
        <List aria-label="Account">
          <LinkRow
            icon={<User />}
            title="Personal info"
            description="Name, phone, address"
            onPress={() => onOpen?.('personal')}
          />
          <LinkRow
            icon={<ShieldCheck />}
            title="Security"
            description="Face ID, passcode, devices"
            onPress={() => onOpen?.('security')}
          />
        </List>
      </Section>
      <Section variant="island" title="App" isFlush>
        <List aria-label="App">
          <LinkRow icon={<Bell />} title="Notifications" value="On" onPress={() => onOpen?.('notifications')} />
          <LinkRow icon={<Palette />} title="Appearance" value={theme} onPress={() => onOpen?.('appearance')} />
          <LinkRow icon={<Globe />} title="Language" value="English" />
        </List>
      </Section>
      <ModalTrigger>
        <Button variant="danger-soft" size="lg" fullWidth>
          <SignOut />
          Sign out
        </Button>
        <AlertDialog title="Sign out on this phone?" confirmLabel="Sign out">
          You will need your phone number and password to come back.
        </AlertDialog>
      </ModalTrigger>
      <p className="m-0 text-center text-p3 text-secondary">Version 4.2</p>
    </AppScreen>
  );
}
