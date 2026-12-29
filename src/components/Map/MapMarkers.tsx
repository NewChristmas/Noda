/** Map markers: the dot, pin and cluster marker, the price marker, and the marker popup and tooltip. */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import * as maplibregl from 'maplibre-gl';
import type { LngLatLike } from 'maplibre-gl';
import { Button as AriaButton } from 'react-aria-components';
import { MapPinSimple } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { CloseButton } from '../CloseButton/CloseButton';
import { cx } from '../../utils/cx';
import { useMap } from './mapShared';
import type { MapMarkerType, MapMarkerColor } from './Map';

const hues: Record<MapMarkerColor, { fill: string; halo: string }> = {
  blue: { fill: 'bg-accent-blue-500', halo: 'shadow-[0_0_0_4px_var(--color-accent-blue-200)]' },
  green: { fill: 'bg-accent-green-500', halo: 'shadow-[0_0_0_4px_var(--color-accent-green-200)]' },
  orange: { fill: 'bg-accent-orange-500', halo: 'shadow-[0_0_0_4px_var(--color-accent-orange-200)]' },
  red: { fill: 'bg-accent-red-500', halo: 'shadow-[0_0_0_4px_var(--color-accent-red-200)]' },
  purple: { fill: 'bg-accent-purple-500', halo: 'shadow-[0_0_0_4px_var(--color-accent-purple-200)]' },
};

export interface MarkerDotProps {
  /** Figma "Marker Type". */
  type?: MapMarkerType;
  /** Figma "Marker Color". */
  color?: MapMarkerColor;
  /** Figma "Selected": the halo ring and a larger size. */
  isSelected?: boolean;
  /** Figma "Label" text, shown under the marker. */
  label?: ReactNode;
  /** Figma "Count" of a cluster. */
  count?: number;
}

/** The marker artwork on its own (Figma "Map Marker"): no map and no interaction. `Map.Marker` wraps it. */
export function MarkerDot({ type = 'dot', color = 'blue', isSelected, label, count }: MarkerDotProps) {
  const h = hues[color];
  const size =
    type === 'dot'
      ? isSelected
        ? 'size-16'
        : 'size-12'
      : type === 'pin'
        ? isSelected
          ? 'size-28'
          : 'size-24'
        : isSelected
          ? 'size-40'
          : 'size-32';
  return (
    <span className="relative inline-flex flex-col items-center">
      <span
        className={`flex items-center justify-center rounded-full border-2 border-primary text-c2 font-medium text-on-color ${size} ${h.fill} ${isSelected || type === 'cluster' ? h.halo : 'shadow-1'}`}
      >
        {type === 'pin' && <MapPinSimple aria-hidden className="size-12" />}
        {type === 'cluster' && count}
      </span>
      {label && (
        <span className="pointer-events-none absolute top-full mt-4 whitespace-nowrap border border-secondary bg-primary px-8 py-2 text-c2 font-medium text-primary shadow-1 rounded-(--shape-map-marker-label)">
          {label}
        </span>
      )}
    </span>
  );
}

/** Puts React children on the map at `lngLat` through a MapLibre marker element (so they follow pan, zoom and rotation). */
export function MarkerHost({
  lngLat,
  raised,
  children,
}: {
  lngLat: LngLatLike;
  raised?: boolean;
  children: ReactNode;
}) {
  const map = useMap();
  // No map yet (first render, or on the server): there is nowhere to put the marker.
  const el = useMemo(() => map && document.createElement('div'), [map]);
  const marker = useRef<maplibregl.Marker | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the marker is created once per map; its position is updated by a separate effect.
  useEffect(() => {
    if (!map || !el) return;
    marker.current = new maplibregl.Marker({ element: el }).setLngLat(lngLat).addTo(map);
    return () => void marker.current?.remove();
    // lngLat is synced below
  }, [map, el]);
  const [lng, lat] = Array.isArray(lngLat)
    ? lngLat
    : 'lng' in lngLat
      ? [lngLat.lng, lngLat.lat]
      : [lngLat.lon, lngLat.lat];
  useEffect(() => void marker.current?.setLngLat([lng, lat]), [lng, lat]);
  useEffect(() => {
    if (el) el.style.zIndex = raised ? '2' : '';
  }, [el, raised]);
  return el && createPortal(children, el);
}

const markerButton =
  'group/marker hit-area inline-flex [--hit-reach-x:8px] cursor-default rounded-full outline-none data-focus-visible:focus-ring';

