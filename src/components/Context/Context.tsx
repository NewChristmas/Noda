import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { PreviewTriggerProps } from 'react-aria-components';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { Button, type ButtonProps } from '../Button/Button';
import { HoverCard } from '../HoverCard/HoverCard';
import { PopoverSurface, type PopoverSurfaceProps } from '../Popover/Popover';
import { Progress } from '../Progress/Progress';
import type { MessageKey } from '../../locales/types';

export interface ContextUsage {
  inputTokens?: number;
  outputTokens?: number;
  reasoningTokens?: number;
  cachedInputTokens?: number;
}

interface ContextValue {
  usedTokens: number;
  maxTokens: number;
  usage?: ContextUsage;
  modelId?: string;
  percent: number;
}
const Ctx = createContext<ContextValue | null>(null);
const useCtx = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('Context parts must be used inside <Context>.');
  return v;
};

export const useCompact = () => {
  const locale = useAppLocale() ?? 'en-US';
  return useMemo(() => {
    const f = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });
    return (n: number) => f.format(n).toLowerCase();
  }, [locale]);
};

export interface ContextProps extends Omit<PreviewTriggerProps, 'children'> {
  /** Tokens used so far. */
  usedTokens: number;
  /** The model's context window. */
  maxTokens: number;
  /** Breakdown shown by `ContextContentBody`. */
  usage?: ContextUsage;
  /** Shown by `ContextContentFooter`. */
  modelId?: string;
  /** `ContextTrigger` and `ContextContent`. */
  children: ReactNode;
}

/** How much of the model's context window the conversation has used: a Hover Card with a Progress bar. */
export function Context({
  usedTokens,
  maxTokens,
  usage,
  modelId,
  children,
  delay = 10,
  closeDelay = 100,
  ...props
}: ContextProps) {
  const percent = maxTokens > 0 ? Math.min(100, Math.round((usedTokens / maxTokens) * 100)) : 0;
  return (
    <Ctx.Provider value={{ usedTokens, maxTokens, usage, modelId, percent }}>
      <HoverCard {...props} delay={delay} closeDelay={closeDelay}>
        {children}
      </HoverCard>
    </Ctx.Provider>
  );
}

export interface ContextTriggerProps extends Omit<ButtonProps, 'size'> {
  /** Default: "{percent}% context". */
  children?: ReactNode;
}

/** Figma "Trigger": Button ghost or outline, size sm. */
export function ContextTrigger({ variant = 'outline', children, ...props }: ContextTriggerProps) {
  const t = useMessages();
  const { percent } = useCtx();
  return (
    <Button {...props} size="sm" variant={variant}>
      {children ?? t('context.trigger', { percent })}
    </Button>
  );
}

export interface ContextContentProps extends Omit<PopoverSurfaceProps, 'children'> {
  /** Extra sections under the header: `ContextContentBody`, `ContextContentFooter`. */
  children?: ReactNode;
}

/** Figma "Content": 256 wide, padding 16, 4 below the trigger. Starts with the header (title, used / limit, progress). */
export function ContextContent({ children, placement = 'bottom', className, ...props }: ContextContentProps) {
  const t = useMessages();
  const { usedTokens, maxTokens, percent } = useCtx();
  const fmt = useCompact();
  return (
    <PopoverSurface
      aria-label={t('context.label')}
      {...props}
      placement={placement}
      showArrow={false}
      offset={4}
      className={(r) =>
        `rounded-(--shape-context-content)! ${typeof className === 'function' ? className(r) : (className ?? '')}`
      }
    >
      <div className="flex w-256 max-w-full flex-col gap-12 p-16">
        <div className="flex flex-col gap-12">
          <div className="flex items-center justify-between gap-12 text-p2">
            <span className="font-medium text-primary">{t('context.label')}</span>
            <span className="text-secondary tabular-nums">
              {fmt(usedTokens)} / {fmt(maxTokens)}
            </span>
          </div>
          <Progress value={percent} aria-label={t('context.used')} valueLabel={t('context.usedValue', { percent })} />
        </div>
        {children}
      </div>
    </PopoverSurface>
  );
}

const rows = [
  ['inputTokens', 'context.input'],
  ['outputTokens', 'context.output'],
  ['reasoningTokens', 'context.reasoning'],
  ['cachedInputTokens', 'context.cache'],
] as const satisfies [keyof ContextUsage, MessageKey][];

/** Token breakdown from `usage`, one row per known field. Pass children to replace it. */
export function ContextContentBody({ children }: { children?: ReactNode }) {
  const t = useMessages();
  const { usage } = useCtx();
  const fmt = useCompact();
  return (
    <dl className="m-0 flex flex-col gap-4 text-p2">
      {children ??
        rows
          .filter(([key]) => usage?.[key] != null)
          .map(([key, label]) => (
            <div key={key} className="flex items-center justify-between gap-12">
              <dt className="text-secondary">{t(label)}</dt>
              <dd className="m-0 text-primary tabular-nums">{fmt(usage![key]!)}</dd>
            </div>
          ))}
    </dl>
  );
}

/** Model name under a divider. Pass children to replace it. */
export function ContextContentFooter({ children }: { children?: ReactNode }) {
  const t = useMessages();
  const { modelId } = useCtx();
  return (
    <div className="flex items-center justify-between gap-12 border-t border-secondary pt-10 text-p2">
      {children ?? (
        <>
          <span className="text-secondary">{t('context.model')}</span>
          <span className="text-primary">{modelId}</span>
        </>
      )}
    </div>
  );
}
