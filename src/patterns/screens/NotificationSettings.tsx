import { useState } from 'react';
import { ArrowDownLeft, CreditCard, Gift, Megaphone, ShieldCheck, Users } from 'lucevias';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { AppScreen, SwitchRow } from './parts';

/** Grouped by what the person cares about. If the phone itself blocks notifications, the screen says so first. */
export function NotificationSettings({ onBack, isBlocked = false }: { onBack?: () => void; isBlocked?: boolean }) {
  const [blocked, setBlocked] = useState(isBlocked);
  return (
    <AppScreen tone="tinted">
      <PageHeader title="Notifications" onBack={onBack ?? (() => {})} backLabel="Back to settings" />
      {blocked && (
        <Alert
          color="warning"
          title="Your phone blocks them"
          description="Allow notifications for this app, or the switches below won’t help."
          endContent={
            <Button size="sm" variant="secondary" onPress={() => setBlocked(false)}>
              Open phone settings
            </Button>
          }
        />
      )}
      <Section variant="island" title="Money" isFlush>
        <ul className="m-0 list-none p-0">
          <SwitchRow icon={<ArrowDownLeft />} title="Money received" defaultSelected isDisabled={blocked} />
          <SwitchRow icon={<CreditCard />} title="Card payments" defaultSelected isDisabled={blocked} />
          <SwitchRow
            icon={<Users />}
            title="Requests"
            description="When friends ask for their share"
            defaultSelected
            isDisabled={blocked}
          />
        </ul>
      </Section>
      <Section variant="island" title="Security" isFlush>
        <ul className="m-0 list-none p-0">
          <SwitchRow
            icon={<ShieldCheck />}
            title="Sign-ins and changes"
            description="Always on, to keep you safe"
            isSelected
            isDisabled
          />
        </ul>
      </Section>
      <Section variant="island" title="News" isFlush>
        <ul className="m-0 list-none p-0">
          <SwitchRow icon={<Gift />} title="Offers and cashback" isDisabled={blocked} />
          <SwitchRow icon={<Megaphone />} title="What’s new in the app" isDisabled={blocked} />
        </ul>
      </Section>
    </AppScreen>
  );
}
