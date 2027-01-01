import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { Slider as AriaSlider, SliderThumb, SliderTrack } from 'react-aria-components';
import { DotsThree, Pause, Play } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { IconButton } from '../IconButton/IconButton';
import { Progress } from '../Progress/Progress';
import { cx } from '../../utils/cx';
import { Waveform } from './Waveform';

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
  /** Draws the sound in place of the track: loudness from 0 to 1, evenly spaced over the recording. Only for the default tone. */
  waveform?: readonly number[];
  'aria-label'?: string;
}

/** Seconds per press of an arrow key. */
const KEY_STEP = 1;

/** 4 px seek track from Figma Progress Bar sm, or a waveform, with a thumb that appears on hover and focus. Shared by Audio and Video Player. */
export function MediaSeekBar({
  value,
  duration,
  onSeek,
  tone = 'default',
  waveform,
  'aria-label': labelProp,
}: MediaSeekBarProps) {
  const t = useMessages();
  const label = labelProp ?? t('mediaPlayer.seek');
  const inv = tone === 'inverse';
  // The slider snaps its value to `step`; draw fill and thumb from the exact time so they move smoothly.
  const pct = `${duration ? Math.min(value / duration, 1) * 100 : 0}%`;

  // With `step` at a second a short voice message has only a few places to seek to, so the step is fine and the arrow keys bring their own.
  const onKeyDownCapture = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!by || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || !duration) return;
    e.preventDefault();
    e.stopPropagation();
    onSeek(Math.min(Math.max(value + by * KEY_STEP, 0), duration));
  };

  // The slider says a bare number of seconds and takes no text of ours, so the text is set after each render.
  const inputRef = useRef<HTMLInputElement>(null);
  const valueText = t('common.itemOf', { index: formatMediaTime(value), total: formatMediaTime(duration) });
  useLayoutEffect(() => inputRef.current?.setAttribute('aria-valuetext', valueText));

  // A finger that goes up or down scrolls the page: the browser cancels the pointer, and the sound returns to where it was.
  const before = useRef(0);
  const onPointerDownCapture = () => {
    before.current = value;
  };
  const onPointerCancel = (e: PointerEvent) => {
    // The slider waits only for `pointerup`; without it the thumb stays in the hand.
    window.dispatchEvent(new window.PointerEvent('pointerup', { pointerId: e.pointerId, pointerType: e.pointerType }));
    onSeek(before.current);
  };

  return (
    <AriaSlider
      aria-label={label}
      minValue={0}
      maxValue={duration || 1}
      step={0.1}
      value={Math.min(value, duration || 0)}
      onChange={(v) => onSeek(v as number)}
      isDisabled={!duration}
      className="group/seek w-full"
    >
      <SliderTrack
        style={({ defaultStyle }) => ({ ...defaultStyle, touchAction: 'pan-y' })}
        onPointerDownCapture={onPointerDownCapture}
        onPointerCancel={onPointerCancel}
        className={cx('hit-area flex w-full items-center', waveform ? 'h-24' : 'h-16')}
      >
        {() => (
          <>
            {waveform ? (
              <Waveform peaks={waveform} played={pct} />
            ) : (
              <div
                className={`h-4 w-full overflow-hidden rounded-full ${inv ? 'bg-(--noda-neutral-50)/32' : 'bg-(--border-color-primary) forced-colors:bg-[Canvas] forced-edge'}`}
              >
                <div className={`h-full ${inv ? 'bg-(--noda-neutral-50)' : 'bg-accent'}`} style={{ width: pct }} />
              </div>
            )}
            <div className="contents" onKeyDownCapture={onKeyDownCapture}>
              <SliderThumb
                inputRef={inputRef}
                style={({ defaultStyle }) => ({ ...defaultStyle, left: pct, touchAction: 'pan-y' })}
                className={cx(
                  'top-1/2 rounded-full opacity-0 outline-none group-hover/seek:opacity-100 data-dragging:opacity-100 data-focus-visible:opacity-100 data-focus-visible:focus-ring',
                  waveform ? 'h-24 w-4' : 'size-12',
                  inv ? 'bg-(--noda-neutral-50)' : 'bg-accent',
                )}
              />
            </div>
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
  /**
   * Draws the sound in place of the seek bar: loudness from 0 to 1, evenly spaced over the recording. About 100 numbers
   * are enough for any width. Get them from your server or from `getWaveform`; an empty array keeps the place meanwhile.
   */
  waveform?: readonly number[];
  preload?: 'none' | 'metadata' | 'auto';
}

/** Figma Audio Player: play/pause, title, seek bar or waveform, time and a menu. States idle / playing / paused / loading follow the audio element. */
export function AudioPlayer({
  src,
  title,
  onMenu,
  waveform,
  preload = 'metadata',
  className = '',
  ...props
}: AudioPlayerProps) {
  const t = useMessages();
  const ref = useRef<HTMLAudioElement>(null);
  const { time, duration, isPlaying, isLoading, toggle, seek } = useMediaState(ref);
  const started = time > 0 || isPlaying;
  const timeText = (
    <span className="shrink-0 text-p3 text-secondary tabular-nums">
      {started ? `${formatMediaTime(time)} / ${formatMediaTime(duration)}` : formatMediaTime(duration)}
    </span>
  );
  return (
    <div
      {...props}
      className={`flex items-center gap-12 rounded-(--shape-chat-attachment-container) bg-fill-secondary p-12 ${className}`}
    >
      <audio ref={ref} src={src || undefined} preload={preload} />
      <IconButton
        size="md"
        icon={isPlaying ? <Pause weight="fill" /> : <Play weight="fill" />}
        aria-label={t(isPlaying ? 'mediaPlayer.pause' : 'mediaPlayer.play', { title })}
        isPending={isLoading}
        onPress={toggle}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex items-baseline gap-8">
          <p className="min-w-0 flex-1 truncate text-p2 font-medium text-primary">{title}</p>
          {/* Above a waveform: next to it the time would take a third of a phone's width. */}
          {waveform && timeText}
        </div>
        {isLoading && !waveform ? (
          <Progress size="sm" isIndeterminate aria-label={t('common.loading')} />
        ) : (
          <MediaSeekBar
            value={time}
            duration={duration}
            onSeek={seek}
            waveform={waveform}
            aria-label={t('mediaPlayer.seekIn', { title })}
          />
        )}
      </div>
      {!waveform && timeText}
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
