import { useState, type ReactNode } from 'react';
import { DeviceMobile, GearSix, Lock, UserFocus } from 'lucevias';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { AppScreen, SignUpProgress } from './parts';

const Reason = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <li className="flex items-start gap-12 text-p1 [&_svg]:size-20 [&_svg]:shrink-0 [&_svg]:translate-y-2 [&_svg]:text-icon-secondary">
    {icon}
    <span>{children}</span>
  </li>
);

/** Asks before the system does: a “no” in the system window is hard to undo, a “not now” here is not. */
export function FaceId({ onBack, onNext }: { onBack?: () => void; onNext?: () => void }) {
  const [isPending, setPending] = useState(false);
  const turnOn = () => {
    setPending(true);
    setTimeout(() => {
      setPending(false);
      onNext?.();
    }, 1200);
  };
  return (
    <AppScreen>
      <SignUpProgress step={3} onBack={onBack} />
      <div className="flex flex-1 flex-col items-center justify-center gap-24">
        <EmptyState
          size="lg"
          titleLevel={1}
          title="Sign in with a glance"
          description="Face ID replaces the passcode when you sign in and pay."
          media={
            <span className="flex size-96 items-center justify-center rounded-full bg-accent-subtle text-accent">
              <UserFocus aria-hidden className="size-48" />
            </span>
          }
          className="p-0!"
        />
        <ul className="m-0 flex list-none flex-col gap-16 p-0">
          <Reason icon={<DeviceMobile aria-hidden />}>Your face never leaves this phone</Reason>
          <Reason icon={<Lock aria-hidden />}>The passcode still works</Reason>
          <Reason icon={<GearSix aria-hidden />}>Turn it off any time in Settings</Reason>
        </ul>
      </div>
      <div className="flex flex-col gap-8">
        <Button size="lg" fullWidth isPending={isPending} onPress={turnOn}>
          Turn on Face ID
        </Button>
        <Button size="lg" variant="ghost" fullWidth isDisabled={isPending} onPress={onNext}>
          Not now
        </Button>
      </div>
    </AppScreen>
  );
}
