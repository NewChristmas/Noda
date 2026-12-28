import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { AppScreen } from './parts';

const stillDown = () => new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 1200));

/** 5xx. Tries again by itself and waits twice as long after each failure, so a server that is waking up is not flooded. */
export function ServerDown({
  retry = stillDown,
  onStatus,
}: {
  /** Resolves to `true` when the server answers: the app then replaces this screen. */
  retry?: () => Promise<boolean>;
  onStatus?: () => void;
}) {
  const [failures, setFailures] = useState(0);
  const [left, setLeft] = useState(30);
  const [isPending, setPending] = useState(false);

  const tryAgain = useCallback(async () => {
    setPending(true);
    if (await retry()) return;
    setPending(false);
    setFailures(failures + 1);
    setLeft(Math.min(30 * 2 ** (failures + 1), 240));
  }, [retry, failures]);

  useEffect(() => {
    if (isPending) return;
    const timer = setTimeout(() => (left > 1 ? setLeft(left - 1) : tryAgain()), 1000);
    return () => clearTimeout(timer);
  }, [left, isPending, tryAgain]);

  return (
    <AppScreen>
      <EmptyState
        variant="error"
        size="fullscreen"
        titleLevel={1}
        title={failures ? 'Still not working' : 'Something broke on our side'}
        description="Your money is safe, and we’re already fixing it."
        actions={
          <>
            <Button size="lg" isPending={isPending} onPress={tryAgain}>
              Try again
            </Button>
            <Button size="lg" variant="secondary" onPress={onStatus}>
              See what’s happening
            </Button>
            <p className="m-0 pt-8 text-p2 text-secondary">
              {isPending ? (
                'Trying again…'
              ) : (
                <>
                  We’ll try again in{' '}
                  <span className="tabular-nums">
                    {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
                  </span>
                </>
              )}
            </p>
          </>
        }
        className="px-0!"
      />
      {/* The countdown would be read out every second; this speaks only after a failed try. */}
      <p role="status" className="sr-only">
        {failures > 0 && !isPending && 'Still not working. We’ll keep trying.'}
      </p>
    </AppScreen>
  );
}
