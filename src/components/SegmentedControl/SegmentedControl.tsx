import { createContext, useContext, useId, type Key } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Radio, RadioGroup, composeRenderProps, type RadioGroupProps, type RadioProps } from 'react-aria-components';
import { cx } from '../../utils/cx';
import { ellipsis } from '../../utils/label';

export type SegmentedControlSize = 'sm' | 'md' | 'lg';
export type SegmentedControlVariant = 'default' | 'ghost' | 'glass';

export interface SegmentedControlProps extends Omit<RadioGroupProps, 'orientation'> {
  size?: SegmentedControlSize;
  variant?: SegmentedControlVariant;
  /** Figma "selectedKey": same as `value`. */
  selectedKey?: string | null;
  defaultSelectedKey?: string;
  onSelectionChange?: (key: Key) => void;
}

/** One option. Icon-only segments need `aria-label`. */
export type SegmentedControlItemProps = RadioProps;

const Ctx = createContext<{ size: SegmentedControlSize; variant: SegmentedControlVariant; id: string }>({
  size: 'md',
  variant: 'default',
  id: '',
});

const tracks: Record<SegmentedControlVariant, string> = {
  default: 'bg-(--fill-track,var(--background-color-secondary))',
  ghost: '',
  glass: 'glass',
};

const thumbs: Record<SegmentedControlVariant, string> = {
  default: 'bg-primary shadow-1',
  ghost: 'bg-tertiary',
  glass: 'bg-(--noda-neutral-50)/70 shadow-1 dark:bg-(--noda-neutral-50)/20',
};

const track: Record<SegmentedControlSize, string> = {
  sm: 'h-32 rounded-(--shape-segmented-control-container-sm)',
  md: 'h-40 rounded-(--shape-segmented-control-container-md)',
  lg: 'h-48 rounded-(--shape-segmented-control-container-lg)',
};

// The side padding is 8 px more than here: a 4 px spacer and the 4 px gap (see `spacers`).
const item: Record<SegmentedControlSize, string> = {
  sm: 'px-4 text-p3 [&_svg]:size-16 rounded-(--shape-segment-container-sm)',
  md: 'px-4 text-p2 font-medium [&_svg]:size-16 rounded-(--shape-segment-container-md)',
  lg: 'px-8 text-p2 font-medium [&_svg]:size-16 rounded-(--shape-segment-container-lg)',
};

// When there is no room the spacers give way first (12 to 8 px at the sides), then the label ends in an ellipsis.
const spacers = 'before:w-4 before:min-w-0 before:shrink-[9999] after:w-4 after:min-w-0 after:shrink-[9999]';

export function SegmentedControl({
  size = 'md',
  variant = 'default',
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  className,
  ...props
}: SegmentedControlProps) {
  const id = useId();
  return (
    <MotionConfig reducedMotion="user">
      <Ctx.Provider value={{ size, variant, id }}>
        <RadioGroup
          {...props}
          orientation="horizontal"
          value={selectedKey}
          defaultValue={defaultSelectedKey}
          onChange={(v) => {
            props.onChange?.(v);
            onSelectionChange?.(v);
          }}
          className={composeRenderProps(className, (cn) =>
            [
              // Equal columns. A control that hugs its content is as wide as its longest label needs.
              'isolate grid w-full auto-cols-fr grid-flow-col items-stretch gap-2 p-2',
              // A separator is not a column of its own.
              'has-[>[data-separator]]:flex',
              tracks[variant],
              track[size],
              cn,
            ].join(' '),
          )}
        />
      </Ctx.Provider>
    </MotionConfig>
  );
}

export function SegmentedControlItem({ className, children, ...props }: SegmentedControlItemProps) {
  const { size, variant, id } = useContext(Ctx);
  return (
    <Radio
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'group/segment relative flex min-w-0 flex-1 cursor-default items-center justify-center gap-4 whitespace-nowrap outline-none',
          'text-secondary transition-[color,background-color] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
          'data-selected:text-primary data-hovered:not-data-selected:not-data-disabled:bg-state-hover data-hovered:not-data-selected:not-data-disabled:text-primary',
          'data-disabled:text-disabled data-disabled:data-selected:text-disabled data-focus-visible:focus-ring',
          spacers,
          item[size],
          cn,
        ),
      )}
    >
      {(rp) => (
        <>
          {/* The group isolates, not the item: the thumb slides under every label and never covers one on its way. */}
          {/* RAC's SelectionIndicator does not support RadioGroup, so the sliding thumb is a shared motion layout. */}
          {rp.isSelected && (
            <motion.span
              layoutId={`segment-${id}`}
              transition={{ type: 'spring', bounce: 0.15, duration: 0.35 }}
              className={`absolute inset-0 -z-10 rounded-[inherit] ${
                rp.isDisabled ? 'bg-state-disabled' : thumbs[variant]
              }`}
            />
          )}
          {ellipsis(typeof children === 'function' ? children(rp) : children)}
        </>
      )}
    </Radio>
  );
}

export function SegmentedControlSeparator() {
  return <span aria-hidden data-separator="" className="h-16 w-1 shrink-0 self-center bg-(--border-color-primary)" />;
}

SegmentedControl.Item = SegmentedControlItem;
SegmentedControl.Separator = SegmentedControlSeparator;