export interface MapMarkerProps extends MarkerDotProps {
  /** Position, `[longitude, latitude]`. */
  lngLat: LngLatLike;
  /** Names the marker for assistive technology, for example "Pearl pickup, open". Required. */
  'aria-label': string;
  onPress?: () => void;
  /** `Map.MarkerPopup` and `Map.MarkerTooltip`. */
  children?: ReactNode;
}

/** Figma "Map Marker": a dot, pin or cluster at a position. A button with a name. */
export function Marker({ lngLat, 'aria-label': ariaLabel, onPress, children, ...dot }: MapMarkerProps) {
  return (
    <MarkerHost lngLat={lngLat} raised={dot.isSelected}>
      <AriaButton aria-label={ariaLabel} onPress={onPress} className={markerButton}>
        <MarkerDot {...dot} />
      </AriaButton>
      {children}
    </MarkerHost>
  );
}

export interface MapPriceMarkerProps {
  lngLat: LngLatLike;
  /** Figma "Price", for example "$1,250". */
  price: ReactNode;
  /** Figma "Selected": inverse colors. */
  isSelected?: boolean;
  'aria-label': string;
  onPress?: () => void;
  children?: ReactNode;
}

/** Figma "Map Price Marker": a price tag for listings. */
export function PriceMarker({
  lngLat,
  price,
  isSelected,
  'aria-label': ariaLabel,
  onPress,
  children,
}: MapPriceMarkerProps) {
  return (
    <MarkerHost lngLat={lngLat} raised={isSelected}>
      <AriaButton
        aria-label={ariaLabel}
        onPress={onPress}
        className={cx(
          'group/marker hit-area inline-flex h-24 cursor-default items-center px-8 text-c2 font-medium whitespace-nowrap shadow-2 outline-none rounded-(--shape-map-price-marker-container) data-focus-visible:focus-ring',
          isSelected ? 'bg-inverse text-inverse' : 'border border-secondary bg-primary text-primary',
        )}
      >
        {price}
      </AriaButton>
      {children}
    </MarkerHost>
  );
}

export interface MapMarkerPopupProps {
  /** Figma "Title". */
  title: ReactNode;
  /** Figma "Subtitle". */
  subtitle?: ReactNode;
  /** Figma "Meta": the status line, for example "Open · 31 ready". */
  meta?: ReactNode;
  /** Figma "Close button". Esc calls it too. */
  onClose?: () => void;
  className?: string;
}

/** Figma "Map Popup": details of one place. Render it inside a `Map.Marker` while that marker is selected; focus moves into it. */
export function MarkerPopup({ title, subtitle, meta, onClose, className = '' }: MapMarkerPopupProps) {
  const t = useMessages();
  return (
    <div
      role="dialog"
      aria-label={typeof title === 'string' ? title : t('common.details')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose?.();
      }}
      // Clicks inside must not pan the map.
      onMouseDown={(e) => e.stopPropagation()}
      className={`absolute bottom-full left-1/2 z-1 mb-12 flex w-220 -translate-x-1/2 items-start gap-8 border border-secondary bg-overlay p-12 text-left shadow-3 rounded-(--shape-map-popup-container) ${className}`}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-p2 font-medium text-primary">{title}</span>
        {subtitle && <span className="truncate text-c2 text-secondary">{subtitle}</span>}
        {meta && <span className="mt-4 text-c2 font-medium text-status-success">{meta}</span>}
      </div>
      {onClose && (
        <CloseButton size="sm" aria-label={t('common.close')} onPress={onClose} autoFocus className="-mt-4 -mr-4" />
      )}
    </div>
  );
}

export interface MapMarkerTooltipProps {
  children: ReactNode;
  /** Show without hover or focus (docs and tests). */
  isOpen?: boolean;
  className?: string;
}

/** Figma "Map Tooltip": a short hover label. Shown on hover and keyboard focus of its marker; keep the text in the marker's `aria-label` too, this one is decorative. */
export function MarkerTooltip({ children, isOpen, className = '' }: MapMarkerTooltipProps) {
  return (
    <span
      aria-hidden
      className={cx(
        'pointer-events-none absolute bottom-full left-1/2 mb-8 -translate-x-1/2 whitespace-nowrap bg-inverse px-8 py-4 text-c2 text-inverse shadow-2 rounded-(--shape-map-tooltip-container)',
        'transition-opacity duration-(--duration-fast) ease-standard motion-reduce:transition-none',
        isOpen ? 'opacity-100' : 'opacity-0 group-hover/marker:opacity-100 group-focus-within/marker:opacity-100',
        className,
      )}
    >
      {children}
    </span>
  );
}

// ---------------------------------------------------------------- Data layers
