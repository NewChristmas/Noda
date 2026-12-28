import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { Slider as AriaSlider, SliderThumb, SliderTrack } from 'react-aria-components';
import { DotsThree, Pause, Play } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { IconButton } from '../IconButton/IconButton';
import { Progress } from '../Progress/Progress';

/** 135 → "2:15"; 3725 → "1:02:05". */
export function formatMediaTime(s: number) {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    sec = Math.floor(s % 60);
  const mm = h ? String(m).padStart(2, '0') : String(m);
  return `${h ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

export interface MediaSeekBarProps {
  value: number;
  duration: number;
  onSeek: (time: number) => void;
  /** `inverse`: white on dark (Video Player); default: accent on light. */
  tone?: 'default' | 'inverse';
  'aria-label'?: string;
}

/** 4 px seek track from Figma Progress Bar sm, with a thumb that appears on hover and focus. Shared by Audio and Video Player. */
export function MediaSeekBar({
  value,
  duration,
  onSeek,
  tone = 'default',
  'aria-label': labelProp,
}: MediaSeekBarProps) {
  const t = useMessages();
  const label = labelProp ?? t('mediaPlayer.seek');
  const inv = tone === 'inverse';
  // The slider snaps its value to `step` (1 s for the arrow keys); draw fill and thumb from the exact time so they move smoothly.
  const pct = `${duration ? Math.min(value / duration, 1) * 100 : 0}%`;
  return (
    <AriaSlider
      aria-label={label}
      minValue={0}
      maxValue={duration || 1}
      step={1}
      value={Math.min(value, duration || 0)}
      onChange={(v) => onSeek(v as number)}
      isDisabled={!duration}
      className="group/seek w-full"
    >
      <SliderTrack className="relative flex h-16 w-full items-center">
        {() => (
          <>
            <div
              className={`h-4 w-full overflow-hidden rounded-full ${inv ? 'bg-(--noda-neutral-50)/32' : 'bg-(--border-color-primary) forced-colors:bg-[Canvas] forced-edge'}`}
            >
              <div className={`h-full ${inv ? 'bg-(--noda-neutral-50)' : 'bg-accent'}`} style={{ width: pct }} />
            </div>
            <SliderThumb
              aria-valuetext={t('common.itemOf', { index: formatMediaTime(value), total: formatMediaTime(duration) })}
              style={({ defaultStyle }) => ({ ...defaultStyle, left: pct })}
              className={`top-1/2 size-12 rounded-full opacity-0 outline-none group-hover/seek:opacity-100 data-dragging:opacity-100 data-focus-visible:opacity-100 data-focus-visible:focus-ring ${inv ? 'bg-(--noda-neutral-50)' : 'bg-accent'}`}
            />
          </>
        )}
      </SliderTrack>
    </AriaSlider>
  );
}

// Only one player sounds at a time: starting one pauses the previous.
let playing: HTMLMediaElement | null = null;
export function claimPlayback(el: HTMLMediaElement) {
  if (playing && playing !== el) playing.pause();
  playing = el;
}

/** Wires a media element to React state: time, duration, playing, loading. */
export function useMediaState(ref: React.RefObject<HTMLMediaElement | null>) {
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setPlaying] = useState(false);
  const [isLoading, setLoading] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on: Record<string, () => void> = {
      timeupdate: () => setTime(el.currentTime),
      durationchange: () => setDuration(el.duration),
      loadedmetadata: () => setDuration(el.duration),
      play: () => {
        claimPlayback(el);
        setPlaying(true);
      },
      pause: () => setPlaying(false),
      ended: () => setPlaying(false),
      waiting: () => setLoading(true),
      playing: () => setLoading(false),
      canplay: () => setLoading(false),
    };
    for (const [k, f] of Object.entries(on)) el.addEventListener(k, f);
    if (el.readyState >= 1) setDuration(el.duration);
    return () => {
      for (const [k, f] of Object.entries(on)) el.removeEventListener(k, f);
    };
  }, [ref]);
  // timeupdate fires only ~4 times a second, so the bar jumps; while playing, read the time every frame instead.
  useEffect(() => {
    const el = ref.current;
    if (!el || !isPlaying) return;
    let id = 0;
    const tick = () => {
      setTime(el.currentTime);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [ref, isPlaying]);
  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) {
      setLoading(el.readyState < 3);
      void el.play().catch(() => setLoading(false));
    } else el.pause();
  };
  const seek = (t: number) => {
    if (ref.current) {
      ref.current.currentTime = t;
      setTime(t);
    }
  };
  return { time, duration, isPlaying, isLoading, toggle, seek };
}

export interface AudioPlayerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  src: string;
  /** Figma "Title": file name or "Voice message". */
  title: string;
  /** Figma "Menu": shows the ghost "More options" button (speed, download, delete). */
  onMenu?: () => void;
  preload?: 'none' | 'metadata' | 'auto';
}

/** Figma Audio Player: play/pause, title, seek bar, time and a menu. States idle / playing / paused / loading follow the audio element. */
export function AudioPlayer({ src, title, onMenu, preload = 'metadata', className = '', ...props }: AudioPlayerProps) {
  const t = useMessages();
  const ref = useRef<HTMLAudioElement>(null);
  const { time, duration, isPlaying, isLoading, toggle, seek } = useMediaState(ref);
  const started = time > 0 || isPlaying;
  return (
    <div {...props} className={`flex items-center gap-12 rounded-16 bg-fill-secondary p-12 ${className}`}>
      <audio ref={ref} src={src || undefined} preload={preload} />
      <IconButton
        size="md"
        icon={isPlaying ? <Pause weight="fill" /> : <Play weight="fill" />}
        aria-label={t(isPlaying ? 'mediaPlayer.pause' : 'mediaPlayer.play', { title })}
        isPending={isLoading}
        onPress={toggle}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <p className="truncate text-p2 font-medium text-primary">{title}</p>
        {isLoading ? (
          <Progress size="sm" isIndeterminate aria-label={t('common.loading')} />
        ) : (
          <MediaSeekBar
            value={time}
            duration={duration}
            onSeek={seek}
            aria-label={t('mediaPlayer.seekIn', { title })}
          />
        )}
      </div>
      <span className="shrink-0 text-p3 text-secondary tabular-nums">
        {started ? `${formatMediaTime(time)} / ${formatMediaTime(duration)}` : formatMediaTime(duration)}
      </span>
      {onMenu && (
        <IconButton
          variant="ghost"
          size="sm"
          icon={<DotsThree />}
          aria-label={t('mediaPlayer.more')}
          onPress={onMenu}
        />
      )}
    </div>
  );
}
