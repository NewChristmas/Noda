import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { CheckCircle, Prohibit } from 'lucevias';
import { Button, type ButtonProps } from '../Button/Button';
import { TraceDescription, TraceIcon, TraceLine, TraceTitle } from '../Trace/Trace';
import { cx } from '../../utils/cx';

export type ConfirmationState = 'requested' | 'accepted' | 'rejected';

const StateContext = createContext<{ state: ConfirmationState; icon?: ReactNode; titleId?: string }>({
  state: 'requested',
});

/** The title names the list of answers. */
export const useTitleId = () => useContext(StateContext).titleId;

/** A number key answers the question: it presses the option with this number, or moves to the field for an own answer. */
function pressNumber(e: KeyboardEvent<HTMLElement>) {
  if (!/^[1-9]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const target = e.target as HTMLElement;
  // A digit typed into a field stays a digit. A popup of the card is outside of it in the page.
  if (!e.currentTarget.contains(target) || target.matches('input, textarea, select, [contenteditable]')) return;
  const option = e.currentTarget.querySelectorAll<HTMLElement>('[data-confirmation-option]')[Number(e.key) - 1];
  if (!option) return;
  e.preventDefault();
  if (option.matches('input')) option.focus();
  else option.click();
}

export interface ConfirmationProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** The request's own icon (the one in `ConfirmationIcon`), reused on the answered line. Falls back to check-circle / prohibit. */
  icon?: ReactNode;
  /** Figma "State". Decides which of `ConfirmationRequest`, `ConfirmationAccepted` and `ConfirmationRejected` is shown. */
  state?: ConfirmationState;
  children?: ReactNode;
}

/** Asks the user to approve an action. While `requested` it is a 1 px card; once answered only a Trace line remains. Changes are announced politely. */
export function Confirmation({
  state = 'requested',
  icon,
  className,
  children,
  onKeyDown,
  onFocus,
  onBlur,
  ...props
}: ConfirmationProps) {
  const titleId = useId();
  const root = useRef<HTMLDivElement>(null);
  const hasFocus = useRef(false);
  // The pressed button goes away with the card. The answered line takes the focus, so the keyboard goes on from here.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new state removes the button.
  useLayoutEffect(() => {
    if (hasFocus.current && document.activeElement === document.body) root.current?.focus();
  }, [state]);
  return (
    <StateContext.Provider value={{ state, icon, titleId }}>
      <div
        ref={root}
        tabIndex={-1}
        aria-live="polite"
        data-slot="confirmation"
        data-state={state}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!e.defaultPrevented) pressNumber(e);
        }}
        onFocus={(e) => {
          hasFocus.current = true;
          onFocus?.(e);
        }}
        onBlur={(e) => {
          hasFocus.current = false;
          onBlur?.(e);
        }}
        className={cx(
          'group/confirmation outline-none',
          state === 'requested' &&
            'flex flex-wrap items-center gap-16 rounded-(--shape-confirmation-container) border border-secondary px-16 py-12',
          className,
        )}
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

export interface ConfirmationAnsweredProps {
  /** What happened, e.g. "Ran npm install" or "You chose PostgreSQL". */
  children?: ReactNode;
  /** A quieter note after it: how long the permission lasts, or the question that was answered. */
  description?: ReactNode;
}

function Answered({ icon, description, children }: ConfirmationAnsweredProps & { icon: ReactNode }) {
  return (
    <TraceLine>
      <TraceIcon>{icon}</TraceIcon>
      <TraceTitle>{children}</TraceTitle>
      {description && <TraceDescription>{description}</TraceDescription>}
    </TraceLine>
  );
}

/** Shown after approval: a Trace line with the request's icon, e.g. "Ran npm install". */
export function ConfirmationAccepted(props: ConfirmationAnsweredProps) {
  const { state, icon } = useContext(StateContext);
  return state === 'accepted' ? <Answered icon={icon ?? <CheckCircle />} {...props} /> : null;
}

/** Shown after denial: a Trace line with the request's icon, e.g. "Denied npm install". */
export function ConfirmationRejected(props: ConfirmationAnsweredProps) {
  const { state, icon } = useContext(StateContext);
  return state === 'rejected' ? <Answered icon={icon ?? <Prohibit />} {...props} /> : null;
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

/** Title, description and `ConfirmationDuration`, stacked. */
export function ConfirmationContent({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      data-slot="confirmation-content"
      className={`flex min-w-0 flex-[1_1_160px] flex-col gap-4 ${className}`}
      {...props}
    />
  );
}

/** One line. A question with `ConfirmationOptions` is shown whole. */
export function ConfirmationTitle({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  const id = useTitleId();
  return (
    <div
      id={id}
      data-slot="confirmation-title"
      className={`line-clamp-1 group-has-[[data-slot=confirmation-options]]/confirmation:line-clamp-none w-fit max-w-full text-p2 wrap-anywhere font-medium text-primary ${className}`}
      {...props}
    />
  );
}

export function ConfirmationDescription({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      data-slot="confirmation-description"
      className={`line-clamp-2 group-has-[[data-slot=confirmation-options]]/confirmation:line-clamp-none text-p2 wrap-anywhere text-secondary ${className}`}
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
