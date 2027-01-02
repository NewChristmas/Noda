import type { CSSProperties, ReactNode } from 'react';
import './TextShimmer.css';

export type TextShimmerTone = 'default' | 'muted';
export type TextShimmerSize = 'sm' | 'md';
export type TextShimmerPhase = 'start' | 'middle' | 'end';

export interface TextShimmerProps {
  /** Figma "Label". Keep it under four words. */
  children: ReactNode;
  tone?: TextShimmerTone;
  size?: TextShimmerSize;
  /** Figma "Phase": freezes the sweep at one frame. Leave it unset to animate. */
  phase?: TextShimmerPhase;
  className?: string;
}

const pos: Record<TextShimmerPhase, string> = { start: '100% 0', middle: '50% 0', end: '0% 0' };

/** Animated status label for active work ("Thinking…"). A polite live region; under reduced motion the text is solid. */
export function TextShimmer({ children, tone = 'default', size = 'md', phase, className = '' }: TextShimmerProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-block min-w-0 max-w-full wrap-anywhere ${size === 'sm' ? 'text-p3' : 'text-p2'} ${className}`}
    >
      <span
        data-tone={tone}
        data-animated={!phase}
        className="noda-text-shimmer"
        style={phase ? ({ '--shimmer-pos': pos[phase] } as CSSProperties) : undefined}
      >
        {children}
      </span>
    </span>
  );
}
