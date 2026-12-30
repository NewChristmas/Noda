import { useState } from 'react';
import { ArrowsClockwise, CreditCard, FileText, Wallet } from 'lucevias';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { List, ListItem } from '../../components/ListItem/ListItem';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { TextField } from '../../components/TextField/TextField';
import { AppScreen, Reason, Reasons, RowIcon } from './parts';

/** What is lost and what has to be done first, then the word to type. Nobody is begged to stay, and there are 30 days to return. */
export function DeleteAccount({ onBack }: { onBack?: () => void }) {
  const [isMoved, setMoved] = useState(false);
  const [word, setWord] = useState('');
  const [isDone, setDone] = useState(false);
  const isTyped = word.trim().toUpperCase() === 'DELETE';

  if (isDone)
    return (
      <AppScreen tone="tinted">
        <EmptyState
          size="fullscreen"
          titleLevel={1}
          title="Your account closes on January 29"
          description="Until then you can come back, and everything will be in its place."
          actions={
            <>
              <Button autoFocus size="lg">
                Sign out
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onPress={() => {
                  setWord('');
                  setDone(false);
                }}
              >
                Keep my account
              </Button>
            </>
          }
          className="flex-1 px-0!"
        />
      </AppScreen>
    );

  return (
    <AppScreen tone="tinted">
      <PageHeader title="Delete account" onBack={onBack ?? (() => {})} backLabel="Back to settings" />
      <Section variant="island" title="Before you go" isFlush>
        <List aria-label="Before you go">
          <ListItem
            title="Your money"
            description={isMoved ? 'To Savings Bank •• 0921' : '$1,240.50'}
            startContent={
              <RowIcon>
                <Wallet />
              </RowIcon>
            }
            endContent={
              isMoved ? (
                <Badge color="success">Moved</Badge>
              ) : (
                <Button size="sm" variant="secondary" aria-label="Move your money" onPress={() => setMoved(true)}>
                  Move
                </Button>
              )
            }
          />
        </List>
      </Section>
      <Section variant="island" title="You will lose">
        <Reasons>
          <Reason icon={<CreditCard aria-hidden />}>2 cards, they stop working today</Reason>
          <Reason icon={<ArrowsClockwise aria-hidden />}>3 repeat payments, rent is one of them</Reason>
          <Reason icon={<FileText aria-hidden />}>Statements, so save them first</Reason>
        </Reasons>
      </Section>
      <Section variant="island" aria-label="Confirm">
        <div className="flex flex-col gap-16">
          <TextField
            label="Type DELETE to confirm"
            size="lg"
            autoComplete="off"
            isDisabled={!isMoved}
            description={isMoved ? undefined : 'Move your money first.'}
            value={word}
            onChange={setWord}
          />
          <Button variant="danger" size="lg" fullWidth isDisabled={!isMoved || !isTyped} onPress={() => setDone(true)}>
            Delete account
          </Button>
        </div>
      </Section>
    </AppScreen>
  );
}
