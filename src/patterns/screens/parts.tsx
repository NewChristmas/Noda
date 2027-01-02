import { useState, type ReactNode } from 'react';
import {
  ArrowsLeftRight,
  CaretLeft,
  CaretRight,
  ChartBar,
  CreditCard,
  EnvelopeSimple,
  Eye,
  EyeSlash,
  Folder,
  GearSix,
  House,
  Kanban,
  MagnifyingGlass,
  PencilSimple,
  Question,
  Robot,
  User,
  UsersThree,
} from 'lucevias';
import { AppLayout } from '../../components/AppLayout/AppLayout';
import { Avatar, type AvatarColor } from '../../components/Avatar/Avatar';
import { BottomActionBar } from '../../components/BottomActionBar/BottomActionBar';
import { Checkbox, type CheckboxProps } from '../../components/Checkbox/Checkbox';
import { IconButton } from '../../components/IconButton/IconButton';
import { ListItem } from '../../components/ListItem/ListItem';
import { Separator } from '../../components/Separator/Separator';
import { NavItem, Sidebar, SidebarProfile } from '../../components/Sidebar/Sidebar';
import { SocialButton } from '../../components/SocialButton/SocialButton';
import { Stepper } from '../../components/Stepper/Stepper';
import { Switch, type SwitchProps } from '../../components/Switch/Switch';
import { TabBar, TabBarItem } from '../../components/TabBar/TabBar';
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

/** “Back” at the top of a screen. The arrow, not the invisible edge of the button, lines up with the text below. */
export function BackButton({ onPress }: { onPress?: () => void }) {
  return <IconButton variant="ghost" icon={<CaretLeft />} aria-label="Back" onPress={onPress} className="-ms-12" />;
}

/** The first level of the app on a phone. */
export function AppTabs({ selected }: { selected?: 'home' | 'cards' | 'payments' | 'profile' }) {
  return (
    <TabBar>
      <TabBarItem href="#home" icon={<House />} isSelected={selected === 'home'}>
        Home
      </TabBarItem>
      <TabBarItem href="#cards" icon={<CreditCard />} isSelected={selected === 'cards'}>
        Cards
      </TabBarItem>
      <TabBarItem href="#payments" icon={<ArrowsLeftRight />} isSelected={selected === 'payments'}>
        Payments
      </TabBarItem>
      <TabBarItem href="#profile" icon={<User />} isSelected={selected === 'profile'}>
        Profile
      </TabBarItem>
    </TabBar>
  );
}

/** A screen inside the app: the sidebar on a computer, the tabs on a phone. The content fills the height that is left. */
export function AppFrame({ children }: { children?: ReactNode }) {
  return (
    <div className="h-dvh">
      <AppLayout
        sidebar={
          <Sidebar
            logo="N"
            brand="Northwind"
            footer={
              <>
                <NavItem label="Settings" icon={<GearSix />} href="#settings" />
                <NavItem label="Help" icon={<Question />} href="#help" />
              </>
            }
            profile={<SidebarProfile name="Aleksey Kolesnikov" email="aleksey@example.com" />}
          >
            <NavItem label="Home" icon={<House />} href="#home" />
            <NavItem label="Cards" icon={<CreditCard />} href="#cards" />
            <NavItem label="Payments" icon={<ArrowsLeftRight />} href="#payments" />
            <NavItem label="Team" icon={<UsersThree />} href="#team" />
          </Sidebar>
        }
        bottomNav={<AppTabs />}
      >
        {/* The end side crosses the 10 px that App Layout keeps for its scroll bar, so the content is in the middle. */}
        <div className="-me-10 flex min-h-[calc(100dvh-48px-var(--bottom-nav-height,0px))] flex-col">{children}</div>
      </AppLayout>
    </div>
  );
}

export type Agent = 'Researcher' | 'Analyst' | 'Writer' | 'Mail assistant';
export const agents: Record<Agent, { icon: ReactNode; color: AvatarColor }> = {
  Researcher: { icon: <MagnifyingGlass />, color: 'blue' },
  Analyst: { icon: <ChartBar />, color: 'teal' },
  Writer: { icon: <PencilSimple />, color: 'purple' },
  'Mail assistant': { icon: <EnvelopeSimple />, color: 'orange' },
};

/** Runs once no dialog is on the page: until then it holds the focus. For a button that is gone when its dialog closes. */
export function afterDialog(run: () => void) {
  const timer = setInterval(() => {
    if (document.querySelector('[role=dialog]')) return;
    clearInterval(timer);
    run();
  }, 50);
  return () => clearInterval(timer);
}

