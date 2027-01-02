import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import {
  Button as AriaButton,
  Input,
  TextField,
  composeRenderProps,
  type ButtonProps as AriaButtonProps,
} from 'react-aria-components';
import { ArrowUp } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { IconButton } from '../IconButton/IconButton';
import { cx } from '../../utils/cx';
import { useTitleId } from './Confirmation';

const AnswerContext = createContext<(value: string) => void>(() => {});
const NumberContext = createContext(1);

const row =
  'flex min-h-40 w-full gap-8 rounded-(--shape-list-box-item-container-sm) bg-fill-secondary px-8 text-p2 text-primary';

export interface ConfirmationOptionsProps extends Omit<ComponentPropsWithoutRef<'ol'>, 'children'> {
  /** The `value` of the pressed option. One press is the whole answer. */
  onAnswer?: (value: string) => void;
  /** `ConfirmationOption`s, and a `ConfirmationOwnAnswer` at the end if other answers are welcome. */
  children?: ReactNode;
}

/** Numbered answers to a question of the assistant. While the focus is in the card, the keys 1 to 9 answer too. */
export function ConfirmationOptions({ onAnswer, className, children, ...props }: ConfirmationOptionsProps) {
  const titleId = useTitleId();
  return (
    <AnswerContext.Provider value={(value) => onAnswer?.(value)}>
      <ol
        aria-labelledby={props['aria-label'] ? undefined : titleId}
        data-slot="confirmation-options"
        className={cx('m-0 flex min-w-0 basis-full list-none flex-col gap-4 p-0 [--hit-reach-y:2px]', className)}
        {...props}
      >
        {Children.toArray(children).map((child, i) => (
          <NumberContext.Provider key={isValidElement(child) ? child.key : i} value={i + 1}>
            {child}
          </NumberContext.Provider>
        ))}
      </ol>
    </AnswerContext.Provider>
  );
}

function OptionNumber() {
  return (
    <span
      aria-hidden
      data-slot="confirmation-number"
      // As high as a line of the answer, so it stays next to it when the text is enlarged.
      className="my-10 flex h-[1lh] min-w-16 shrink-0 items-center justify-center text-p2"
    >
      <span className="text-p3 text-secondary tabular-nums">{useContext(NumberContext)}</span>
    </span>
  );
}

const shortcut = (number: number) => (number < 10 ? String(number) : undefined);

export interface ConfirmationOptionProps extends Omit<AriaButtonProps, 'value'> {
  /** Goes to `onAnswer`. */
  value: string;
  /** What this answer means. */
  description?: ReactNode;
}

/** One answer. Its number comes from its place in the list. */
export function ConfirmationOption({
  value,
  description,
  className,
  children,
  onPress,
  ...props
}: ConfirmationOptionProps) {
  const answer = useContext(AnswerContext);
  const number = useContext(NumberContext);
  return (
    <li className="flex">
      <AriaButton
        {...props}
        data-confirmation-option
        aria-keyshortcuts={shortcut(number)}
        onPress={(e) => {
          onPress?.(e);
          answer(value);
        }}
        className={composeRenderProps(className, (cn) =>
          cx(
            row,
            'cursor-default items-start text-start outline-none transition-[background-color,scale] duration-(--duration-fast) ease-standard motion-reduce:transition-none',
            'data-hovered:state-hover data-pressed:state-pressed data-pressed:scale-[0.99] motion-reduce:data-pressed:scale-100',
            'data-focus-visible:focus-ring data-disabled:opacity-50',
            cn,
          ),
        )}
      >
        {composeRenderProps(children, (kids) => (
          <>
            <OptionNumber />
            <span className="flex min-w-0 flex-1 flex-col py-10 wrap-anywhere">
              <span>{kids}</span>
              {description && <span className="text-p3 text-secondary">{description}</span>}
            </span>
          </>
        ))}
      </AriaButton>
    </li>
  );
}

export interface ConfirmationOwnAnswerProps {
  /** Enter or the send button. Called with the trimmed text, never with an empty one. */
  onSubmit?: (text: string) => void;
  /** Defaults to "Something else". Also the name of the field. */
  placeholder?: string;
  isDisabled?: boolean;
  className?: string;
}

/** The last row of `ConfirmationOptions`: a field for an answer that is not in the list. Its number moves the focus there. */
export function ConfirmationOwnAnswer({ onSubmit, placeholder, isDisabled, className }: ConfirmationOwnAnswerProps) {
  const t = useMessages();
  const number = useContext(NumberContext);
  const [text, setText] = useState('');
  const label = placeholder ?? t('confirmation.ownAnswer');
  const answer = text.trim();
  const send = () => {
    if (answer) onSubmit?.(answer);
  };
  return (
    <li
      className={cx(
        row,
        'items-center has-[input:focus]:focus-ring-inset transition-[background-color] duration-(--duration-fast)',
        isDisabled && 'opacity-50',
        className,
      )}
    >
      <OptionNumber />
      <TextField
        aria-label={label}
        value={text}
        onChange={setText}
        isDisabled={isDisabled}
        className="flex min-w-0 flex-1"
      >
        <Input
          data-confirmation-option
          aria-keyshortcuts={shortcut(number)}
          placeholder={label}
          enterKeyHint="send"
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
            e.preventDefault();
            send();
          }}
          className="min-h-40 min-w-0 flex-1 text-ellipsis bg-transparent text-p2 text-primary outline-none placeholder:text-secondary"
        />
      </TextField>
      {answer && (
        <IconButton
          size="sm"
          icon={<ArrowUp aria-hidden />}
          aria-label={t('common.send')}
          isDisabled={isDisabled}
          onPress={send}
          className="-me-4 my-4 enter-pop"
        />
      )}
    </li>
  );
}
