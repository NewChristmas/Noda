import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { CaretLeft, CaretRight } from 'lucevias';
import { IconButton } from '../IconButton/IconButton';
import { cx } from '../../utils/cx';

export type CarouselType = 'hero' | 'cards';

export interface CarouselProps {
  /** Figma "Type": `hero` overlays arrows and inverse dots on full-width slides, `cards` puts arrows in a header and dots below. */
  type?: CarouselType;
  /** Slides visible at once; a fraction (2.4) shows a peek of the next one. Defaults to 1 (hero) or 2.4 (cards). */
  slidesPerView?: number;
  /** Figma "Title": shown in the header (`cards`) and used as the accessible name of the carousel. */
  title?: ReactNode;
  'aria-label'?: string;
  /** Figma "Arrows". */
  navigation?: boolean;
  /** Figma "Dots". */
  pagination?: boolean;
  /** Figma "Slide": Image or Card elements. */
  children: ReactNode;
  className?: string;
}

const GAP = 16;

function Dots({
  count,
  active,
  inverse,
  onGo,
}: {
  count: number;
  active: number;
  inverse: boolean;
  onGo: (i: number) => void;
}) {
  return (
    <div className="flex items-center gap-4">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Go to slide ${i + 1}`}
          aria-current={i === active || undefined}
          onClick={() => onGo(i)}
          // A 6 px dot with a larger hit area; the active one is a 20 × 6 pill.
          className={cx(
            'relative h-6 cursor-pointer rounded-(--shape-carousel-dot-container) outline-none transition-[width,background-color] duration-(--duration-medium) ease-standard before:absolute before:-inset-8 motion-reduce:transition-none focus-visible:focus-ring',
            i === active ? 'w-20' : 'w-6',
            inverse
              ? i === active
                ? 'bg-(--noda-neutral-50)'
                : 'bg-(--noda-neutral-50)/55'
              : i === active
                ? 'bg-accent'
                : 'bg-(--border-color-strong)',
          )}
        />
      ))}
    </div>
  );
}

/** Several slides in one place, scrolled with swipe, arrows or dots (CSS scroll-snap). Auto-play is intentionally not offered. */
export function Carousel({
  type = 'cards',
  slidesPerView,
  title,
  navigation = true,
  pagination = true,
  children,
  className = '',
  ...props
}: CarouselProps) {
  const hero = type === 'hero';
  const perView = slidesPerView ?? (hero ? 1 : 2.4);
  const slides = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const label = props['aria-label'] ?? (typeof title === 'string' ? title : undefined);

  const step = () => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    return first ? first.offsetWidth + GAP : 0;
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: the track is a ref; only the number of slides changes the bounds.
  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const max = slides.length - 1;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({ left: Math.min(Math.max(i, 0), max) * step(), behavior: reduce ? 'auto' : 'smooth' });
    },
    [slides.length],
  );
  // Arrows step from where the track really is. At the end `active` jumps to the last dot, but the track sits
  // between slides when several fit in view, so stepping back from `active` would aim past the end and not move.
  const pos = () => {
    const el = track.current;
    return el ? el.scrollLeft / (step() || 1) : 0;
  };
  const prev = () => go(Math.ceil(pos() - 0.05) - 1);
  const next = () => go(Math.floor(pos() + 0.05) + 1);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the track is a ref; listeners are reattached only when the number of slides changes.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
      setAtEnd(end);
      setActive(end ? slides.length - 1 : Math.round(el.scrollLeft / (step() || 1)));
    };
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [slides.length]);

  const arrows = (
    <div className={hero ? 'contents' : 'flex gap-8'}>
      <IconButton
        variant={hero ? 'secondary' : 'outline'}
        size="sm"
        aria-label="Previous slide"
        icon={<CaretLeft />}
        isDisabled={active === 0}
        onPress={prev}
        className={hero ? 'absolute top-1/2 left-12 z-1 -translate-y-1/2 rounded-full' : 'rounded-full'}
      />
      <IconButton
        variant={hero ? 'secondary' : 'outline'}
        size="sm"
        aria-label="Next slide"
        icon={<CaretRight />}
        isDisabled={atEnd}
        onPress={next}
        className={hero ? 'absolute top-1/2 right-12 z-1 -translate-y-1/2 rounded-full' : 'rounded-full'}
      />
    </div>
  );

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={`relative flex min-w-0 flex-col gap-12 ${className}`}
    >
      {!hero && (title || navigation) && (
        <div className="flex items-center justify-between gap-16">
          {title && <h3 className="text-p1 font-medium text-primary">{title}</h3>}
          {navigation && arrows}
        </div>
      )}
      <div className="relative">
        {hero && navigation && arrows}
        <div
          ref={track}
          tabIndex={0}
          aria-label={label ? `${label} slides` : 'Slides'}
          role="group"
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-(--shape-carousel-container) outline-none [scrollbar-width:none] focus-visible:focus-ring [&::-webkit-scrollbar]:hidden motion-safe:scroll-smooth"
          style={{ gap: GAP }}
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              className="min-w-0 shrink-0 snap-start"
              style={{ width: `calc((100% - ${GAP * (perView - 1)}px) / ${perView})` }}
            >
              {slide}
            </div>
          ))}
        </div>
        {hero && pagination && (
          <div className="absolute right-24 bottom-24">
            <Dots count={slides.length} active={active} inverse onGo={go} />
          </div>
        )}
      </div>
      {!hero && pagination && <Dots count={slides.length} active={active} inverse={false} onGo={go} />}
    </section>
  );
}
