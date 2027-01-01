import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { Button } from '../Button/Button';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { Switch } from '../Switch/Switch';
import { TextField } from '../TextField/TextField';
import {
  Companion,
  type CompanionActions,
  type CompanionMood,
  type CompanionShape,
  type CompanionTemper,
} from './Companion';

const moods = {
  Talk: ['calm', 'greeting', 'listening', 'agreeing', 'disagreeing', 'curious', 'winking', 'sly'],
  Work: ['thinking', 'writing', 'focused', 'doubtful', 'confused', 'relieved', 'proud', 'tired'],
  Joy: ['happy', 'laughing', 'excited', 'tender', 'hopeful', 'dreamy', 'shy', 'surprised'],
  Trouble: ['sad', 'guilty', 'worried', 'scared', 'offended', 'angry', 'bored', 'asleep'],
  Playful: [
    'skeptical',
    'suggestive',
    'sideEye',
    'cool',
    'speechless',
    'allFine',
    'hidingPain',
    'impressed',
    'mindBlown',
    'calculating',
    'inTears',
    'frozen',
  ],
  Password: ['lookingAway', 'peeking'],
} satisfies Record<string, CompanionMood[]>;

const shapes: CompanionShape[] = [
  'circle',
  'square',
  'leaf',
  'pill',
  'arch',
  'pebble',
  'triangle',
  'hexagon',
  'drop',
  'cloud',
  'clover',
  'flower',
];

const range = (min: number, max: number, step: number) => ({ control: { type: 'range', min, max, step } }) as const;

const meta = {
  title: 'Animation/Companion',
  component: Companion,
  args: { mood: 'calm', shape: 'square', color: '#7cc8ff', size: 200, face: 'brows', surface: 'soft', temper: 'even' },
  argTypes: {
    mood: { control: 'select', options: Object.values(moods).flat() },
    shape: { control: 'select', options: shapes },
    color: { control: 'color' },
    size: range(24, 320, 4),
    face: { control: 'inline-radio', options: ['eyes', 'brows', 'full'] },
    surface: { control: 'inline-radio', options: ['soft', 'flat'] },
    temper: { control: 'inline-radio', options: ['even', 'lively', 'shy', 'grumpy'] },
    intensity: range(0.4, 1.3, 0.05),
    browWeight: range(0.7, 1.8, 0.05),
    stretchX: range(0.8, 1.2, 0.01),
    stretchY: range(0.8, 1.2, 0.01),
    lookAt: { control: 'inline-radio', options: ['pointer', 'around', 'ahead'] },
    isPlayful: { control: 'boolean' },
    sleepAfter: range(0, 60, 1),
    onPress: { control: false },
    actionsRef: { control: false },
  },
} satisfies Meta<typeof Companion>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div className="p-24">
      <Companion {...args} />
    </div>
  ),
};

