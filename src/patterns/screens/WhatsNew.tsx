import { useState } from 'react';
import { ChatCircle, PiggyBank, Question, Receipt, Sparkle, UsersThree } from 'lucevias';
import { Button } from '../../components/Button/Button';
import { List, ListItem } from '../../components/ListItem/ListItem';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { ResponsiveDialog } from '../../components/ResponsiveDialog/ResponsiveDialog';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { AppScreen, LinkRow, RowIcon } from './parts';

const news = [
  { title: 'Split a receipt', description: 'Everyone pays for their own dishes', icon: <Receipt /> },
  { title: 'Round-ups', description: 'Change from purchases goes to a goal', icon: <PiggyBank /> },
  { title: 'Shared groups', description: 'See who owes whom on a trip', icon: <UsersThree /> },
];

/** Opens by itself once after an update and lives in Help after that. Three things at most, each in one line. */
export function WhatsNew({ onBack }: { onBack?: () => void }) {
  const [isOpen, setOpen] = useState(true);
  return (
    <AppScreen tone="tinted">
      <PageHeader title="Help" onBack={onBack ?? (() => {})} backLabel="Back to profile" />
      <Section variant="island" aria-label="Help" isFlush>
        <List aria-label="Help">
          <LinkRow icon={<ChatCircle />} title="Chat with us" description="We answer in a few minutes" />
          <LinkRow icon={<Question />} title="Common questions" />
          <LinkRow icon={<Sparkle />} title="What’s new" value="Version 4.3" onPress={() => setOpen(true)} />
        </List>
      </Section>
      <ResponsiveDialog
        isOpen={isOpen}
        onOpenChange={setOpen}
        size="sm"
        title="What’s new"
        description="Version 4.3"
        footer={<Button slot="close">Got it</Button>}
      >
        {/* The rows have their own padding: the icons line up with the title. */}
        <List aria-label="What’s new" className="-mx-16">
          {news.map((n) => (
            <ListItem
              key={n.title}
              lines={3}
              title={n.title}
              description={n.description}
              startContent={<RowIcon>{n.icon}</RowIcon>}
              className="bg-transparent!"
            />
          ))}
        </List>
      </ResponsiveDialog>
    </AppScreen>
  );
}
