import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { AppFrame } from './parts';

/** 404. The app stays around the message, so any section is one press away. */
export function NotFound({ onHome, onBack }: { onHome?: () => void; onBack?: () => void }) {
  return (
    <AppFrame>
      <EmptyState
        variant="no-results"
        size="fullscreen"
        titleLevel={1}
        title="We can’t find this page"
        description="It may have moved, or the link has a typo."
        actions={
          <>
            <Button size="lg" onPress={onHome}>
              Go to Home
            </Button>
            <Button size="lg" variant="secondary" onPress={onBack}>
              Go back
            </Button>
          </>
        }
        className="px-0!"
      />
    </AppFrame>
  );
}
