import { Children, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Button as AriaButton, Disclosure as AriaDisclosure, DisclosurePanel, Heading } from 'react-aria-components';
import { CaretRight, Terminal } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { SPRING } from '../../utils/spring';
import { Badge, type BadgeColor } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { CodeBlock } from '../CodeBlock/CodeBlock';
import { Spinner } from '../Spinner/Spinner';
import type { MessageKey } from '../../locales/types';

export type ChatToolState =
  'input-streaming' | 'input-available' | 'output-available' | 'output-error' | 'approval-requested';

const statuses = {
  'input-streaming': { label: 'common.running', color: 'accent' },
  'input-available': { label: 'common.pending', color: 'default' },
  'output-available': { label: 'common.completed', color: 'success' },
  'output-error': { label: 'common.error', color: 'danger' },
  'approval-requested': { label: 'chatTool.needsApproval', color: 'warning' },
} as const satisfies Record<ChatToolState, { label: MessageKey; color: BadgeColor }>;

const motion = 'transition-[height,transform] duration-[400ms] ease-(--accordion-spring) motion-reduce:transition-none';
const spring = { '--accordion-spring': SPRING } as CSSProperties;
const trigger =
  'flex w-full cursor-default items-center gap-8 px-8 py-4 text-left text-c1 text-primary outline-none nested-radius data-focus-visible:focus-ring data-hovered:state-hover';

export interface ChatToolProps {
  /** Figma "Tool name". */
  toolName: string;
  /** Figma "State". */
  state?: ChatToolState;
  /** Figma "Expanded" (uncontrolled start value). */
  defaultExpanded?: boolean;
  isExpanded?: boolean;
  onExpandedChange?: (isExpanded: boolean) => void;
  /** Arguments, shown under "Parameters". */
  input?: string;
  /** Result, shown under "Result". */
  output?: string;
  /** Error text for `output-error`. */
  errorText?: string;
  /** Prompt for `approval-requested`. */
  approvalText?: ReactNode;
  onApprove?: () => void;
  onReject?: () => void;
  /** Override how `input` and `output` render: `(code, label) => node`. Default: a Code Block (json). */
  renderCode?: (code: string, label: string) => ReactNode;
  /** Extra content under the sections. */
  children?: ReactNode;
  className?: string;
}

const jsonCode = (code: string) => <CodeBlock code={code} language="json" header={false} />;

