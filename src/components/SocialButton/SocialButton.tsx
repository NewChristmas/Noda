import { Button as AriaButton, type ButtonProps as AriaButtonProps, composeRenderProps } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../../utils/cx';
import { iconInset } from '../../utils/iconInset';
import { ProviderMark, providerNames, type SocialProvider } from './providers';

export type SocialButtonVariant = 'outline' | 'solid';
export type SocialButtonAction = 'continue' | 'signIn' | 'signUp';

export interface SocialButtonProps extends Omit<AriaButtonProps, 'children'> {
  /** Whose account the person signs in with: sets the mark and the name. */
  provider: SocialProvider;
  /** `outline`: the page colour with a border. `solid`: black in the light theme, white in the dark one. */
  variant?: SocialButtonVariant;
  /** The words: "Continue with…", "Sign in with…" or "Sign up with…". Providers allow only these three. */
  action?: SocialButtonAction;
  size?: 'md' | 'lg';
  /** Only the mark, in a square. The words stay as the accessible name. */
  isIconOnly?: boolean;
  /** Stretch to the container. */
  fullWidth?: boolean;
}

const variants: Record<SocialButtonVariant, string> = {
  outline:
    'border border-strong bg-primary text-primary data-hovered:border-strong-hover data-hovered:state-hover data-pressed:state-pressed',
  solid: 'bg-inverse text-inverse data-hovered:opacity-90 data-pressed:opacity-80',
};

const sizes = {
  md: { root: 'h-40 gap-8 text-p2', text: 'px-16', square: 'w-40' },
  lg: { root: 'h-48 gap-8 text-p1', text: 'px-20', square: 'w-48' },
};

const messages = {
  continue: 'socialButton.continue',
  signIn: 'socialButton.signIn',
  signUp: 'socialButton.signUp',
} as const;

/** Signs in with an account the person already has. The mark and the words follow the provider's rules. */
export function SocialButton({
  provider,
  variant = 'outline',
  action = 'continue',
  size = 'lg',
  isIconOnly,
  fullWidth,
  className,
  ...props
}: SocialButtonProps) {
  const t = useMessages();
  const s = sizes[size];
  const text = t(messages[action], { name: providerNames[provider] });
  return (
    <AriaButton
      aria-label={isIconOnly ? text : undefined}
      {...props}
      className={composeRenderProps(className, (cn) =>
        cx(
          'hit-area inline-flex max-w-full shrink-0 cursor-default items-center justify-center whitespace-nowrap rounded-(--shape-button-container) font-medium outline-none',
          'transition-[background-color,border-color,box-shadow,opacity,scale] duration-(--duration-fast) ease-standard press-scale motion-reduce:transition-none',
          'data-focus-visible:focus-ring data-disabled:opacity-50 [&_svg]:size-20 [&_svg]:shrink-0',
          variants[variant],
          s.root,
          isIconOnly ? s.square : cx(s.text, iconInset[size]),
          fullWidth && !isIconOnly && 'w-full',
          cn,
        ),
      )}
    >
      {({ isPending }) => (
        <>
          {isPending ? (
            <span data-icon className="inline-flex shrink-0 enter-pop">
              <Spinner size={20} aria-label={t('common.pending')} />
            </span>
          ) : (
            <ProviderMark provider={provider} />
          )}
          {!isIconOnly && <span className="min-w-0 truncate">{text}</span>}
        </>
      )}
    </AriaButton>
  );
}
