import type { CSSProperties, ReactNode } from 'react';
import { useMessages } from '../LocaleProvider/useMessages';
import { Skeleton } from '../Skeleton/Skeleton';
import { Spinner } from '../Spinner/Spinner';
import './ChatLoader.css';

export type ChatLoaderType = 'dots' | 'pulse' | 'spinner' | 'skeleton';
export type ChatLoaderSize = 'sm' | 'md';

interface LoaderProps {
  /** Figma "Size". */
  size?: ChatLoaderSize;
  className?: string;
  /** Accessible name of the loader. */
  'aria-label'?: string;
}

/** Three typing dots: 8 px (sm 6), `icon/tertiary` at 100 / 60 / 30 %, bounce 1.2 s staggered by 150 ms. */
function Dots({ size = 'md', className = '', 'aria-label': labelProp }: LoaderProps) {
  const t = useMessages();
  const label = labelProp ?? t('chatLoader.typing');
  const dot = size === 'sm' ? 'size-6' : 'size-8';
  return (
    <span role="status" aria-label={label} className={`inline-flex items-center gap-4 ${className}`}>
      {[1, 0.6, 0.3].map((o, i) => (
        <span
          key={i}
          aria-hidden
          className={`noda-chat-dot ${dot} rounded-full bg-icon-tertiary`}
          style={{ opacity: o, animationDelay: `${i * 150}ms` }}
        />
      ))}
    </span>
  );
}

/** A core dot with a ring that pulses out of it. */
function Pulse({ size = 'md', className = '', 'aria-label': labelProp }: LoaderProps) {
  const t = useMessages();
  const label = labelProp ?? t('chatLoader.typing');
  const box = size === 'sm' ? 'size-16' : 'size-24';
  const core = size === 'sm' ? 'size-8' : 'size-12';
  return (
    <span
      role="status"
      aria-label={label}
      className={`relative inline-flex items-center justify-center ${box} ${className}`}
    >
      <span aria-hidden className="noda-chat-pulse-ring absolute inset-0 rounded-full bg-icon-tertiary/25" />
      <span aria-hidden className={`${core} rounded-full bg-icon-secondary`} />
    </span>
  );
}

export interface ChatLoaderSpinnerProps extends LoaderProps {
  /** Label next to the spinner (Paragraph, `text/secondary`). */
  children?: ReactNode;
}

/** Spinner with a label, for tool work. */
function SpinnerLoader({
  size = 'md',
  className = '',
  children: childrenProp,
  'aria-label': label,
}: ChatLoaderSpinnerProps) {
  const t = useMessages();
  const children = childrenProp === undefined ? t('chatLoader.generating') : childrenProp;
  return (
    <span
      className={`inline-flex max-w-full items-center gap-8 text-secondary ${size === 'sm' ? 'text-p3' : 'text-p2'} ${className}`}
    >
      <Spinner
        size={size === 'sm' ? 'sm' : 'md'}
        aria-label={label ?? (typeof children === 'string' ? children : t('common.loading'))}
      />
      <span className="min-w-0 break-words">{children}</span>
    </span>
  );
}

/** Message skeleton: an avatar and three lines. For a past thread that loads. */
function SkeletonLoader({ size = 'md', className = '', 'aria-label': labelProp }: LoaderProps) {
  const t = useMessages();
  const label = labelProp ?? t('chatLoader.loadingMessage');
  const sm = size === 'sm';
  return (
    <div role="status" aria-label={label} className={`flex items-start ${sm ? 'gap-8' : 'gap-12'} ${className}`}>
      <Skeleton shape="circle" className={sm ? 'size-24' : 'size-32'} />
      <div className={`flex min-w-0 flex-col ${sm ? 'gap-6 pt-4' : 'gap-8 pt-6'}`}>
        {[280, 240, 160].map((w) => (
          <Skeleton
            key={w}
            shape="text"
            className={`max-w-full ${sm ? 'h-8' : 'h-12'}`}
            style={{ width: sm ? w * 0.75 : w } as CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}

export interface ChatLoaderProps extends ChatLoaderSpinnerProps {
  /** Figma "Type". The parts are also exported as `ChatLoader.Dots`, `.Pulse`, `.Spinner`, `.Skeleton`. */
  type?: ChatLoaderType;
}

/** Placeholder for an assistant reply or thread that loads. Replace it with the streamed text on the first token. */
function ChatLoaderRoot({ type = 'dots', ...props }: ChatLoaderProps) {
  if (type === 'pulse') return <Pulse {...props} />;
  if (type === 'spinner') return <SpinnerLoader {...props} />;
  if (type === 'skeleton') return <SkeletonLoader {...props} />;
  return <Dots {...props} />;
}

export const ChatLoader = Object.assign(ChatLoaderRoot, {
  Dots,
  Pulse,
  Spinner: SpinnerLoader,
  Skeleton: SkeletonLoader,
});
