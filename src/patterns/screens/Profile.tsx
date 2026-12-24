import {
  ArrowsLeftRight,
  Bell,
  CreditCard,
  FileText,
  GearSix,
  Gift,
  House,
  PencilSimple,
  Question,
  SealCheck,
  ShareNetwork,
  User,
} from 'lucevias';
import { Avatar } from '../../components/Avatar/Avatar';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { List } from '../../components/ListItem/ListItem';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { TabBar, TabBarItem } from '../../components/TabBar/TabBar';
import { AppScreen, LinkRow } from './parts';

/** The first level of the app: who I am, what is mine, and the way to the settings. */
export function Profile({ onEdit, onSettings }: { onEdit?: () => void; onSettings?: () => void }) {
  return (
    <AppScreen
      tone="tinted"
      footer={
        <TabBar>
          <TabBarItem href="#home" icon={<House />}>
            Home
          </TabBarItem>
          <TabBarItem href="#cards" icon={<CreditCard />}>
            Cards
          </TabBarItem>
          <TabBarItem href="#payments" icon={<ArrowsLeftRight />}>
            Payments
          </TabBarItem>
          <TabBarItem href="#profile" icon={<User />} isSelected>
            Profile
          </TabBarItem>
        </TabBar>
      }
    >
      <header className="flex flex-col items-center gap-16 py-16 text-center">
        <Avatar name="Anna Kuznetsova" size={96} color="blue" />
        <div className="flex flex-col items-center gap-8">
          <h1 className="m-0 font-heading text-h3">Anna Kuznetsova</h1>
          <Badge color="success" startContent={<SealCheck />}>
            Verified
          </Badge>
        </div>
        <div className="flex flex-wrap justify-center gap-8">
          <Button variant="outline" onPress={onEdit}>
            <PencilSimple />
            Edit
          </Button>
          <Button variant="outline">
            <ShareNetwork />
            Share details
          </Button>
        </div>
      </header>
      <Section variant="island" aria-label="My things" isFlush>
        <List aria-label="My things">
          <LinkRow icon={<CreditCard />} title="Cards and accounts" value="3" />
          <LinkRow icon={<FileText />} title="Statements" />
          <LinkRow icon={<Gift />} title="Invite friends" description="You both get $25" />
        </List>
      </Section>
      <Section variant="island" aria-label="App" isFlush>
        <List aria-label="App">
          <LinkRow icon={<Bell />} title="Notifications" />
          <LinkRow icon={<GearSix />} title="Settings" onPress={onSettings} />
          <LinkRow icon={<Question />} title="Help" />
        </List>
      </Section>
    </AppScreen>
  );
}
