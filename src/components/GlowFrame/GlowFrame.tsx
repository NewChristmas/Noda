import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import './GlowFrame.css';

export type GlowFrameIntensity = 'sm' | 'md' | 'lg';

export interface GlowFrameProps extends HTMLAttributes<HTMLDivElement> {
  /** Shows the glow; it fades in and out. Use it for "AI is working" or "listening". */
  active?: boolean;
  /** How far the light reaches into the box: 12, 24 or 40 px, and at most a quarter of its shorter side. Default `md`. */
  intensity?: GlowFrameIntensity;
  /** Width of the edge in px: bright outside, it fades inwards. Default 2. */
  width?: number;
  children?: ReactNode;
}

const depth: Record<GlowFrameIntensity, number> = { sm: 12, md: 24, lg: 40 };

/** One soft band of colour along the edge: a masked ring inside a blurred wrapper, so the blur is never cut by the mask. */
const Band = ({ className, children = <span /> }: { className: string; children?: ReactNode }) => (
  <div className={`noda-glow-band ${className}`}>{children}</div>
);

/**
 * A frame lit from its edges: a bright multicolour edge, light that drifts inwards in two layers moving
 * against each other, and a faint halo outside. It follows the corner radius of the box (set it with
 * `className`, for example `rounded-16`). Decorative: tell assistive tech what is happening elsewhere.
 * Under reduced motion the colours stand still.
 */
export function GlowFrame({
  active = true,
  intensity = 'md',
  width = 2,
  children,
  className,
  style,
  ...props
}: GlowFrameProps) {
  return (
    <div {...props} className={`relative break-words ${className ?? ''}`} style={style}>
      {children}
      <div
        aria-hidden
        data-active={active}
        className="noda-glow-frame"
        style={{ '--noda-glow-width': `${width}px`, '--noda-glow-depth': `${depth[intensity]}px` } as CSSProperties}
      >
        <Band className="noda-glow-halo" />
        <div className="noda-glow-inside">
          <Band className="noda-glow-wash" />
          <Band className="noda-glow-light" />
        </div>
        <Band className="noda-glow-edge">
          {[4, 3, 2, 1].map((ring) => (
            <span key={ring} style={{ '--ring': ring } as CSSProperties} />
          ))}
        </Band>
      </div>
    </div>
  );
}
