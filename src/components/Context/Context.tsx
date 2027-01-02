import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { OverlayTriggerStateContext, type PreviewTriggerProps } from 'react-aria-components';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { Button, type ButtonProps } from '../Button/Button';
import { DistributionBar } from '../DistributionBar/DistributionBar';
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

export interface ContextPart {
  /** What takes the room: “Instructions”, “Files”. */
  name: string;
  tokens: number;
  /** CSS color. Default: the chart color of its place in `parts`, six in all. */
  color?: string;
}

interface ContextValue extends Omit<ContextProps, 'children'> {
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
  /** What the context is made of, largest first: the bar splits into the parts and a list under it gives their sizes. Up to 6. Used tokens that no part explains become “Other”. */
  parts?: ContextPart[];
  /** Tokens at which the conversation is compacted by itself: a mark on the bar and a line of text. */
  compactAt?: number;
  /** Adds the “Compact” button. */
  onCompact?: () => void;
  /** The conversation is being compacted: the button shows a spinner and can't be pressed. */
  isCompacting?: boolean;
  /** Token counts of the last answer, shown by `ContextContentBody`. */
  usage?: ContextUsage;
  /** Shown by `ContextContentFooter`. */
  modelId?: string;
  /** `ContextTrigger` and `ContextContent`. */
  children: ReactNode;
}

/** How much of the model's context window the conversation has used and what fills it: a Hover Card with a bar. */
export function Context({
  usedTokens,
  maxTokens,
  parts,
  compactAt,
  onCompact,
  isCompacting,
  usage,
  modelId,
  children,
  delay = 10,
  closeDelay = 100,
  ...props
}: ContextProps) {
  const percent = maxTokens > 0 ? Math.min(100, Math.round((usedTokens / maxTokens) * 100)) : 0;
  return (
    <Ctx.Provider value={{ usedTokens, maxTokens, parts, compactAt, onCompact, isCompacting, usage, modelId, percent }}>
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

/** Figma "Trigger": Button ghost or outline, size sm. A tap opens the card, as there is no hover on a touch screen. */
export function ContextTrigger({ variant = 'outline', children, onPress, ...props }: ContextTriggerProps) {
  const t = useMessages();
  const { percent } = useCtx();
  const card = useContext(OverlayTriggerStateContext);
  return (
    <Button
      {...props}
      size="sm"
      variant={variant}
      onPress={(e) => {
        onPress?.(e);
        if (e.pointerType === 'touch' || e.pointerType === 'virtual') card?.open();
      }}
    >
      {children ?? t('context.trigger', { percent })}
    </Button>
  );
}

export interface ContextContentProps extends Omit<PopoverSurfaceProps, 'children'> {
  /** Extra sections under the header: `ContextContentBody`, `ContextContentFooter`. */
  children?: ReactNode;
}

/** The bar with the parts and their list, or one value without `parts`; the mark of `compactAt` is on the bar. */
function ContextBar() {
  const t = useMessages();
  const fmt = useCompact();
  const { usedTokens, maxTokens, percent, parts, compactAt } = useCtx();
  const value = t('context.usedValue', { percent });
  const known = parts?.reduce((sum, { tokens }) => sum + Math.max(0, tokens), 0) ?? 0;
  const mark = compactAt && maxTokens > 0 ? (compactAt / Math.max(maxTokens, known)) * 100 : 0;
  return (
    <div className="relative">
      {parts ? (
        <DistributionBar
          aria-label={value}
          size="sm"
          maxValue={maxTokens}
          valueFormatter={fmt}
          data={[
            ...parts.map(({ tokens, ...part }) => ({ ...part, value: tokens })),
            ...(usedTokens > known
              ? [{ name: t('context.other'), value: usedTokens - known, color: 'var(--text-color-tertiary)' }]
              : []),
          ]}
        />
      ) : (
        <Progress value={percent} aria-label={t('context.used')} valueLabel={value} />
      )}
      {mark > 0 && mark < 100 && (
        <span
          aria-hidden
          data-context-mark
          // The ring cuts the mark out of the bar, so it shows on every color.
          className="forced-mark absolute -top-4 h-16 w-2 -translate-x-1/2 rounded-full bg-accent ring-2 ring-(--background-color-overlay)"
          style={{ insetInlineStart: `${mark}%` }}
        />
      )}
    </div>
  );
}

/** Figma "Content": 256 wide, padding 16, 4 below the trigger. Starts with the header (title, used / limit, bar), then the parts and compaction. */
export function ContextContent({ children, placement = 'bottom', className, ...props }: ContextContentProps) {
  const t = useMessages();
  const { usedTokens, maxTokens, compactAt, onCompact, isCompacting } = useCtx();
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
          <ContextBar />
        </div>
        {(compactAt != null || onCompact) && (
          <div className="flex flex-wrap items-center justify-between gap-8 text-p2 text-secondary">
            {compactAt != null && <span>{t('context.compactAt', { tokens: fmt(compactAt) })}</span>}
            {onCompact && (
              <Button
                size="sm"
                variant="secondary"
                className="ms-auto"
                isPending={isCompacting}
                isDisabled={usedTokens <= 0}
                onPress={onCompact}
              >
                {t('context.compact')}
              </Button>
            )}
          </div>
        )}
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
          <span className="min-w-0 text-end wrap-break-word text-primary">{modelId}</span>
        </>
      )}
    </div>
  );
}
