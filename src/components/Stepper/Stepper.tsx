import { Children, createContext, useContext, type ReactNode } from 'react';
import { Button, Link } from 'react-aria-components';
import { Check, ExclamationMark } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { useTight } from '../../utils/useTight';

export type StepperOrientation = 'horizontal' | 'vertical';
export type StepperSize = 'sm' | 'md' | 'lg';
export type StepperType = 'number' | 'bullet';
export type StepStatus = 'complete' | 'current' | 'upcoming' | 'error';

const Context = createContext<{ orientation: StepperOrientation; size: StepperSize; type: StepperType }>({
  orientation: 'horizontal',
  size: 'md',
  type: 'number',
});

export interface StepperProps {
  /** Figma "Orientation". Use vertical below 600 px or for long labels. A horizontal stepper that does not fit turns vertical. */
  orientation?: StepperOrientation;
  /** Figma "Size": indicator 24, 32 or 40 px. */
  size?: StepperSize;
  /** Figma "Type": a number or a dot in the indicator. */
  type?: StepperType;
  /** Name of the list, for example "Checkout steps". */
  'aria-label'?: string;
  /** `Stepper.Step`s. */
  children?: ReactNode;
  className?: string;
}

/** Progress through an ordered flow. */
export function Stepper({
  orientation: preferred = 'horizontal',
  size = 'md',
  type = 'number',
  className = '',
  children,
  ...props
}: StepperProps) {
  const [list, room] = useTight<HTMLOListElement>(`${preferred} ${size} ${Children.count(children)}`);
  const orientation = room === undefined ? preferred : 'vertical';
  return (
    <Context.Provider value={{ orientation, size, type }}>
      <ol
        ref={list}
        {...props}
        className={`flex [counter-reset:step] ${orientation === 'vertical' ? 'flex-col' : 'items-start'} ${className}`}
      >
        {children}
      </ol>
    </Context.Provider>
  );
}

const indicator: Record<StepperSize, string> = {
  sm: 'size-24 text-p3 [&_svg]:size-14',
  md: 'size-32 text-p2 [&_svg]:size-16',
  lg: 'size-40 text-p1 [&_svg]:size-18',
};
const rowH: Record<StepperSize, string> = { sm: 'h-24', md: 'h-32', lg: 'h-40' };
// Centres the first line of the label (20 px) on the indicator. With a description, the large size centres both lines.
const labelOffset: Record<StepperSize, string> = { sm: 'pt-2', md: 'pt-6', lg: 'pt-10' };
const dot: Record<StepperSize, string> = { sm: 'size-8', md: 'size-10', lg: 'size-12' };
const tone: Record<StepStatus, string> = {
  complete: 'bg-accent text-on-color',
  current: 'border-2 border-accent text-accent',
  upcoming: 'border-2 border-strong text-secondary',
  error: 'bg-status-danger text-on-color',
};
const titleTone: Record<StepStatus, string> = {
  complete: 'text-primary',
  current: 'text-primary',
  upcoming: 'text-secondary',
  error: 'text-status-danger',
};
const statusText = {
  complete: 'common.completed',
  error: 'common.error',
  current: undefined,
  upcoming: undefined,
} as const;

export interface StepProps {
  /** Figma "Status". */
  status?: StepStatus;
  /** Figma "Title". */
  title: ReactNode;
  /** Figma "Description". */
  description?: ReactNode;
  /** Makes the title a link (a step the user may go back to). */
  href?: string;
  /** Makes the title a button. */
  onPress?: () => void;
}

function Step({ status = 'upcoming', title, description, href, onPress }: StepProps) {
  const t = useMessages();
  const { orientation, size, type } = useContext(Context);
  const vertical = orientation === 'vertical';
  const state = statusText[status];
  const titleCn = `rounded-4 text-left text-p2 font-medium outline-none data-focus-visible:focus-ring ${titleTone[status]}`;
  const label = (
    <>
      {title}
      {state && <span className="sr-only">, {t(state)}</span>}
    </>
  );
  const connector = `group-last/step:hidden transition-colors duration-(--duration-slow) ease-standard motion-reduce:transition-none ${status === 'complete' ? 'bg-accent' : 'bg-(--border-color-primary)'}`;
  return (
    <li
      aria-current={status === 'current' ? 'step' : undefined}
      className={`group/step flex [counter-increment:step] ${vertical ? 'gap-12' : 'flex-1 items-start gap-8 last:flex-none'}`}
    >
      <div className={`flex shrink-0 ${vertical ? 'flex-col items-center' : ''}`}>
        <span
          aria-hidden
          className={`flex items-center justify-center rounded-full font-medium transition-[background-color,border-color,color] duration-(--duration-medium) ease-standard motion-reduce:transition-none ${indicator[size]} ${tone[status]}`}
        >
          {/* The check or the error mark pops in when a step changes status. */}
          {status === 'complete' ? (
            <Check key="c" className="enter-pop" />
          ) : status === 'error' ? (
            <ExclamationMark key="e" className="enter-pop" />
          ) : type === 'bullet' ? (
            <span className={`rounded-full bg-current ${dot[size]}`} />
          ) : (
            <span className="after:content-[counter(step)]" />
          )}
        </span>
        {vertical && <span aria-hidden className={`my-4 min-h-16 w-2 flex-1 ${connector}`} />}
      </div>
      <div
        className={`flex min-w-0 flex-col ${size === 'lg' && description ? 'pt-1' : labelOffset[size]} ${vertical ? 'break-words' : ''} ${vertical ? 'pb-24 group-last/step:pb-0' : ''}`}
      >
        {href ? (
          <Link href={href} className={titleCn}>
            {label}
          </Link>
        ) : onPress ? (
          <Button onPress={onPress} className={titleCn}>
            {label}
          </Button>
        ) : (
          <span className={titleCn}>{label}</span>
        )}
        {description && <span className="text-p3 text-secondary">{description}</span>}
      </div>
      {/* Same height as the indicator, so the line is centred on it whatever the description. 12 px from the label and from the next step. */}
      {!vertical && (
        <span aria-hidden className={`flex min-w-16 flex-1 items-center group-last/step:hidden ${rowH[size]}`}>
          <span className={`ms-4 me-12 h-2 flex-1 ${connector}`} />
        </span>
      )}
    </li>
  );
}

Stepper.Step = Step;
