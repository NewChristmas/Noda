import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import {
  Button as AriaButton,
  Disclosure as AriaDisclosure,
  DisclosureGroup as AriaDisclosureGroup,
  DisclosurePanel,
  Heading,
  type DisclosureGroupProps as AriaDisclosureGroupProps,
  type DisclosureProps as AriaDisclosureProps,
} from 'react-aria-components';
import { CaretRight } from 'lucevias';
import { SPRING } from '../../utils/spring';

export type DisclosureSize = 'sm' | 'md';

// Same spring as Accordion, so the two feel identical.
const motion = 'transition-[height,transform] duration-[400ms] ease-(--accordion-spring) motion-reduce:transition-none';

const sizes: Record<DisclosureSize, { trigger: string; panel: string }> = {
  sm: {
    trigger: 'gap-8 rounded-(--shape-disclosure-trigger-sm) p-8 text-p2 font-medium [&_svg]:size-16',
    panel: 'pl-32 text-p3',
  },
  md: {
    trigger: 'gap-8 rounded-(--shape-disclosure-trigger-md) p-12 text-p1 font-medium [&_svg]:size-20',
    panel: 'pl-40 text-p2',
  },
};

const SizeCtx = createContext<DisclosureSize>('md');

export interface DisclosureProps extends Omit<AriaDisclosureProps, 'className' | 'children'> {
  size?: DisclosureSize;
  /** `Disclosure.Trigger` and `Disclosure.Panel`. */
  children?: ReactNode;
  className?: string;
}

export function Disclosure({ size = 'md', className, children, ...props }: DisclosureProps) {
  return (
    <SizeCtx.Provider value={size}>
      <AriaDisclosure
        {...props}
        style={{ '--accordion-spring': SPRING } as CSSProperties}
        className={`group flex flex-col ${className ?? ''}`}
      >
        {children}
      </AriaDisclosure>
    </SizeCtx.Provider>
  );
}

export interface DisclosureTriggerProps {
  /** Figma "Title". */
  children?: ReactNode;
  /** Heading level of the trigger (the button sits inside it). */
  level?: number;
  className?: string;
}

/** The trigger row: a button inside a heading, with a chevron that turns when the panel opens. */
Disclosure.Trigger = function DisclosureTrigger({ level = 3, className, children }: DisclosureTriggerProps) {
  const s = sizes[useContext(SizeCtx)];
  return (
    <Heading level={level}>
      <AriaButton
        slot="trigger"
        className={`flex w-full cursor-default items-center text-left text-primary outline-none transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard data-hovered:state-hover data-pressed:state-pressed data-focus-visible:focus-ring data-disabled:text-disabled ${s.trigger} ${className ?? ''}`}
      >
        <CaretRight
          aria-hidden
          className={`shrink-0 text-icon-secondary group-data-disabled:text-icon-disabled group-data-expanded:rotate-90 ${motion}`}
        />
        <span className="min-w-0 flex-1 break-words">{children}</span>
      </AriaButton>
    </Heading>
  );
};

/** Figma "Slot": panel content, lined up with the title. */
Disclosure.Panel = function DisclosurePanelSlot({ className, children }: { children?: ReactNode; className?: string }) {
  const s = sizes[useContext(SizeCtx)];
  return (
    <DisclosurePanel role="region" className={`h-(--disclosure-panel-height) overflow-hidden ${motion}`}>
      <div
        className={`pt-4 break-words text-secondary group-data-disabled:text-disabled ${s.panel} ${className ?? ''}`}
      >
        {children}
      </div>
    </DisclosurePanel>
  );
};

export type DisclosureGroupProps = Omit<AriaDisclosureGroupProps, 'className'> & { className?: string };

/** Figma "Group": stacks Disclosures, 4 px apart. */
export function DisclosureGroup({ className, ...props }: DisclosureGroupProps) {
  return <AriaDisclosureGroup {...props} className={`flex flex-col gap-4 ${className ?? ''}`} />;
}