const names = (mood: string) => mood.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`);

function MoodGrid({ group }: { group: CompanionMood[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-24 gap-y-24 py-16 sm:grid-cols-4">
      {group.map((mood) => (
        <figure key={mood} className="flex flex-col items-center gap-8">
          <Companion mood={mood} size={96} lookAt="around" />
          <figcaption className="text-c1 text-secondary first-letter:uppercase">{names(mood)}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/** For a conversation: it greets, listens, agrees or not. */
export const MoodsTalk: Story = { render: () => <MoodGrid group={moods.Talk} /> };

/** While something is going on: thinking, writing, done. */
export const MoodsWork: Story = { render: () => <MoodGrid group={moods.Work} /> };

/** Good news. */
export const MoodsJoy: Story = { render: () => <MoodGrid group={moods.Joy} /> };

/** Something went wrong, or nothing happens at all. */
export const MoodsTrouble: Story = { render: () => <MoodGrid group={moods.Trouble} /> };

/** Jokes: glasses that drop from above, a brow that says it all, a mind that explodes. */
export const MoodsPlayful: Story = { render: () => <MoodGrid group={moods.Playful} /> };

/** Twelve shapes. Press one: the companion flows into it. */
export const Shapes: Story = {
  render: function Render(args) {
    const [shape, setShape] = useState<CompanionShape>('square');
    return (
      <div className="flex w-full flex-col items-center gap-32 py-16">
        <Companion {...args} shape={shape} size={160} />
        <div className="grid grid-cols-4 gap-8 sm:grid-cols-6">
          {shapes.map((s) => (
            <Companion key={s} shape={s} size={56} lookAt="ahead" aria-label={s} onPress={() => setShape(s)} />
          ))}
        </div>
      </div>
    );
  },
};

/** One color from the app. The face turns white on a dark body. */
export const Colors: Story = {
  render: (args) => (
    <div className="flex flex-wrap justify-center gap-24 py-16">
      {['#f6f6f7', '#1d1d21', '#3f7cff', '#8d6bff', '#ff8fc0', '#ff5a4f', '#ffd23f', '#45c97a'].map((color) => (
        <Companion key={color} {...args} color={color} size={112} />
      ))}
    </div>
  ),
};

/** Only eyes, eyes and brows, a full face. */
export const Faces: Story = {
  render: (args) => (
    <div className="flex flex-wrap justify-center gap-32 py-16">
      {(['eyes', 'brows', 'full'] as const).map((face) => (
        <Companion key={face} {...args} mood="happy" face={face} size={128} />
      ))}
    </div>
  ),
};

/** Soft and flat. */
export const Surfaces: Story = {
  render: (args) => (
    <div className="flex flex-wrap justify-center gap-32 py-16">
      <Companion {...args} surface="soft" size={128} />
      <Companion {...args} surface="flat" size={128} />
    </div>
  ),
};

/** 96, 48, 32 and 24 px: the smaller it is, the simpler the face. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-end justify-center gap-32 py-16">
      {[96, 48, 32, 24].map((size) => (
        <Companion key={size} {...args} mood="curious" size={size} />
      ))}
    </div>
  ),
};

/** The same mood, four characters. Press the button: each one answers in its own way. */
export const Tempers: Story = {
  render: function Render(args) {
    const actions = useRef<Partial<Record<CompanionTemper, CompanionActions | null>>>({});
    const tempers: CompanionTemper[] = ['even', 'lively', 'shy', 'grumpy'];
    return (
      <div className="flex w-full flex-col items-center gap-32 py-16">
        <div className="flex flex-wrap justify-center gap-24">
          {tempers.map((temper) => (
            <figure key={temper} className="flex flex-col items-center gap-8">
              <Companion
                {...args}
                temper={temper}
                size={112}
                actionsRef={(value) => {
                  actions.current[temper] = value;
                }}
              />
              <figcaption className="text-c1 text-secondary first-letter:uppercase">{temper}</figcaption>
            </figure>
          ))}
        </div>
        <Button
          variant="secondary"
          onPress={() => {
            for (const temper of tempers) actions.current[temper]?.play('happy', 2.4);
          }}
        >
          Good news
        </Button>
      </div>
    );
  },
};

/** `lookAt` with a field: the eyes follow the caret. It turns away from a password, and peeks when the password is shown. */
export const SignIn: Story = {
  render: function Render(args) {
    const email = useRef<HTMLDivElement>(null);
    const companion = useRef<CompanionActions>(null);
    const [field, setField] = useState<'email' | 'password' | null>(null);
    const [password, setPassword] = useState('');
    const [isShown, setShown] = useState(false);
    const [isWrong, setWrong] = useState(false);
    let mood: CompanionMood = 'calm';
    if (field === 'email') mood = 'listening';
    if (field === 'password') mood = isShown ? 'peeking' : 'lookingAway';
    return (
      <form
        className="flex w-320 max-w-full flex-col gap-16 py-16"
        onSubmit={(event) => {
          event.preventDefault();
          const ok = password.length >= 6;
          setWrong(!ok);
          companion.current?.play(ok ? 'excited' : 'scared', 2);
        }}
      >
        <Companion
          {...args}
          mood={mood}
          size={128}
          lookAt={field === 'email' ? email : 'pointer'}
          actionsRef={companion}
          className="self-center"
        />
        <div ref={email} onFocus={() => setField('email')} onBlur={() => setField(null)}>
          <TextField name="email" type="email" label="Email" placeholder="aleksey@example.com" autoComplete="off" />
        </div>
        <div className="flex flex-col gap-16" onFocus={() => setField('password')} onBlur={() => setField(null)}>
          <TextField
            name="password"
            type={isShown ? 'text' : 'password'}
            label="Password"
            autoComplete="off"
            value={password}
            onChange={(value) => {
              setPassword(value);
              setWrong(false);
            }}
            isInvalid={isWrong}
            errorMessage="Use at least 6 characters."
          />
          <Switch size="sm" isSelected={isShown} onChange={setShown}>
            Show password
          </Switch>
        </div>
        <Button type="submit" fullWidth>
          Sign in
        </Button>
      </form>
    );
  },
};

const steps = {
  ask: { mood: 'listening', text: 'Ask me anything about your project.' },
  think: { mood: 'thinking', text: 'Looking through 24 files.' },
  write: { mood: 'writing', text: 'Writing the summary.' },
  done: { mood: 'proud', text: 'The summary is ready.' },
  fail: { mood: 'guilty', text: 'One file could not be read. Try again.' },
} satisfies Record<string, { mood: CompanionMood; text: string }>;

/** Next to an assistant the mood follows the state of the task. The text says the same in words. */
export const Assistant: Story = {
  render: function Render(args) {
    const [step, setStep] = useState<keyof typeof steps>('think');
    return (
      <div className="flex w-full max-w-400 flex-col items-center gap-24 py-16">
        <Companion {...args} mood={steps[step].mood} size={144} />
        <p role="status" className="text-center text-p2 text-primary">
          {steps[step].text}
        </p>
        <SegmentedControl
          aria-label="State of the task"
          value={step}
          onChange={(value) => setStep(value as keyof typeof steps)}
        >
          <SegmentedControl.Item value="ask">Ask</SegmentedControl.Item>
          <SegmentedControl.Item value="think">Think</SegmentedControl.Item>
          <SegmentedControl.Item value="write">Write</SegmentedControl.Item>
          <SegmentedControl.Item value="done">Done</SegmentedControl.Item>
          <SegmentedControl.Item value="fail">Fail</SegmentedControl.Item>
        </SegmentedControl>
      </div>
    );
  },
};

const moodOf = (canvasElement: HTMLElement) => canvasElement.querySelector('[data-mood]')?.getAttribute('data-mood');

export const SignInInteraction: Story = {
  ...SignIn,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvas, canvasElement }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Email' }), 'aleksey@example.com');
    await expect(moodOf(canvasElement)).toBe('listening');
    await userEvent.type(canvas.getByLabelText('Password'), 'cat');
    await expect(moodOf(canvasElement)).toBe('lookingAway');
    await userEvent.click(canvas.getByRole('switch', { name: 'Show password' }));
    await expect(moodOf(canvasElement)).toBe('peeking');
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }));
    await expect(canvas.getByText('Use at least 6 characters.')).toBeVisible();
  },
};

const onPress = fn();

/** Without a name it is a decoration; with one, a picture; with `onPress`, a button for the keyboard too. */
export const RolesInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex gap-24">
      <Companion />
      <Companion aria-label="Noda assistant" />
      <Companion aria-label="Open the chat" onPress={onPress} />
    </div>
  ),
  play: async ({ canvas }) => {
    onPress.mockClear();
    await expect(canvas.getAllByRole('img')).toHaveLength(1);
    await expect(canvas.getByRole('img', { name: 'Noda assistant' })).toBeVisible();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Open the chat' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(onPress).toHaveBeenCalledTimes(1);
  },
};

/** The parts are moved without rendering: a new mood, shape and size all reach the drawing. */
export const ChangesInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  render: function Render() {
    const [isNew, setNew] = useState(false);
    return (
      <div className="flex flex-col items-center gap-24">
        <Companion
          mood={isNew ? 'angry' : 'calm'}
          shape={isNew ? 'triangle' : 'circle'}
          size={isNew ? 48 : 160}
          face={isNew ? 'full' : 'eyes'}
        />
        <Button onPress={() => setNew(true)}>Change</Button>
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    const part = (name: string) => canvasElement.querySelector(`[data-part="${name}"]`)?.getAttribute('d');
    const before = part('outline');
    await expect(part('brow')).toBeUndefined();
    await userEvent.click(canvas.getByRole('button', { name: 'Change' }));
    await expect(part('brow')).toMatch(/^M/);
    await expect(part('mouth')).toMatch(/^M/);
    await waitFor(() => expect(part('outline')).not.toBe(before));
  },
};
