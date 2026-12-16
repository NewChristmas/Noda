import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import './GlowFrame.css';

export type GlowFrameIntensity = 'sm' | 'md' | 'lg';

export interface GlowFrameProps extends HTMLAttributes<HTMLDivElement> {
  /** Shows the glow; it fades in and out. Use it for "AI is working" or "listening". */
  active?: boolean;
  /** Blur of the outer glow: 6, 12 or 24 px. Default `md`. */
  intensity?: GlowFrameIntensity;
  /** Ring width in px. Default 2. */
  width?: number;
  children?: ReactNode;
}

const blur: Record<GlowFrameIntensity, string> = { sm: '6px', md: '12px', lg: '24px' };

/**
 * A frame with a spinning multicolour edge and a soft glow. It follows the corner radius of the box
 * (set it with `className`, for example `rounded-16`). Decorative: tell assistive tech what is happening elsewhere.
 * Under reduced motion the colours stand still.
 */
export function GlowFrame({ active = true, intensity = 'md', width = 2, children, className, style, ...props }: GlowFrameProps) {
  return (
    <div {...props} className={`relative ${className ?? ''}`} style={style}>
      {children}
      <div
        aria-hidden
        data-active={active}
        className="noda-glow-frame"
        style={{ '--noda-glow-width': `${width}px`, '--noda-glow-blur': blur[intensity] } as CSSProperties}
      >
        <span />
        <span />
      </div>
    </div>
  );
}
