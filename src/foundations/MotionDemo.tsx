import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { CaretDown } from 'lucevias';
import { Button } from '../components/Button/Button';
import { Switch } from '../components/Switch/Switch';

const durations = [
  ['instant', 50, 'State flips: checkbox tick, focus ring'],
  ['fast', 100, 'Press, colour, hover; popover leaving'],
  ['medium', 200, 'Tooltip; dialog, sheet and drawer leaving'],
  ['slow', 300, 'Popover, menu, toast, alert, notification'],
  ['slower', 500, 'Dialog, sheet, drawer; first run, success'],
] as const;

const easings = [
  ['enter', [0, 0, 0, 1], 'Things arriving: fast start, soft landing'],
  ['exit', [0.3, 0, 1, 1], 'Things leaving: speed up and go'],
  ['standard', [0.2, 0, 0, 1], 'Moving on screen or changing state'],
  ['linear', [0, 0, 1, 1], 'Only for loops: spinners, progress'],
] as const;

const prefersReduced = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** `on` flips to true shortly after mount and after every `replay()`, so the "in" transition runs from the start. */
function usePlay(delay = 300) {
  const [on, setOn] = useState(false);
  const [run, setRun] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `run` restarts the demo on replay.
  useEffect(() => {
    setOn(false);
    const t = setTimeout(() => setOn(true), delay);
    return () => clearTimeout(t);
  }, [run, delay]);
  return { on, replay: () => setRun((r) => r + 1) };
}

/** Card shell shared by the blocks: toolbar on top, content below. */
function Panel({
  hint,
  onReplay,
  reduced,
  onReduced,
  children,
}: {
  hint: string;
  onReplay: () => void;
  reduced: boolean;
  onReduced: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <div className="sb-unstyled not-prose flex flex-col gap-20 rounded-32 bg-secondary p-8 text-primary">
      <div className="flex flex-wrap items-center gap-16 px-16 pt-12">
        <span className="min-w-200 flex-1 text-p2 text-secondary">{hint}</span>
        <Switch isSelected={reduced} onChange={onReduced}>
          Reduce motion
        </Switch>
        <Button size="sm" variant="secondary" onPress={onReplay}>
          Replay
        </Button>
      </div>
      {children}
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <code className="inline-block w-fit rounded-8 border border-secondary bg-secondary px-8 py-2 font-code text-[13px] leading-20 text-primary">
      {children}
    </code>
  );
}

/** A dot that crosses its lane: `on` = at the end. Reduced motion: fades in place instead. */
function Lane({ on, reduced, duration, ease }: { on: boolean; reduced: boolean; duration: string; ease: string }) {
  const style: CSSProperties = reduced
    ? { opacity: on ? 1 : 0.24, transition: 'opacity 100ms linear' }
    : { transform: on ? 'translateX(calc(100% - 20px))' : 'none', transition: `transform ${duration} ${ease}` };
  return (
    <div className="relative h-20 w-full rounded-full bg-tertiary">
      <div className="absolute inset-0" style={style}>
        <span className="block size-20 rounded-full bg-accent shadow-2" />
      </div>
    </div>
  );
}

