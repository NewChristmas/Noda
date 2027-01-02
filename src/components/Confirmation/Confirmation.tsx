import { createContext, useContext, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { CheckCircle, Prohibit } from 'lucevias';
import { Button, type ButtonProps } from '../Button/Button';
import { TraceIcon, TraceLine, TraceTitle } from '../Trace/Trace';

export type ConfirmationState = 'requested' | 'accepted' | 'rejected';

const StateContext = createContext<{ state: ConfirmationState; icon?: ReactNode }>({ state: 'requested' });

export interface ConfirmationProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** The request's own icon (the one in `ConfirmationIcon`), reused on the answered line. Falls back to check-circle / prohibit. */
  icon?: ReactNode;
  /** Figma "State". Decides which of `ConfirmationRequest`, `ConfirmationAccepted` and `ConfirmationRejected` is shown. */
  state?: ConfirmationState;
  children?: ReactNode;
}

/** Asks the user to approve an action. While `requested` it is a 1 px card; once answered only a Trace line remains. Changes are announced politely. */
export function Confirmation({ state = 'requested', icon, className = '', children, ...props }: ConfirmationProps) {
  const card =
    'flex flex-wrap items-center gap-16 rounded-(--shape-confirmation-container) border border-secondary px-16 py-12';
  return (
    <StateContext.Provider value={{ state, icon }}>
      <div
        aria-live="polite"
        data-slot="confirmation"
        data-state={state}
        className={`${state === 'requested' ? card : ''} ${className}`}
        {...props}
      >
        {children}
      </div>
    </StateContext.Provider>
  );
}

const when =
  (match: ConfirmationState) =>
  ({ children }: { children?: ReactNode }) =>
    useContext(StateContext).state === match ? children : null;

/** Content shown only while the request is open: icon, title and actions. */
export const ConfirmationRequest = when('requested');

function Answered({ icon, children }: { icon: ReactNode; children?: ReactNode }) {
  return (
    <TraceLine>
      <TraceIcon>{icon}</TraceIcon>
      <TraceTitle>{children}</TraceTitle>
    </TraceLine>
  );
}

/** Shown after approval: a Trace line with the request's icon, e.g. "Ran npm install". */
export function ConfirmationAccepted({ children }: { children?: ReactNode }) {
  const { state, icon } = useContext(StateContext);
  return state === 'accepted' ? <Answered icon={icon ?? <CheckCircle />}>{children}</Answered> : null;
}

/** Shown after denial: a Trace line with the request's icon, e.g. "Denied npm install". */
export function ConfirmationRejected({ children }: { children?: ReactNode }) {
  const { state, icon } = useContext(StateContext);
  return state === 'rejected' ? <Answered icon={icon ?? <Prohibit />}>{children}</Answered> : null;
}

/** Figma "Media": 16 px icon, nudged 2 px down to centre on the first title line. */
export function ConfirmationIcon({ className = '', ...props }: ComponentPropsWithoutRef<'span'>) {
  return (
    <span
      aria-hidden
      data-slot="confirmation-icon"
      className={`mt-2 flex size-16 self-start shrink-0 items-center justify-center text-icon-primary [&_svg]:size-16 ${className}`}
      {...props}
    />
  );
}

/** Title and description, stacked. */
export function ConfirmationContent({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      data-slot="confirmation-content"
      className={`flex min-w-0 flex-[1_1_160px] flex-col gap-4 ${className}`}
      {...props}
    />
  );
}

export function ConfirmationTitle({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      data-slot="confirmation-title"
      className={`line-clamp-1 w-fit max-w-full text-p2 wrap-anywhere font-medium text-primary ${className}`}
      {...props}
    />
  );
}

export function ConfirmationDescription({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      data-slot="confirmation-description"
      className={`line-clamp-2 text-p2 wrap-anywhere text-secondary ${className}`}
      {...props}
    />
  );
}

export function ConfirmationActions({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      data-slot="confirmation-actions"
      className={`flex max-w-full flex-wrap items-center gap-8 ${className}`}
      {...props}
    />
  );
}

/** Button sm. Deny = `variant="outline"`, Approve = the default (primary). */
export function ConfirmationAction(props: ButtonProps) {
  return <Button size="sm" {...props} />;
}
