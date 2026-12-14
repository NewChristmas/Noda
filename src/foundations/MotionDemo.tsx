import { useState } from 'react';
import { Button } from '../components/Button/Button';
import { Switch } from '../components/Switch/Switch';

const durations = [
  ['instant', 50, 'State flips: checkbox tick, focus ring'],
  ['fast', 100, 'Press, colour, hover, popover, tooltip'],
  ['medium', 200, 'Dialog, sheet, toast, drawer'],
  ['slow', 300, 'Large surfaces, page-level changes'],
  ['slower', 500, 'Rare, expressive: first run, success'],
] as const;

const easings = [
  ['enter', 'cubic-bezier(0, 0, 0, 1)', 'Things arriving: fast start, soft landing'],
  ['exit', 'cubic-bezier(0.3, 0, 1, 1)', 'Things leaving: speed up and go'],
  ['standard', 'cubic-bezier(0.2, 0, 0, 1)', 'Things moving on screen or changing state'],
  ['linear', 'linear', 'Only for loops: spinners, progress'],
] as const;

/** Replays the duration and easing tokens side by side. `reduced` shows what people with reduced motion get. */
export function MotionDemo() {
  const [on, setOn] = useState(false);
  const [reduced, setReduced] = useState(false);
  const move = (ms: number, ease: string) => ({
    transform: on && !reduced ? 'translateX(calc(100% - 16px))' : undefined,
    opacity: reduced ? (on ? 1 : 0.3) : 1,
    transition: reduced ? 'opacity 100ms linear' : `transform ${ms}ms ${ease}`,
  });
  const track = 'relative h-16 flex-1 rounded-full bg-secondary';
  const dot = 'absolute inset-y-0 left-0 w-full [&>span]:block [&>span]:size-16 [&>span]:rounded-full [&>span]:bg-accent';
  return (
    <div className="not-prose flex flex-col gap-24 rounded-(--shape-card-container) border border-secondary bg-primary p-24 text-primary">
      <div className="flex items-center gap-16">
        <Button size="sm" onPress={() => setOn((v) => !v)}>Replay</Button>
        <Switch isSelected={reduced} onChange={setReduced}>Reduce motion</Switch>
      </div>
      <div className="flex flex-col gap-12">
        <h3 className="text-p2 font-medium">Durations · enter easing</h3>
        {durations.map(([name, ms, use]) => (
          <div key={name} className="flex items-center gap-16 text-p2">
            <code className="w-220 shrink-0 whitespace-nowrap">--duration-{name} · {ms}</code>
            <div className={track}><div className={dot} style={move(ms, 'cubic-bezier(0, 0, 0, 1)')}><span /></div></div>
            <span className="w-280 shrink-0 text-secondary">{use}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-12">
        <h3 className="text-p2 font-medium">Easings · 500 ms so the shape is visible</h3>
        {easings.map(([name, curve, use]) => (
          <div key={name} className="flex items-center gap-16 text-p2">
            <code className="w-220 shrink-0 whitespace-nowrap">--ease-{name}</code>
            <div className={track}><div className={dot} style={move(500, curve)}><span /></div></div>
            <span className="w-280 shrink-0 text-secondary">{use}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