/** Durations as a scale: the bar length is the time, the dot runs it with the enter curve. */
export function DurationScale() {
  const { on, replay } = usePlay();
  const [reduced, setReduced] = useState(prefersReduced);
  return (
    <Panel
      hint="Each dot runs its duration with --ease-enter."
      onReplay={replay}
      reduced={reduced}
      onReduced={setReduced}
    >
      <div className="flex flex-col divide-y divide-(--border-color-secondary) overflow-hidden rounded-24 bg-primary">
        {durations.map(([name, ms, use]) => (
          <div
            key={name}
            className="grid grid-cols-[120px_1fr] items-center gap-x-24 gap-y-12 px-24 py-20 md:grid-cols-[120px_1fr_240px]"
          >
            <div className="flex flex-col gap-4">
              <span className="font-heading text-h3 leading-none tabular-nums">
                {ms}
                <span className="ml-2 text-p2 text-tertiary">ms</span>
              </span>
              <Chip>{name}</Chip>
            </div>
            <div className="flex flex-col gap-8">
              <div className="h-4 rounded-full bg-tertiary">
                <div className="h-full rounded-full bg-accent" style={{ width: `${(ms / 500) * 100}%` }} />
              </div>
              <Lane on={on} reduced={reduced} duration={`var(--duration-${name})`} ease="var(--ease-enter)" />
            </div>
            <p className="col-span-2 m-0 text-p2 text-secondary md:col-span-1">{use}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/** The curve as a graph (time →, progress ↑) with a dot riding it. */
function Curve({ p, on, reduced, name }: { p: readonly number[]; on: boolean; reduced: boolean; name: string }) {
  const S = 120;
  const [x1, y1, x2, y2] = p.map((v, i) => (i % 2 ? S - v * S : v * S));
  const curve = `M0 ${S} C${x1} ${y1} ${x2} ${y2} ${S} 0`;
  return (
    <svg viewBox={`-10 -10 ${S + 20} ${S + 20}`} className="w-full max-w-160 overflow-visible" aria-hidden>
      <rect x={0} y={0} width={S} height={S} rx={8} className="fill-(--background-color-secondary)" />
      <line x1={0} y1={S} x2={S} y2={0} strokeDasharray="3 4" className="stroke-(--border-color-primary)" />
      <path
        d={`M0 ${S} L${x1} ${y1} M${S} 0 L${x2} ${y2}`}
        strokeWidth={1}
        className="stroke-(--text-color-tertiary)"
      />
      <circle cx={x1} cy={y1} r={3} className="fill-(--text-color-tertiary)" />
      <circle cx={x2} cy={y2} r={3} className="fill-(--text-color-tertiary)" />
      <path
        d={curve}
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        className="stroke-(--background-color-accent)"
      />
      {/* offset-path follows the drawn bezier; offset-distance runs 0 → 100 % with the token, so the dot shows the curve's speed. */}
      <circle
        r={6}
        className="fill-(--background-color-accent)"
        style={{
          offsetPath: `path('${curve}')`,
          offsetDistance: on && !reduced ? '100%' : '0%',
          opacity: reduced && !on ? 0.24 : 1,
          transition: reduced ? 'opacity 100ms linear' : `offset-distance 600ms var(--ease-${name})`,
        }}
      />
    </svg>
  );
}

/** Easing curves: graph, lane and when to use each. 600 ms so the shape is visible. */
export function EasingCurves() {
  const { on, replay } = usePlay();
  const [reduced, setReduced] = useState(prefersReduced);
  return (
    <Panel hint="Slowed to 600 ms so the shape is visible." onReplay={replay} reduced={reduced} onReduced={setReduced}>
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {easings.map(([name, p, use]) => (
          <div key={name} className="flex flex-col gap-16 rounded-24 bg-primary p-20">
            <div className="flex justify-center">
              <Curve p={p} on={on} reduced={reduced} name={name} />
            </div>
            <Lane on={on} reduced={reduced} duration="600ms" ease={`var(--ease-${name})`} />
            <div className="flex flex-col gap-6">
              <Chip>--ease-{name}</Chip>
              <span className="font-code text-[12px] text-tertiary">
                {name === 'linear' ? 'linear' : `cubic-bezier(${p.join(', ')})`}
              </span>
              <p className="m-0 text-p2 text-secondary">{use}</p>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ---- Presets ---------------------------------------------------------------------------------------------------

type Speed = 'fast' | 'medium' | 'slow' | 'slower';
/** In with `enter`, out with `exit`. Reduced: opacity only, 100 ms linear. */
function tx(on: boolean, reduced: boolean, inSpeed: Speed, outSpeed: Speed, props = 'opacity, transform') {
  if (reduced) return 'opacity 100ms linear';
  const d = `var(--duration-${on ? inSpeed : outSpeed})`;
  const e = `var(--ease-${on ? 'enter' : 'exit'})`;
  return props
    .split(', ')
    .map((p) => `${p} ${d} ${e}`)
    .join(', ');
}

const Lines = ({ n = 3 }: { n?: number }) => (
  <div className="flex flex-col gap-8">
    {Array.from({ length: n }, (_, i) => (
      <span key={i} className="h-8 rounded-full bg-tertiary" style={{ width: `${[80, 100, 60, 90][i % 4]}%` }} />
    ))}
  </div>
);
const Surface = ({
  className = '',
  style,
  children,
}: {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) => (
  <div className={`rounded-16 bg-primary p-16 shadow-3 ${className}`} style={style}>
    {children ?? <Lines />}
  </div>
);

type Stage = (on: boolean, reduced: boolean) => ReactNode;
// Hidden state: scaled or shifted when motion is allowed; with reduced motion only the opacity changes.
const hidden = (on: boolean, r: boolean, transform: string): CSSProperties => ({
  opacity: on ? 1 : 0,
  transform: on || r ? 'none' : transform,
});

const presets: { name: string; tokens: string; stage: Stage }[] = [
  {
    name: 'Popover',
    tokens: 'slow in · fast out',
    stage: (on, r) => (
      <div className="absolute bottom-20 left-20 flex flex-col items-start gap-8">
        <Surface
          className="w-160 origin-bottom-left"
          style={{ ...hidden(on, r, 'scale(0.95)'), transition: tx(on, r, 'slow', 'fast') }}
        />
        <span className="rounded-full bg-accent px-12 py-6 text-p3 font-medium text-on-color">Trigger</span>
      </div>
    ),
  },
  {
    name: 'Dialog',
    tokens: 'slower in · medium out',
    stage: (on, r) => (
      <>
        <div
          className="absolute inset-0 bg-scrim"
          style={{ opacity: on ? 1 : 0, transition: tx(on, r, 'slower', 'medium', 'opacity') }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <Surface
            className="w-180"
            style={{ ...hidden(on, r, 'scale(0.95)'), transition: tx(on, r, 'slower', 'medium') }}
          />
        </div>
      </>
    ),
  },
  {
    name: 'Sheet',
    tokens: 'slower in · medium out',
    stage: (on, r) => (
      <>
        <div
          className="absolute inset-0 bg-scrim"
          style={{ opacity: on ? 1 : 0, transition: tx(on, r, 'slower', 'medium', 'opacity') }}
        />
        <Surface
          className="absolute inset-x-12 bottom-0 rounded-b-none"
          style={{
            ...hidden(on, r, 'translateY(100%)'),
            opacity: on || !r ? 1 : 0,
            transition: tx(on, r, 'slower', 'medium'),
          }}
        />
      </>
    ),
  },
  {
    name: 'Drawer',
    tokens: 'slower in · medium out',
    stage: (on, r) => (
      <>
        <div
          className="absolute inset-0 bg-scrim"
          style={{ opacity: on ? 1 : 0, transition: tx(on, r, 'slower', 'medium', 'opacity') }}
        />
        <Surface
          className="absolute inset-y-0 right-0 w-140 rounded-r-none"
          style={{
            ...hidden(on, r, 'translateX(100%)'),
            opacity: on || !r ? 1 : 0,
            transition: tx(on, r, 'slower', 'medium'),
          }}
        >
          <Lines n={5} />
        </Surface>
      </>
    ),
  },
  {
    name: 'Toast',
    tokens: 'slow in',
    stage: (on, r) => (
      <div className="absolute inset-x-0 bottom-16 flex justify-center">
        <div
          className="flex items-center gap-8 rounded-full bg-inverse px-16 py-10 text-p3 text-inverse shadow-3"
          style={{ ...hidden(on, r, 'translateY(12px)'), transition: tx(on, r, 'slow', 'fast') }}
        >
          <span className="size-8 rounded-full bg-status-success" />
          Saved
        </div>
      </div>
    ),
  },
  {
    name: 'Disclosure',
    tokens: 'fast · standard',
    stage: (on, r) => (
      <div className="absolute inset-x-20 top-20">
        <Surface className="flex flex-col p-0">
          <div className="flex items-center justify-between px-16 py-12 text-p3 font-medium">
            Details
            <CaretDown
              className="size-16"
              style={{
                transform: on ? 'rotate(180deg)' : 'none',
                transition: r ? 'none' : 'transform var(--duration-fast) var(--ease-standard)',
              }}
            />
          </div>
          <div
            className="grid"
            style={{
              gridTemplateRows: on ? '1fr' : '0fr',
              opacity: r && !on ? 0 : 1,
              transition: r ? 'opacity 100ms linear' : 'grid-template-rows var(--duration-fast) var(--ease-standard)',
            }}
          >
            <div className="overflow-hidden">
              <div className="px-16 pb-16">
                <Lines n={2} />
              </div>
            </div>
          </div>
        </Surface>
      </div>
    ),
  },
];

/** Live presets: each tile plays its surface in and out with the real tokens. Click a tile to toggle it. */
export function PresetGallery() {
  const { on, replay } = usePlay(500);
  const [reduced, setReduced] = useState(prefersReduced);
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  return (
    <Panel
      hint="Click a preview to open and close it."
      onReplay={() => {
        setFlipped({});
        replay();
      }}
      reduced={reduced}
      onReduced={setReduced}
    >
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {presets.map(({ name, tokens, stage }) => {
          const isOn = flipped[name] ?? on;
          return (
            <figure key={name} className="m-0 flex flex-col gap-12 rounded-24 bg-primary p-8">
              <button
                type="button"
                onClick={() => setFlipped((f) => ({ ...f, [name]: !isOn }))}
                aria-label={`${isOn ? 'Close' : 'Open'} ${name} preview`}
                className="relative h-200 cursor-default overflow-hidden rounded-16 bg-secondary outline-none focus-visible:focus-ring"
              >
                {stage(isOn, reduced)}
              </button>
              <figcaption className="flex items-center justify-between gap-8 px-12 pb-8">
                <span className="text-p1 font-medium">{name}</span>
                <span className="text-p3 text-tertiary">{tokens}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </Panel>
  );
}

/** Hero preview: a dialog that opens and closes on a loop with the Dialog preset. */
export function MotionHeroPreview() {
  const [on, setOn] = useState(false);
  const [reduced] = useState(prefersReduced);
  useEffect(() => {
    const first = setTimeout(() => setOn(true), 300);
    const loop = setInterval(() => setOn((v) => !v), 1600);
    return () => {
      clearTimeout(first);
      clearInterval(loop);
    };
  }, []);
  return (
    <div aria-hidden className="relative h-240 w-full max-w-360 overflow-hidden rounded-24 bg-secondary">
      {presets[1].stage(on, reduced)}
    </div>
  );
}
