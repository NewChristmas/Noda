import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { useMessages } from '../LocaleProvider/useMessages';
import { Button, type ButtonProps } from '../Button/Button';
import { Marker, MarkerContent, MarkerIcon } from '../Marker/Marker';

export interface CheckpointProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** Figma "Label", for example "Checkpoint 3". */
  label: ReactNode;
  /** Adds the Restore button. */
  onRestore?: () => void;
  /** Label of the Restore button. */
  restoreLabel?: string;
  /** Extra content after the label, in place of the default Restore button. */
  children?: ReactNode;
}

/** A point in the conversation the user can go back to: a Marker separator with a label and a Restore button. */
export function Checkpoint({
  label,
  onRestore,
  restoreLabel: restoreLabelProp,
  children,
  className = '',
  ...props
}: CheckpointProps) {
  const t = useMessages();
  const restoreLabel = restoreLabelProp === undefined ? t('checkpoint.restore') : restoreLabelProp;
  return (
    <Marker variant="separator" className={className} {...props}>
      <MarkerContent className="inline-flex items-center gap-8">
        {label}
        {children ?? (onRestore && <CheckpointTrigger onPress={onRestore}>{restoreLabel}</CheckpointTrigger>)}
      </MarkerContent>
    </Marker>
  );
}

/** The leading icon of a checkpoint: `<CheckpointIcon><Flag /></CheckpointIcon>`. Place it inside `label`. */
export const CheckpointIcon = MarkerIcon;

/** Figma "Restore": Button outline sm. */
export function CheckpointTrigger({ children, ...props }: ButtonProps) {
  return (
    <Button variant="outline" size="sm" {...props}>
      {children}
    </Button>
  );
}
