import { useEffect, useState, type ReactNode } from 'react';
import { ArrowClockwise, Check, Copy, DotsThree, Smiley, SmileySad, ShareNetwork } from 'lucevias';
import { Toolbar } from 'react-aria-components';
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
    <Toolbar aria-label="Message actions" className={`flex items-center gap-2 ${className}`}>
      <Tooltip content={copied ? 'Copied' : 'Copy'}>
        <IconButton
          {...btn}
          aria-label={copied ? 'Copied' : 'Copy'}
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
        <Tooltip content="Retry">
          <IconButton
            {...btn}
            aria-label="Retry"
            icon={<ArrowClockwise />}
            className="text-icon-secondary"
            onPress={onRetry}
          />
        </Tooltip>
      )}
      {full && rateButton('up', 'Good response', <Smiley />)}
      {full && rateButton('down', 'Bad response', <SmileySad />)}
      {full && showShare && (
        <Tooltip content="Share">
          <IconButton
            {...btn}
            aria-label="Share"
            icon={<ShareNetwork />}
            className="text-icon-secondary"
            onPress={onShare}
          />
        </Tooltip>
      )}
      {full && showMore && (
        <Dropdown placement="bottom-end">
          <Dropdown.Trigger>
            <IconButton {...btn} aria-label="More actions" icon={<DotsThree />} className="text-icon-secondary" />
          </Dropdown.Trigger>
          <Dropdown.Menu aria-label="More actions">{moreItems}</Dropdown.Menu>
        </Dropdown>
      )}
      {children}
      <span role="status" className="sr-only">
        {copied ? 'Copied' : ''}
      </span>
    </Toolbar>
  );
}
