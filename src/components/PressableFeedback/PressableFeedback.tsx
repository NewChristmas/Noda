import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps, composeRenderProps } from 'react-aria-components';
import { cx } from '../../utils/cx';

export type PressableFeedbackVariant = 'ripple' | 'highlight' | 'hold-to-confirm';
export type PressableFeedbackPhase = 'idle' | 'pressed' | 'complete';

export interface PressableFeedbackProps extends Omit<AriaButtonProps, 'children'> {
  /** Figma "Effect". */
  variant?: PressableFeedbackVariant;
  /** Figma "Hold duration" (ms) for `hold-to-confirm`. Reduced motion does not shorten it: it is a safety delay. */
  holdDuration?: number;
  /** `hold-to-confirm`: called when the hold reaches 100%. */
  onComplete?: () => void;
  /** Hint read by screen readers, for example "Press and hold to delete". Wired with aria-describedby. */
  hint?: string;
  /** Read out in a polite live region when the phase becomes complete, for example "Deleted". */
  announcement?: string;
  /** Content, or a function of the current phase (to swap the label and icon on complete). */
  children?: ReactNode | ((phase: PressableFeedbackPhase) => ReactNode);
}

type Ripple = { id: number; x: number; y: number; size: number };

// Ripple grows 0 -> 2.5 in 450ms and fades in the last 200ms; with reduced motion it only fades.
function RippleDot({ r, onDone }: { r: Ripple; onDone: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const anim = ref.current?.animate(
      [
        { transform: `scale(${reduce ? 2.5 : 0})`, opacity: 1, offset: 0 },
        { transform: 'scale(2.5)', opacity: 1, offset: 0.55 },
        { transform: 'scale(2.5)', opacity: 0 },
      ],
      { duration: 450, easing: 'cubic-bezier(0, 0, 0.2, 1)' },
    );
    if (!anim) return;
    anim.onfinish = onDone;
    return () => anim.cancel();
  }, [onDone]);
  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute rounded-full bg-state-pressed"
      style={{ left: r.x - r.size / 2, top: r.y - r.size / 2, width: r.size, height: r.size }}
    />
  );
}

export function PressableFeedback({
  variant = 'ripple',
  holdDuration = 1200,
  onComplete,
  hint,
  announcement,
  children,
  className,
  onPressStart,
  onPressEnd,
  ...props
}: PressableFeedbackProps) {
  const [holdPhase, setHoldPhase] = useState<PressableFeedbackPhase>('idle');
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const hintId = useId();
  useEffect(() => () => clearTimeout(timer.current), []);

  const phase: PressableFeedbackPhase = variant === 'hold-to-confirm' ? holdPhase : 'idle';

  return (
    <AriaButton
      {...props}
      aria-describedby={hint ? hintId : props['aria-describedby']}
      data-phase={phase}
      onPointerDown={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        origin.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      }}
      onPressStart={(e) => {
        onPressStart?.(e);
        if (variant === 'ripple') {
          const rect = e.target.getBoundingClientRect();
          // Keyboard presses have no pointer position: ripple from the center.
          const o =
            e.pointerType === 'keyboard' || !origin.current
              ? { x: rect.width / 2, y: rect.height / 2 }
              : origin.current;
          setRipples((r) => [...r, { id: performance.now(), ...o, size: Math.max(rect.width, rect.height) }]);
        }
        if (variant === 'hold-to-confirm') {
          setHoldPhase('pressed');
          timer.current = setTimeout(() => {
            setHoldPhase('complete');
            onComplete?.();
          }, holdDuration);
        }
      }}
      onPressEnd={(e) => {
        onPressEnd?.(e);
        origin.current = null;
        // Release before 100% cancels.
        if (variant === 'hold-to-confirm') {
          clearTimeout(timer.current);
          setHoldPhase((p) => (p === 'pressed' ? 'idle' : p));
        }
      }}
      className={composeRenderProps(className, (cn) =>
        cx(
          'group relative inline-flex min-h-40 max-w-full cursor-default items-center justify-center gap-8 overflow-hidden rounded-(--shape-pressable-feedback-container) bg-fill-secondary px-16 py-8 text-center text-p2 font-medium text-primary outline-none',
          'data-focus-visible:focus-ring data-disabled:opacity-50',
          cn,
        ),
      )}
    >
      {variant === 'highlight' && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-state-hover opacity-0 transition-opacity duration-150 group-data-hovered:opacity-100 group-data-pressed:bg-state-pressed group-data-pressed:opacity-100"
        />
      )}
      {variant === 'ripple' &&
        ripples.map((r) => (
          <RippleDot key={r.id} r={r} onDone={() => setRipples((all) => all.filter((x) => x.id !== r.id))} />
        ))}
      {variant === 'hold-to-confirm' && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 bg-status-danger-muted ease-linear"
          style={{
            width: phase === 'idle' ? '0%' : '100%',
            transition: phase === 'pressed' ? `width ${holdDuration}ms linear` : 'width 150ms',
          }}
        />
      )}
      <span className="relative inline-flex min-w-0 items-center gap-8 wrap-anywhere [&_svg]:size-20 [&_svg]:shrink-0">
        {typeof children === 'function' ? children(phase) : children}
      </span>
      {hint && (
        <span id={hintId} className="sr-only">
          {hint}
        </span>
      )}
      <span aria-live="polite" className="sr-only">
        {phase === 'complete' ? announcement : ''}
      </span>
    </AriaButton>
  );
}

export * from './HoldButton';