export function ChatTool({
  toolName,
  state = 'output-available',
  defaultExpanded,
  isExpanded,
  onExpandedChange,
  input,
  output,
  errorText,
  approvalText: approvalTextProp,
  onApprove,
  onReject,
  renderCode = jsonCode,
  children,
  className,
}: ChatToolProps) {
  const t = useMessages();
  const approvalText = approvalTextProp === undefined ? t('chatTool.approval', { tool: toolName }) : approvalTextProp;
  const { color } = statuses[state];
  const approvals = useRef<HTMLDivElement>(null);
  const prev = useRef(state);
  // Figma a11y: when approval is requested, focus moves to Approve (only if the panel is open).
  useEffect(() => {
    if (state === 'approval-requested' && prev.current !== state)
      approvals.current?.querySelector<HTMLElement>('[data-approve]')?.focus();
    prev.current = state;
  }, [state]);
  const border =
    state === 'output-error'
      ? 'border-status-danger'
      : state === 'approval-requested'
        ? 'border-status-warning'
        : 'border-secondary';
  const section = (title: string, body: ReactNode) => (
    <div className="flex flex-col gap-4">
      <span className="text-c1 text-tertiary">{title}</span>
      {body}
    </div>
  );
  return (
    <AriaDisclosure
      defaultExpanded={defaultExpanded}
      isExpanded={isExpanded}
      onExpandedChange={onExpandedChange}
      style={spring}
      className={`group flex flex-col rounded-(--shape-chat-tool-container) border bg-primary ${border} ${className ?? ''}`}
    >
      <Heading level={3} className="m-0 p-4 [--pad:4px] [--radius-outer:var(--shape-chat-tool-container)]">
        <AriaButton slot="trigger" className={trigger}>
          <CaretRight
            aria-hidden
            className={`size-16 shrink-0 text-icon-secondary group-data-expanded:rotate-90 ${motion}`}
          />
          <Terminal aria-hidden className="size-16 shrink-0 text-icon-secondary" />
          <span className="min-w-0 flex-1 truncate font-code">{toolName}</span>
          <span aria-live="polite" className="flex">
            <Badge
              size="sm"
              color={color}
              startContent={
                state === 'input-streaming' ? <Spinner size={12} aria-label={t('common.running')} /> : undefined
              }
            >
              {t(statuses[state].label)}
            </Badge>
          </span>
        </AriaButton>
      </Heading>
      <DisclosurePanel role="region" className={`h-(--disclosure-panel-height) overflow-hidden ${motion}`}>
        <div className="flex flex-col gap-12 border-t border-secondary p-12 [--shape-code-block-container:var(--tool-block,var(--shape-chat-tool-code))]">
          {input && section(t('chatTool.parameters'), renderCode(input, t('chatTool.parameters')))}
          {output && section(t('chatTool.result'), renderCode(output, t('chatTool.result')))}
          {state === 'output-error' && errorText && (
            <p
              role="alert"
              className="m-0 rounded-[var(--tool-block,var(--shape-chat-tool-error))] bg-status-danger-subtle p-12 text-p3 break-words text-status-danger"
            >
              {errorText}
            </p>
          )}
          {state === 'approval-requested' && (
            <div ref={approvals} className="flex flex-wrap items-center gap-8">
              <p className="m-0 min-w-0 flex-[1_1_160px] text-p3 break-words text-secondary">{approvalText}</p>
              <div className="flex max-w-full flex-wrap gap-8">
                <Button variant="secondary" size="sm" onPress={onReject}>
                  {t('chatTool.reject')}
                </Button>
                <Button size="sm" data-approve onPress={onApprove}>
                  {t('chatTool.approve')}
                </Button>
              </div>
            </div>
          )}
          {children}
        </div>
      </DisclosurePanel>
    </AriaDisclosure>
  );
}

export interface ChatToolGroupProps {
  /** Trigger text. Defaults to "Used N tools". */
  title?: ReactNode;
  defaultExpanded?: boolean;
  isExpanded?: boolean;
  onExpandedChange?: (isExpanded: boolean) => void;
  /** `ChatTool`s. */
  children?: ReactNode;
  className?: string;
}

/** Consecutive tool calls behind one trigger. */
export function ChatToolGroup({
  title,
  defaultExpanded,
  isExpanded,
  onExpandedChange,
  children,
  className,
}: ChatToolGroupProps) {
  const t = useMessages();
  return (
    <AriaDisclosure
      defaultExpanded={defaultExpanded}
      isExpanded={isExpanded}
      onExpandedChange={onExpandedChange}
      style={spring}
      className={`group flex flex-col rounded-(--shape-chat-tool-container) border border-secondary bg-primary ${className ?? ''}`}
    >
      <Heading level={3} className="m-0 p-4 [--pad:4px] [--radius-outer:var(--shape-chat-tool-container)]">
        <AriaButton slot="trigger" className={trigger.replace('text-c1', 'text-p2')}>
          <CaretRight
            aria-hidden
            className={`size-16 shrink-0 text-icon-secondary group-data-expanded:rotate-90 ${motion}`}
          />
          <span className="min-w-0 flex-1 break-words">
            {title ?? t('chatTool.used', { count: Children.count(children) })}
          </span>
        </AriaButton>
      </Heading>
      <DisclosurePanel role="region" className={`h-(--disclosure-panel-height) overflow-hidden ${motion}`}>
        {/* Corners get smaller with each level: the group, a tool in it, a block in the tool. */}
        <div className="flex flex-col gap-8 border-t border-secondary p-12 [--shape-chat-tool-container:var(--shape-chat-tool-code)] [--tool-block:max(0px,calc(var(--shape-chat-tool-code)-4px))]">
          {children}
        </div>
      </DisclosurePanel>
    </AriaDisclosure>
  );
}
