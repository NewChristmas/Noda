import { useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import { ImageBroken } from 'lucevias';
import { Skeleton } from '../Skeleton/Skeleton';

export type ImageAspectRatio = '1/1' | '4/3' | '3/2' | '16/10' | '16/9' | '2/1' | '3/4' | '2/3' | '9/16';
export type ImageState = 'loaded' | 'loading' | 'error';

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'children'> {
  /** Required: describe the image in context, or pass `alt=""` when it is decorative. */
  alt: string;
  /** Figma "Ratio". The frame keeps the shape; the picture is cropped, never stretched. */
  aspectRatio?: ImageAspectRatio;
  /** Figma "State": set it to force a state (docs, skeletons). By default it follows the load of `src`. */
  state?: ImageState;
  /** Figma "Overlay": `bg/scrim` gradient for text on top. Put the text in `children`. */
  overlay?: boolean;
  /** Figma "Radius": any CSS length. Defaults to the shape token (radius/20). */
  radius?: string;
  /** Text on top of the image (use with `overlay`). */
  children?: ReactNode;
  wrapperClassName?: string;
}

/** An image with a fixed aspect ratio and loading and error states. */
export function Image({
  aspectRatio = '4/3',
  state,
  overlay,
  radius,
  children,
  wrapperClassName = '',
  className = '',
  style,
  onLoad,
  onError,
  src,
  alt,
  ...props
}: ImageProps) {
  const [own, setOwn] = useState<ImageState>('loading');
  const [prevSrc, setPrevSrc] = useState(src);
  if (src !== prevSrc) {
    setPrevSrc(src);
    setOwn('loading');
  }
  const current = state ?? own;
  return (
    <div
      aria-busy={current === 'loading'}
      className={`relative w-full overflow-hidden bg-fill-secondary ${wrapperClassName}`}
      style={{ aspectRatio, borderRadius: radius ?? 'var(--shape-image-container)' }}
    >
      {current !== 'error' && src && (
        <img
          {...props}
          src={src}
          alt={alt}
          style={style}
          className={`absolute inset-0 size-full object-cover ${current === 'loading' ? 'opacity-0' : ''} ${className}`}
          onLoad={(e) => {
            setOwn('loaded');
            onLoad?.(e);
          }}
          onError={(e) => {
            setOwn('error');
            onError?.(e);
          }}
        />
      )}
      {current === 'loading' && <Skeleton shape="rect" className="absolute inset-0 size-full rounded-none" />}
      {/* Keep the alt on the image state; the fallback icon is decoration. */}
      {current === 'error' && (
        <div
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
          className="absolute inset-0 flex items-center justify-center text-icon-secondary [&_svg]:size-[20%] [&_svg]:min-w-16"
        >
          <ImageBroken aria-hidden />
        </div>
      )}
      {overlay && (
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(to_top,var(--background-color-scrim),transparent_65%)]"
        />
      )}
      {children && (
        <div className="absolute inset-0 flex flex-col justify-end p-24 break-words text-(--noda-neutral-50)">
          {children}
        </div>
      )}
    </div>
  );
}
