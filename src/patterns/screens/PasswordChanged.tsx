import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { AppScreen } from './parts';

/** The code and the new password already prove who this is, so nobody has to sign in again. */
export function PasswordChanged({
  isSignedOutElsewhere = true,
  onNext,
}: {
  isSignedOutElsewhere?: boolean;
  onNext?: () => void;
}) {
  return (
    <AppScreen>
      <EmptyState
        variant="success"
        size="fullscreen"
        titleLevel={1}
        title="Password changed"
        description={
          isSignedOutElsewhere ? 'Your other devices are signed out.' : 'Your other devices are still signed in.'
        }
        actions={
          <Button size="lg" onPress={onNext}>
            Continue
          </Button>
        }
        className="px-0!"
      />
    </AppScreen>
  );
}
