import type { HTMLAttributes } from 'react';
import { useAppLocale, useMessages } from '../LocaleProvider/useMessages';
import { Image } from '../Image/Image';

export interface PhotoGridItem {
  src: string;
  /** Photo description; read as "Photo 2 of 7, <alt>". */
  alt?: string;
}

export interface PhotoGridProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  /** All photos. Up to five tiles are shown; the rest become "+N" on the last tile (Figma "More"). */
  images: PhotoGridItem[];
  /** Tap on a tile: open Image Viewer at this index. "+N" opens at index 4. */
  onOpen?: (index: number) => void;
}

// Figma Count 1–5 at 358 px: 4:3; two squares; big left + two stacked; 2 × 2; two on top + three below (6-column grid).
const layouts = [
  '',
  'aspect-4/3',
  'aspect-2/1 grid-cols-2',
  'aspect-3/2 grid-cols-[2fr_1fr] grid-rows-2 [&>:first-child]:row-span-2',
  'aspect-square grid-cols-2 grid-rows-2',
  'aspect-[358/298] grid-cols-6 grid-rows-[3fr_2fr] [&>*]:col-span-2 [&>:nth-child(-n+2)]:col-span-3',
];

/** Figma Photo Grid: up to five photos of a message, post or review. */
export function PhotoGrid({ images, onOpen, className = '', ...props }: PhotoGridProps) {
  const t = useMessages();
  const shown = images.slice(0, 5);
  const more = images.length - shown.length;
  const rest = new Intl.NumberFormat(useAppLocale() ?? 'en').format(more);
  if (!shown.length) return null;
  return (
    <div
      {...props}
      role="group"
      className={`grid w-full gap-2 overflow-hidden rounded-16 ${layouts[shown.length]} ${className}`}
    >
      {shown.map((img, i) => {
        const isMore = more > 0 && i === shown.length - 1;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onOpen?.(i)}
            aria-label={
              isMore
                ? // The label says the number the way it is written on the tile.
                  t('photoGrid.more', { count: more }).replace(String(more), rest)
                : img.alt
                  ? t('photoGrid.openNamed', { index: i + 1, total: images.length, name: img.alt })
                  : t('photoGrid.open', { index: i + 1, total: images.length })
            }
            className="relative min-h-0 min-w-0 cursor-default outline-none focus-visible:z-1 focus-visible:focus-ring"
          >
            <Image src={img.src} alt="" radius="0" wrapperClassName="h-full" />
            {isMore && (
              // Pinned to light primitives like the Figma tile: white on the 60 % scrim reads on any photo.
              <span
                aria-hidden
                className="absolute inset-0 flex items-center justify-center bg-(--noda-neutral-800)/60 text-h3 text-(--noda-neutral-50) [container-type:inline-size]"
              >
                {/* A long number in a small tile gets smaller: a digit is about 0.65 em wide. */}
                <span style={{ fontSize: `min(1em, ${100 / ((rest.length + 1) * 0.65 + 0.6)}cqi)` }}>+{rest}</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
