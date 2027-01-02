import { useEffect, useRef, useState, type ReactNode, type VideoHTMLAttributes } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { CornersOut, Pause, Play } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { MediaSeekBar, formatMediaTime, useMediaState } from '../AudioPlayer/AudioPlayer';
import { ViewerButton } from '../ImageViewer/ImageViewer';

export interface VideoPlayerProps extends Omit<VideoHTMLAttributes<HTMLVideoElement>, 'controls' | 'children'> {
  src: string;
  /** Poster frame shown before play. */
  poster?: string;
  /** Names the video for screen readers: "Play <label>". */
  'aria-label': string;
  /** `<track kind="captions">` elements. Required when the video has speech. */
  children?: ReactNode;
  /** Wrapper classes (width, radius). */
  wrapperClassName?: string;
}

const HIDE_AFTER_MS = 3000;

/**
 * Figma Video Player: 16:9 inline video with custom controls. Controls=visible on pause and after a tap or key press;
 * Controls=hidden 3 s later while playing, leaving a thin progress line. Space plays, ← → seek 5 s, F fullscreen, M mute.
 */
export function VideoPlayer({
  src,
  poster,
  'aria-label': label,
  children,
  wrapperClassName = '',
  className = '',
  ...props
}: VideoPlayerProps) {
  const t = useMessages();
  const ref = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const { time, duration, isPlaying, toggle, seek } = useMediaState(ref);
  const [shown, setShown] = useState(true);
  const visible = shown || !isPlaying;

  useEffect(() => {
    if (!isPlaying || !shown) return;
    const t = setTimeout(() => setShown(false), HIDE_AFTER_MS);
    return () => clearTimeout(t);
  }, [isPlaying, shown]);

  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void box.current?.requestFullscreen?.();
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    setShown(true);
    // Leave keys to the seek slider and buttons that own them.
    if ((e.target as HTMLElement).closest('[role="slider"]')) return;
    const k = e.key.toLowerCase();
    if (k === ' ' && e.target === e.currentTarget) {
      e.preventDefault();
      toggle();
    } else if (k === 'arrowleft') seek(Math.max(0, time - 5));
    else if (k === 'arrowright') seek(Math.min(duration, time + 5));
    else if (k === 'f') fullscreen();
    else if (k === 'm' && ref.current) ref.current.muted = !ref.current.muted;
  };

  return (
    <div
      ref={box}
      role="group"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerMove={() => setShown(true)}
      className={`@container relative aspect-video w-full overflow-hidden rounded-16 bg-(--noda-neutral-800) text-(--noda-neutral-50) outline-none focus-visible:focus-ring ${wrapperClassName}`}
    >
      <video
        {...props}
        ref={ref}
        src={src || undefined}
        poster={poster}
        playsInline
        onClick={() => (isPlaying ? setShown((s) => !s) : toggle())}
        className={`size-full object-cover ${className}`}
      >
        {children}
      </video>

      {visible ? (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-(--noda-neutral-800)/60" />
          <ViewerButton
            size="lg"
            icon={isPlaying ? <Pause weight="fill" /> : <Play weight="fill" />}
            aria-label={t(isPlaying ? 'mediaPlayer.pause' : 'mediaPlayer.play', { title: label })}
            onPress={toggle}
            className="absolute top-1/2 left-1/2 -translate-1/2 @max-[240px]:size-32! @max-[240px]:[&_svg]:size-16!"
          />
          <div className="absolute inset-x-0 bottom-0 flex h-48 items-center gap-12 pr-12 pl-16 @max-[240px]:h-32 @max-[240px]:gap-8 @max-[240px]:px-8 @max-[136px]:hidden">
            <span className="text-p3 font-medium tabular-nums">{formatMediaTime(time)}</span>
            <MediaSeekBar
              tone="inverse"
              value={time}
              duration={duration}
              onSeek={seek}
              aria-label={t('mediaPlayer.seekIn', { title: label })}
            />
            {/* Figma: bare 16 px icon in a 24 px hit area, no surface. */}
            <AriaButton
              aria-label={t('mediaPlayer.fullscreen')}
              onPress={fullscreen}
              className="hit-area inline-flex size-24 shrink-0 cursor-default items-center justify-center rounded-full outline-none data-hovered:opacity-80 data-pressed:opacity-64 data-focus-visible:focus-ring [&_svg]:size-16"
            >
              <CornersOut />
            </AriaButton>
          </div>
        </>
      ) : (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-(--noda-neutral-800)/60"
        >
          <div className="absolute inset-x-12 bottom-12 h-4 overflow-hidden rounded-full bg-(--noda-neutral-50)/32">
            <div
              className="h-full bg-(--noda-neutral-50)"
              style={{ width: `${duration ? (time / duration) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