/** An app where agents do the work. `waiting` tasks need the person, so the number is in sight from every section. */
export function AgentsFrame({ waiting, children }: { waiting: number; children?: ReactNode }) {
  return (
    <div className="h-dvh">
      <AppLayout
        sidebar={
          <Sidebar
            logo="N"
            brand="Northwind"
            footer={
              <>
                <NavItem label="Settings" icon={<GearSix />} href="#settings" />
                <NavItem label="Help" icon={<Question />} href="#help" />
              </>
            }
            profile={<SidebarProfile name="Aleksey Kolesnikov" email="aleksey@example.com" />}
          >
            <NavItem label="Tasks" icon={<Kanban />} href="#tasks" badge={waiting || undefined} isSelected />
            <NavItem label="Agents" icon={<Robot />} href="#agents" />
            <NavItem label="Files" icon={<Folder />} href="#files" />
          </Sidebar>
        }
        bottomNav={
          <TabBar>
            <TabBarItem href="#tasks" icon={<Kanban />} notification={waiting || undefined} isSelected>
              Tasks
            </TabBarItem>
            <TabBarItem href="#agents" icon={<Robot />}>
              Agents
            </TabBarItem>
            <TabBarItem href="#files" icon={<Folder />}>
              Files
            </TabBarItem>
            <TabBarItem href="#settings" icon={<GearSix />}>
              Settings
            </TabBarItem>
          </TabBar>
        }
      >
        {/* The end side crosses the 10 px that App Layout keeps for its scroll bar, so the content is in the middle. */}
        <div className="-me-10">{children}</div>
      </AppLayout>
    </div>
  );
}

/** The main button of a tinted screen, under the thumb: it stays at the bottom while the content scrolls. */
export function MainAction({ children }: { children: ReactNode }) {
  return <BottomActionBar className="-mx-16 mt-auto -mb-24">{children}</BottomActionBar>;
}

const signUpSteps = ['Account', 'Phone number', 'Passcode', 'Face ID'];

/** The top of a sign-up step: “Back” and where the person is. */
export function SignUpProgress({ step, onBack }: { step: number; onBack?: () => void }) {
  return (
    <div className="flex items-center gap-8">
      <BackButton onPress={onBack} />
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
      <Separator>{action === 'signIn' ? 'Or sign in with' : 'Or sign up with'}</Separator>
      <div className="flex justify-center gap-12">
        <SocialButton provider="apple" action={action} isIconOnly />
        <SocialButton provider="google" action={action} isIconOnly />
        <SocialButton provider="facebook" action={action} isIconOnly />
      </div>
    </div>
  );
}

/** A large icon above the title of a screen that asks for something. */
export const IconBadge = ({ children }: { children: ReactNode }) => (
  <span
    aria-hidden
    className="flex size-96 items-center justify-center rounded-full bg-accent-subtle text-accent [&_svg]:size-48"
  >
    {children}
  </span>
);

/** Short facts that answer “why?” and “what happens to it?”, before the person has to ask. */
export const Reasons = ({ children }: { children: ReactNode }) => (
  <ul className="m-0 flex list-none flex-col gap-16 p-0">{children}</ul>
);

export const Reason = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <li className="flex items-start gap-12 text-p1 [&_svg]:size-20 [&_svg]:shrink-0 [&_svg]:translate-y-2 [&_svg]:text-icon-secondary">
    {icon}
    <span>{children}</span>
  </li>
);

/** The icon at the start of a row. */
export const RowIcon = ({ children }: { children: ReactNode }) => <Avatar icon={children} size={40} />;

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

/** A row to tick, with a value at the end. The row is as tall as a finger needs. */
export function CheckRow({
  title,
  endContent,
  ...props
}: Omit<CheckboxProps, 'children' | 'className' | 'size'> & { title: string; endContent?: ReactNode }) {
  return (
    <li className="flex min-h-56 items-center gap-16 px-16 py-8">
      <Checkbox {...props} className="min-w-0 flex-1 py-4">
        {title}
      </Checkbox>
      {endContent && <span className="flex shrink-0 items-center gap-8 text-p2 tabular-nums">{endContent}</span>}
    </li>
  );
}

/** Dollars for a sentence or a row. Cents only when there are some, or when `cents` asks for them. */
export const usd = (value: number, cents = !Number.isInteger(value)) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents ? 2 : 0 }).format(
    value,
  );

/** Splits a sum by weights, to the cent. It rounds the running total, so the parts always add up to the sum. */
export function shareOut(sum: number, weights: number[]) {
  const cents = Math.round(sum * 100);
  const all = weights.reduce((a, b) => a + b, 0);
  let weight = 0;
  let given = 0;
  return weights.map((w) => {
    weight += w;
    const upTo = all ? Math.round((cents * weight) / all) : 0;
    const part = upTo - given;
    given = upTo;
    return part / 100;
  });
}

export type Person = 'me' | 'maria' | 'leo' | 'kim';

/** The people who share the money. */
export const people: Record<Person, { name: string; short: string; color: AvatarColor }> = {
  me: { name: 'Aleksey Kolesnikov', short: 'You', color: 'blue' },
  maria: { name: 'Maria Sokolova', short: 'Maria', color: 'orange' },
  leo: { name: 'Leo Martin', short: 'Leo', color: 'teal' },
  kim: { name: 'Kim Tran', short: 'Kim', color: 'purple' },
};
export const everyone = Object.keys(people) as Person[];

export interface Expense {
  id: string;
  title: string;
  date: string;
  paidBy: Person;
  /** What each person owes for it. */
  shares: Partial<Record<Person, number>>;
}
