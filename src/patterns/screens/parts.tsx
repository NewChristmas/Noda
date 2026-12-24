import { useState, type ReactNode } from 'react';
import { CaretLeft, CaretRight, Eye, EyeSlash } from 'lucevias';
import { Avatar } from '../../components/Avatar/Avatar';
import { IconButton } from '../../components/IconButton/IconButton';
import { ListItem } from '../../components/ListItem/ListItem';
import { Separator } from '../../components/Separator/Separator';
import { SocialButton } from '../../components/SocialButton/SocialButton';
import { Stepper } from '../../components/Stepper/Stepper';
import { Switch, type SwitchProps } from '../../components/Switch/Switch';
import { TextField, type TextFieldProps } from '../../components/TextField/TextField';

/** A whole screen: full height, one column of a comfortable width, 16 px from the edges. Not part of the library. */
export function AppScreen({
  tone = 'plain',
  footer,
  children,
}: {
  /** `plain` for a form on bg/primary, `tinted` for islands on bg/secondary. */
  tone?: 'plain' | 'tinted';
  /** A Bottom Action Bar or a Tab Bar: it runs the full width. */
  footer?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <main
      data-surface={tone === 'tinted' ? 'secondary' : undefined}
      className={`flex min-h-dvh flex-col text-primary ${tone === 'tinted' ? 'bg-secondary' : 'bg-primary'}`}
    >
      <div
        className={`mx-auto flex w-full flex-1 flex-col px-16 pt-8 pb-24 ${
          // A form reads best narrow; a settings page may be a little wider.
          tone === 'tinted' ? 'max-w-560 gap-16' : 'max-w-440 gap-24'
        }`}
      >
        {children}
      </div>
      {footer}
    </main>
  );
}

const signUpSteps = ['Account', 'Phone number', 'Passcode', 'Face ID'];

/** The top of a sign-up step: “Back” and where the person is. */
export function SignUpProgress({ step, onBack }: { step: number; onBack?: () => void }) {
  return (
    <div className="flex items-center gap-8">
      {/* The arrow, not the invisible edge of the button, lines up with the text below. */}
      <IconButton variant="ghost" icon={<CaretLeft />} aria-label="Back" onPress={onBack} className="-ms-12" />
      <Stepper variant="compact" size="sm" aria-label="Sign-up steps">
        {signUpSteps.map((title, i) => (
          <Stepper.Step
            key={title}
            title={title}
            status={i < step ? 'complete' : i === step ? 'current' : 'upcoming'}
          />
        ))}
      </Stepper>
    </div>
  );
}

export function ScreenTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="m-0 font-heading text-h3">{title}</h1>
      {children && <p className="m-0 text-p1 text-secondary">{children}</p>}
    </div>
  );
}

/** A password with a button that shows what was typed. */
export function PasswordField(props: TextFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      size="lg"
      {...props}
      type={visible ? 'text' : 'password'}
      endContent={
        <IconButton
          variant="ghost"
          size="sm"
          icon={visible ? <EyeSlash /> : <Eye />}
          aria-label={visible ? 'Hide password' : 'Show password'}
          onPress={() => setVisible(!visible)}
          className="-me-8"
        />
      }
    />
  );
}

/** Other ways in, quieter than the form: a line with words and a row of marks. */
export function SocialSignIn({ action }: { action: 'signIn' | 'signUp' }) {
  return (
    <div className="flex flex-col gap-16">
      <div className="flex items-center gap-12 text-p2 text-secondary">
        <Separator isDecorative className="flex-1" />
        {action === 'signIn' ? 'Or sign in with' : 'Or sign up with'}
        <Separator isDecorative className="flex-1" />
      </div>
      <div className="flex justify-center gap-12">
        <SocialButton provider="apple" action={action} isIconOnly />
        <SocialButton provider="google" action={action} isIconOnly />
        <SocialButton provider="facebook" action={action} isIconOnly />
      </div>
    </div>
  );
}

const RowIcon = ({ children }: { children: ReactNode }) => <Avatar icon={children} size={40} />;

/** A settings row that opens another screen. */
export function LinkRow({
  icon,
  title,
  description,
  value,
  onPress,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  value?: string;
  onPress?: () => void;
}) {
  return (
    <ListItem
      lines={description ? 2 : 1}
      title={title}
      description={description}
      startContent={<RowIcon>{icon}</RowIcon>}
      endContent={
        <span className="flex items-center gap-4 font-normal text-secondary [&_svg]:size-20">
          {value}
          <CaretRight aria-hidden />
        </span>
      }
      onPress={onPress ?? (() => {})}
    />
  );
}

/** A settings row with a switch. The whole row is the switch, so it is easy to hit. */
export function SwitchRow({
  icon,
  title,
  description,
  ...props
}: Omit<SwitchProps, 'children' | 'size' | 'labelPlacement'> & { icon?: ReactNode; title: string }) {
  return (
    <li className="flex min-h-56 items-center gap-16 px-16 py-8">
      {icon && <RowIcon>{icon}</RowIcon>}
      <Switch
        {...props}
        labelPlacement="start"
        description={description}
        className="w-full items-center! justify-between! gap-16!"
      >
        {title}
      </Switch>
    </li>
  );
}
