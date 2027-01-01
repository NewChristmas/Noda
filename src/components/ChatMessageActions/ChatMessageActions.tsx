import { useEffect, useState, type ReactNode } from 'react';
import { ArrowClockwise, Check, Copy, DotsThree, Smiley, SmileySad, ShareNetwork } from 'lucevias';
import { Toolbar } from 'react-aria-components';
import { useMessages } from '../LocaleProvider/useMessages';
import { Dropdown } from '../Dropdown/Dropdown';
import { IconButton } from '../IconButton/IconButton';
import { Tooltip } from '../Tooltip/Tooltip';

export type ChatMessageActionsVariant = 'full' | 'minimal';
export type ChatRating = 'up' | 'down' | null;

export interface ChatMessageActionsProps {
  /** Figma "Variant": `full` is copy, retry, rate, share, more; `minimal` is copy and retry. */
  variant?: ChatMessageActionsVariant;
  /** Figma "Rating", controlled. Pressing the chosen rating again clears it. */
  rating?: ChatRating;
  defaultRating?: ChatRating;
  onRatingChange?: (rating: ChatRating) => void;
  /** Figma "State: copied", controlled. Leave unset: pressing copy shows the check for 2 s on its own. */
  copied?: boolean;
  /** Text written to the clipboard on copy. */
  copyText?: string;
  onCopy?: () => void;
  /** Figma "Retry", "Share", "More": shown in the `full` variant (retry also in `minimal`). */
  showRetry?: boolean;
  showShare?: boolean;
  showMore?: boolean;
  onRetry?: () => void;
  onShare?: () => void;
  /** Items of the "More" menu: `MenuItem`s. */
  moreItems?: ReactNode;
  /** Figma "Variant: children": extra actions, after the built-in ones. */
  children?: ReactNode;
  className?: string;
}

const btn = { variant: 'ghost', size: 'sm' } as const;

/** Inline actions under a message, as a toolbar. Show them under finished replies, hide them while streaming. */
export function ChatMessageActions({
  variant = 'full',
  rating: ratingProp,
  defaultRating = null,
  onRatingChange,
  copied: copiedProp,
  copyText,
  onCopy,
  showRetry = true,
  showShare = true,
  moreItems,
  showMore = moreItems != null,
  onRetry,
  onShare,
  children,
  className = '',
}: ChatMessageActionsProps) {
  const t = useMessages();
  const full = variant === 'full';
  const [ratingState, setRating] = useState<ChatRating>(defaultRating);
  const rating = ratingProp === undefined ? ratingState : ratingProp;
  const [copiedState, setCopied] = useState(false);
  const copied = copiedProp ?? copiedState;
  useEffect(() => {
    if (!copiedState) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copiedState]);

  const rate = (r: 'up' | 'down') => {
    const next = rating === r ? null : r;
    setRating(next);
    onRatingChange?.(next);
  };
  const rateButton = (r: 'up' | 'down', label: string, icon: ReactNode) => (
    <Tooltip content={label}>
      <IconButton
        {...btn}
        variant={rating === r ? 'secondary' : 'ghost'}
        aria-label={label}
        aria-pressed={rating === r}
        icon={icon}
        className={rating === r ? 'text-icon-primary' : 'text-icon-secondary'}
        onPress={() => rate(r)}
      />
    </Tooltip>
  );

  return (
    <Toolbar
      aria-label={t('chatMessageActions.label')}
      className={`flex flex-wrap items-center gap-2 [--hit-x:0px] ${className}`}
    >
      <Tooltip content={t(copied ? 'common.copied' : 'common.copy')}>
        <IconButton
          {...btn}
          aria-label={t(copied ? 'common.copied' : 'common.copy')}
          icon={copied ? <Check /> : <Copy />}
          className="text-icon-secondary"
          onPress={() => {
            if (copyText !== undefined) navigator.clipboard?.writeText(copyText).catch(() => {});
            setCopied(true);
            onCopy?.();
          }}
        />
      </Tooltip>
      {showRetry && (
        <Tooltip content={t('common.retry')}>
          <IconButton
            {...btn}
            aria-label={t('common.retry')}
            icon={<ArrowClockwise />}
            className="text-icon-secondary"
            onPress={onRetry}
          />
        </Tooltip>
      )}
      {full && rateButton('up', t('chatMessageActions.good'), <Smiley />)}
      {full && rateButton('down', t('chatMessageActions.bad'), <SmileySad />)}
      {full && showShare && (
        <Tooltip content={t('common.share')}>
          <IconButton
            {...btn}
            aria-label={t('common.share')}
            icon={<ShareNetwork />}
            className="text-icon-secondary"
            onPress={onShare}
          />
        </Tooltip>
      )}
      {full && showMore && (
        <Dropdown placement="bottom-end">
          <Dropdown.Trigger>
            <IconButton
              {...btn}
              aria-label={t('chatMessageActions.more')}
              icon={<DotsThree />}
              className="text-icon-secondary"
            />
          </Dropdown.Trigger>
          <Dropdown.Menu aria-label={t('chatMessageActions.more')}>{moreItems}</Dropdown.Menu>
        </Dropdown>
      )}
      {children}
      <span role="status" className="sr-only">
        {copied ? t('common.copied') : ''}
      </span>
    </Toolbar>
  );
}
