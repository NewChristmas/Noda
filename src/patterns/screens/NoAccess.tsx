import { useState } from 'react';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Link } from '../../components/Link/Link';
import { AppFrame } from './parts';

/** 403. Names the page and the person who can open it, and sends the request from here. */
export function NoAccess({ onHome, onSwitchAccount }: { onHome?: () => void; onSwitchAccount?: () => void }) {
  const [request, setRequest] = useState<'none' | 'pending' | 'sent'>('none');
  const isSent = request === 'sent';
  const ask = () => {
    setRequest('pending');
    setTimeout(() => setRequest('sent'), 1200);
  };
  return (
    <AppFrame>
      <div aria-live="polite" className="flex flex-1 flex-col">
        <EmptyState
          variant={isSent ? 'success' : 'no-access'}
          size="fullscreen"
          titleLevel={1}
          title={isSent ? 'Request sent' : 'You don’t have access to Payroll'}
          description={
            isSent ? 'We’ll let you know when Anna Kuznetsova answers.' : 'Anna Kuznetsova decides who can open it.'
          }
          actions={
            // One button for both states, so the keyboard focus stays on it.
            <Button size="lg" isPending={request === 'pending'} onPress={isSent ? onHome : ask}>
              {isSent ? 'Go to Home' : 'Ask for access'}
            </Button>
          }
          className="px-0!"
        />
      </div>
      <p className="m-0 text-center text-p2 text-secondary">
        Signed in as mark@northwind.com.{' '}
        <Link underline onPress={onSwitchAccount}>
          Switch account
        </Link>
      </p>
    </AppFrame>
  );
}
