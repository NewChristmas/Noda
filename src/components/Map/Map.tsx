import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import * as maplibregl from 'maplibre-gl';
import type { GeoJSONSourceSpecification, LayerSpecification, LngLatLike, StyleSpecification } from 'maplibre-gl';
import { Button as AriaButton } from 'react-aria-components';
import { Compass, CornersIn, CornersOut, Gps, MagnifyingGlassMinus, MagnifyingGlassPlus, MapPinSimple } from 'lucevias';
import { CloseButton } from '../CloseButton/CloseButton';
import { IconButton } from '../IconButton/IconButton';
import { Separator } from '../Separator/Separator';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../../utils/cx';

export type MapMarkerType = 'dot' | 'pin' | 'cluster';
export type MapMarkerColor = 'blue' | 'green' | 'orange' | 'red' | 'purple';
export type MapControlsPosition = 'bottom-right' | 'top-right' | 'bottom-left' | 'top-left';
export type MapStyle = string | StyleSpecification;

export const LIBERTY_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
// CARTO Dark Matter: the OpenMapTiles dark-matter design, served without an API key (needs the CARTO credit below).
export const DARK_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

// Bundlers (and Vite's dev pre-bundling) cannot find the worker next to the pre-bundled library, so point to it explicitly.

const MapCtx = createContext<maplibregl.Map | null>(null);
/** The MapLibre instance behind the nearest `Map`, for custom layers and sources. `null` until the map has loaded. */
export const useMap = () => useContext(MapCtx);

// Checked once: every probe holds a WebGL context, and past ~16 the browser drops the oldest (a live map on busy pages).
let webgl: boolean | undefined;
const webglAvailable = () => {
  if (webgl !== undefined) return webgl;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    webgl = Boolean(gl);
  } catch {
    webgl = false;
  }
  return webgl;
};

const useDark = () => {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  useEffect(() => {
    const o = new MutationObserver(() => setDark(document.documentElement.dataset.theme === 'dark'));
    o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => o.disconnect();
  }, []);
  return dark;
};

// ---------------------------------------------------------------- Markers

// Static class names so Tailwind sees them. Dot and pin use accent/<hue>/500, halo (selected, cluster) accent/<hue>/200.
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
function MarkerDot({ type = 'dot', color = 'blue', isSelected, label, count }: MarkerDotProps) {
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
function MarkerHost({ lngLat, raised, children }: { lngLat: LngLatLike; raised?: boolean; children: ReactNode }) {
  const map = useMap();
  const el = useMemo(() => document.createElement('div'), []);
  const marker = useRef<maplibregl.Marker | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the marker is created once per map; its position is updated by a separate effect.
  useEffect(() => {
    if (!map) return;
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
    el.style.zIndex = raised ? '2' : '';
  }, [el, raised]);
  return createPortal(children, el);
}

const markerButton =
  'group/marker relative inline-flex cursor-default rounded-full outline-none data-focus-visible:focus-ring';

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
function Marker({ lngLat, 'aria-label': ariaLabel, onPress, children, ...dot }: MapMarkerProps) {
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
function PriceMarker({ lngLat, price, isSelected, 'aria-label': ariaLabel, onPress, children }: MapPriceMarkerProps) {
  return (
    <MarkerHost lngLat={lngLat} raised={isSelected}>
      <AriaButton
        aria-label={ariaLabel}
        onPress={onPress}
        className={cx(
          'group/marker relative inline-flex h-24 cursor-default items-center px-8 text-c2 font-medium whitespace-nowrap shadow-2 outline-none rounded-(--shape-map-price-marker-container) data-focus-visible:focus-ring',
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
function MarkerPopup({ title, subtitle, meta, onClose, className = '' }: MapMarkerPopupProps) {
  return (
    <div
      role="dialog"
      aria-label={typeof title === 'string' ? title : 'Details'}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose?.();
      }}
      // Clicks inside must not pan the map.
      onMouseDown={(e) => e.stopPropagation()}
      className={`absolute bottom-full left-1/2 z-10 mb-12 flex w-220 -translate-x-1/2 items-start gap-8 border border-secondary bg-overlay p-12 text-left shadow-3 rounded-(--shape-map-popup-container) ${className}`}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-p2 font-medium text-primary">{title}</span>
        {subtitle && <span className="truncate text-c2 text-secondary">{subtitle}</span>}
        {meta && <span className="mt-4 text-c2 font-medium text-status-success">{meta}</span>}
      </div>
      {onClose && <CloseButton size="sm" aria-label="Close" onPress={onClose} autoFocus className="-mt-4 -mr-4" />}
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
function MarkerTooltip({ children, isOpen, className = '' }: MapMarkerTooltipProps) {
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

type LngLat = [number, number];
type Tone = (shade: number, alpha?: number) => string;

let probe: CanvasRenderingContext2D | null = null;
/** Resolves a CSS color token to `rgba()` through a canvas pixel: MapLibre cannot parse oklch or color-mix. */
const tokenColor = (name: string, alpha = 1) => {
  probe ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!probe) return `rgba(0,0,0,${alpha})`;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#000';
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return `rgba(${r},${g},${b},${alpha})`;
};

/**
 * Adds a GeoJSON source and layers to the map once its style has loaded, rebuilds them when `props` change or the theme switches,
 * re-adds them after `setStyle`, and removes them on unmount. `build` gets a `tone(shade, alpha)` reader for `--color-accent-<color>-<shade>`.
 */
function useGeoLayer(
  props: { color: MapMarkerColor; [prop: string]: unknown },
  build: (tone: Tone) => {
    data: GeoJSONSourceSpecification['data'];
    layers: Omit<LayerSpecification, 'id' | 'source'>[];
  },
) {
  const map = useMap();
  const id = useId();
  const dark = useDark();
  const latest = useRef(build);
  latest.current = build;
  const key = JSON.stringify(props);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` is the data serialised to a string; the layer is rebuilt only when it changes.
  useEffect(() => {
    if (!map) return;
    const ids: string[] = [];
    const clear = () => {
      for (const l of ids) map.getLayer(l) && map.removeLayer(l);
      map.getSource(id) && map.removeSource(id);
      ids.length = 0;
    };
    const apply = () => {
      clear();
      const { data, layers } = latest.current((shade, alpha = 1) =>
        tokenColor(`--color-accent-${props.color}-${shade}`, alpha),
      );
      map.addSource(id, { type: 'geojson', data });
      layers.forEach((l, i) => {
        ids.push(`${id}-${i}`);
        map.addLayer({ ...l, id: `${id}-${i}`, source: id } as LayerSpecification);
      });
    };
    // isStyleLoaded() is false while sprites or images are still arriving, after 'style.load' has fired; 'idle' catches that.
    if (map.isStyleLoaded()) apply();
    else map.once('idle', apply);
    map.on('style.load', apply);
    return () => {
      map.off('idle', apply);
      map.off('style.load', apply);
      try {
        clear(); // throws when the map was already removed
      } catch {
        /* nothing left to clean */
      }
    };
  }, [map, id, key, dark]);
}

export interface MapRouteProps {
  /** Path, `[longitude, latitude]` pairs (a GeoJSON LineString). */
  coordinates: LngLat[];
  /** Accent hue, same set as the markers. */
  color?: MapMarkerColor;
  /** Line width in px. */
  width?: number;
  /** Dashed line, for a planned or pending path. */
  isDashed?: boolean;
}

/** Figma "Example: route": a line over the map, colored from `accent/<color>/500`. Needs a text alternative outside the map, the canvas is not readable by assistive technology. */
function Route({ coordinates, color = 'blue', width = 4, isDashed }: MapRouteProps) {
  useGeoLayer({ coordinates, color, width, isDashed }, (tone) => ({
    data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } },
    layers: [
      {
        type: 'line',
        layout: { 'line-cap': isDashed ? 'butt' : 'round', 'line-join': 'round' },
        paint: { 'line-color': tone(500), 'line-width': width, ...(isDashed && { 'line-dasharray': [2, 2] }) },
      },
    ],
  }));
  return null;
}

export interface MapZoneProps {
  /** Outline, `[longitude, latitude]` pairs; the ring closes itself. */
  coordinates: LngLat[];
  color?: MapMarkerColor;
  /** Fill opacity, 0 to 1. */
  fillOpacity?: number;
  /** Name of the zone, placed at its center. */
  label?: ReactNode;
}

/** Figma "Example: zones": a polygon with a translucent fill and a solid outline. */
function Zone({ coordinates, color = 'blue', fillOpacity = 0.2, label }: MapZoneProps) {
  useGeoLayer({ coordinates, color, fillOpacity }, (tone) => ({
    data: {
      type: 'Feature',
      properties: {},
      geometry: { type: 'Polygon', coordinates: [[...coordinates, coordinates[0]]] },
    },
    layers: [
      { type: 'fill', paint: { 'fill-color': tone(500, fillOpacity) } },
      { type: 'line', layout: { 'line-join': 'round' }, paint: { 'line-color': tone(500), 'line-width': 2 } },
    ],
  }));
  // shortcut: vertex average, not the true centroid; fine for convex zones.
  const at = coordinates.reduce<LngLat>(
    (a, c) => [a[0] + c[0] / coordinates.length, a[1] + c[1] / coordinates.length],
    [0, 0],
  );
  const map = useMap();
  return map && label ? (
    <MarkerHost lngLat={at}>
      <span className="pointer-events-none whitespace-nowrap border border-secondary bg-primary px-8 py-2 text-c2 font-medium text-primary shadow-1 rounded-(--shape-map-marker-label)">
        {label}
      </span>
    </MarkerHost>
  ) : null;
}

export interface MapHeatmapProps {
  /** Weighted points; `weight` defaults to 1. */
  points: { lngLat: LngLat; weight?: number }[];
  color?: MapMarkerColor;
  /** Influence radius of one point, in px. */
  radius?: number;
  /** Multiplier of the density. */
  intensity?: number;
}

/** Figma "Example: heatmap": density of weighted points, fading from transparent through `accent/<color>/200` to `accent/<color>/500`. */
function Heatmap({ points, color = 'orange', radius = 28, intensity = 1 }: MapHeatmapProps) {
  useGeoLayer({ points, color, radius, intensity }, (tone) => ({
    data: {
      type: 'FeatureCollection',
      features: points.map((p) => ({
        type: 'Feature',
        properties: { weight: p.weight ?? 1 },
        geometry: { type: 'Point', coordinates: p.lngLat },
      })),
    },
    layers: [
      {
        type: 'heatmap',
        paint: {
          'heatmap-weight': ['get', 'weight'],
          'heatmap-radius': radius,
          'heatmap-intensity': intensity,
          'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0,
            tone(200, 0),
            0.4,
            tone(200, 0.7),
            1,
            tone(500, 0.9),
          ],
        },
      },
    ],
  }));
  return null;
}

const rad = Math.PI / 180;
/** Points along the great circle between two positions (slerp). shortcut: ignores the antimeridian. */
const greatCircle = ([lo1, la1]: LngLat, [lo2, la2]: LngLat, n: number): LngLat[] => {
  const p = (lo: number, la: number) => [
    Math.cos(la * rad) * Math.cos(lo * rad),
    Math.cos(la * rad) * Math.sin(lo * rad),
    Math.sin(la * rad),
  ];
  const a = p(lo1, la1);
  const b = p(lo2, la2);
  const d = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  if (d < 1e-9)
    return [
      [lo1, la1],
      [lo2, la2],
    ];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const [x, y, z] = a.map((v, k) => (Math.sin((1 - t) * d) * v + Math.sin(t * d) * b[k]) / Math.sin(d));
    return [Math.atan2(y, x) / rad, Math.atan2(z, Math.hypot(x, y)) / rad];
  });
};

/** Quadratic Bezier bowed sideways by `bend` times the distance, in degree space. */
const quadratic = ([x1, y1]: LngLat, [x2, y2]: LngLat, bend: number, n: number): LngLat[] => {
  const cx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const cy = (y1 + y2) / 2 + (x2 - x1) * bend;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2];
  });
};

export interface MapArcProps extends Omit<MapRouteProps, 'coordinates'> {
  from: LngLat;
  to: LngLat;
  /** `quadratic`: a bowed curve, reads well at city scale. `great-circle`: the shortest path on the globe, for long distances. */
  curve?: 'quadratic' | 'great-circle';
  /** How far a quadratic curve bows, as a share of the distance; negative bows the other way. */
  bend?: number;
}

/** Figma "Example: arcs": a curved line between two points, computed in the browser. */
function Arc({ from, to, curve = 'quadratic', bend = 0.25, ...line }: MapArcProps) {
  return (
    <Route {...line} coordinates={curve === 'quadratic' ? quadratic(from, to, bend, 48) : greatCircle(from, to, 64)} />
  );
}

// ---------------------------------------------------------------- Controls

const positions: Record<MapControlsPosition, string> = {
  'bottom-right': 'bottom-12 right-12',
  'top-right': 'top-12 right-12',
  'bottom-left': 'bottom-12 left-12',
  'top-left': 'top-12 left-12',
};

// Button hover follows the box corners minus its 1px border (nested radius).
const box = 'overflow-hidden border border-secondary bg-overlay shadow-2 [--pad:1px] [&_button]:nested-radius';

export interface MapControlsProps {
  /** Figma "Controls Position". */
  position?: MapControlsPosition;
  /** Zoom in and out. */
  showZoom?: boolean;
  showLocate?: boolean;
  /** Resets the bearing to north; the icon turns with the map. */
  showCompass?: boolean;
  showFullscreen?: boolean;
  /** Called with the coordinates when Locate succeeds. */
  onLocate?: (position: GeolocationPosition) => void;
  className?: string;
}

/** Figma "Map Controls": zoom, compass, locate and fullscreen as token buttons in any corner. Used inside `Map`; `Map` renders it from its `controls` props. */
function Controls({
  position = 'bottom-right',
  showZoom = true,
  showLocate = true,
  showCompass = false,
  showFullscreen = false,
  onLocate,
  className = '',
}: MapControlsProps) {
  const map = useMap();
  const [bearing, setBearing] = useState(0);
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!map) return;
    const rotate = () => setBearing(map.getBearing());
    const fs = () => setFull(Boolean(document.fullscreenElement));
    map.on('rotate', rotate);
    document.addEventListener('fullscreenchange', fs);
    return () => {
      map.off('rotate', rotate);
      document.removeEventListener('fullscreenchange', fs);
    };
  }, [map]);
  const off = !map;
  return (
    <div className={`absolute z-10 flex flex-col items-center gap-8 ${positions[position]} ${className}`}>
      {showFullscreen && (
        <div
          className={`${box} rounded-(--shape-map-controls-fullscreen) [--radius-outer:var(--shape-map-controls-fullscreen)]`}
        >
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
            isDisabled={off}
            icon={full ? <CornersIn aria-hidden /> : <CornersOut aria-hidden />}
            onPress={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : map?.getContainer().closest<HTMLElement>('[data-map-root]')?.requestFullscreen()
            }
          />
        </div>
      )}
      {showCompass && (
        <div
          className={`${box} rounded-(--shape-map-controls-compass) [--radius-outer:var(--shape-map-controls-compass)]`}
        >
          <IconButton
            variant="ghost"
            size="sm"
            aria-label="Reset bearing to north"
            isDisabled={off}
            icon={<Compass aria-hidden style={{ transform: `rotate(${-bearing}deg)` }} />}
            onPress={() => map?.easeTo({ bearing: 0, pitch: 0 })}
          />
        </div>
      )}
      {showLocate && (
        <div
          className={`${box} rounded-(--shape-map-controls-locate) [--radius-outer:var(--shape-map-controls-locate)]`}
        >
          <IconButton
            variant="ghost"
            size="sm"
            aria-label="Locate"
            isDisabled={off}
            icon={<Gps aria-hidden />}
            onPress={() =>
              navigator.geolocation?.getCurrentPosition((p) => {
                map?.flyTo({ center: [p.coords.longitude, p.coords.latitude], zoom: Math.max(map.getZoom(), 14) });
                onLocate?.(p);
              })
            }
          />
        </div>
      )}
      {showZoom && (
        <div
          className={`${box} flex flex-col rounded-(--shape-map-controls-zoom) [--radius-outer:var(--shape-map-controls-zoom)]`}
        >
          <IconButton
            variant="ghost"
            size="sm"
            aria-label="Zoom in"
            isDisabled={off}
            icon={<MagnifyingGlassPlus aria-hidden />}
            onPress={() => map?.zoomIn()}
          />
          <Separator variant="secondary" isDecorative />
          <IconButton
            variant="ghost"
            size="sm"
            aria-label="Zoom out"
            isDisabled={off}
            icon={<MagnifyingGlassMinus aria-hidden />}
            onPress={() => map?.zoomOut()}
          />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Map

export interface MapProps {
  /** Initial and current center, `[longitude, latitude]`. Changing it eases the map there. */
  center?: [number, number];
  zoom?: number;
  bearing?: number;
  pitch?: number;
  /** MapLibre style URL or object for the light theme. Default: OpenFreeMap "liberty" (no key needed). */
  mapStyle?: MapStyle;
  /** Style for the dark theme (`data-theme="dark"`). Default: OpenFreeMap "dark". Set equal to `mapStyle` to use one style in both. */
  darkMapStyle?: MapStyle;
  /** Figma "Controls". */
  controls?: boolean;
  /** Figma "Controls Position". */
  controlsPosition?: MapControlsPosition;
  /** Which buttons the controls show. */
  controlsProps?: Omit<MapControlsProps, 'position'>;
  /** Accessible name of the map region. */
  'aria-label'?: string;
  /** Figma "Loading": a veil with a spinner over the map. */
  isLoading?: boolean;
  /** Attribution required by the tile provider. Keep it. */
  attribution?: ReactNode;
  /** Shown instead of the map when WebGL is unavailable. */
  fallback?: ReactNode;
  /** Show the fallback even when WebGL works (docs and tests). */
  forceFallback?: boolean;
  /** Called when a pan, zoom or rotate ends. */
  onMoveEnd?: (view: { center: [number, number]; zoom: number; bearing: number; pitch: number }) => void;
  /** `Map.Marker`, `Map.PriceMarker`, or your own layers through `useMap()`. */
  children?: ReactNode;
  className?: string;
}

const defaultAttribution = (
  <>
    <a href="https://openfreemap.org" target="_blank" rel="noreferrer" className="underline">
      OpenFreeMap
    </a>{' '}
    <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer" className="underline">
      © OpenMapTiles
    </a>{' '}
    Data from{' '}
    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">
      OpenStreetMap
    </a>
  </>
);

const cartoAttribution = (
  <>
    <a href="https://carto.com/attributions" target="_blank" rel="noreferrer" className="underline">
      © CARTO
    </a>{' '}
    Data from{' '}
    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">
      OpenStreetMap
    </a>
  </>
);

function MapRoot({
  center = [-122.68, 45.52],
  zoom = 11,
  bearing = 0,
  pitch = 0,
  mapStyle = LIBERTY_STYLE,
  darkMapStyle = DARK_STYLE,
  controls = true,
  controlsPosition = 'bottom-right',
  controlsProps,
  'aria-label': ariaLabel = 'Map',
  isLoading,
  attribution,
  fallback,
  forceFallback,
  onMoveEnd,
  children,
  className = 'h-400',
}: MapProps) {
  const host = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<maplibregl.Map | null>(null);
  const supported = useMemo(() => !forceFallback && webglAvailable(), [forceFallback]);
  const dark = useDark();
  const style = dark ? darkMapStyle : mapStyle;
  const credit = attribution ?? (style === DARK_STYLE ? cartoAttribution : defaultAttribution);
  const first = useRef({ center, zoom, bearing, pitch, style });
  const moveEnd = useRef(onMoveEnd);
  moveEnd.current = onMoveEnd;

  useEffect(() => {
    if (!supported || !host.current) return;
    const { center: c, zoom: z, bearing: b, pitch: p, style: s } = first.current;
    let m: maplibregl.Map;
    try {
      // Attribution and controls are our own React components, so MapLibre's default control CSS is not used.
      m = new maplibregl.Map({
        container: host.current,
        style: s,
        center: c,
        zoom: z,
        bearing: b,
        pitch: p,
        attributionControl: false,
      });
    } catch {
      return;
    }
    m.on('error', () => {}); // tile or style failures must not crash the page
    m.on('moveend', () => {
      const { lng, lat } = m.getCenter();
      moveEnd.current?.({ center: [lng, lat], zoom: m.getZoom(), bearing: m.getBearing(), pitch: m.getPitch() });
    });
    setMap(m);
    return () => {
      m.remove();
      setMap(null);
    };
  }, [supported]);

  const didStyle = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: reacts to the style only; the map instance is created with it.
  useEffect(() => {
    // Skip the first run: the map is created with this style already.
    if (!didStyle.current) {
      didStyle.current = true;
      return;
    }
    map?.setStyle(style);
  }, [style]);
  const didView = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: reacts to the view props only; the map instance is created with them.
  useEffect(() => {
    // Skip the first run: the map is created at this view already.
    if (!didView.current) {
      didView.current = true;
      return;
    }
    map?.easeTo({ center, zoom, bearing, pitch });
  }, [center[0], center[1], zoom, bearing, pitch]);

  const shellCls = `relative overflow-hidden border border-secondary bg-secondary rounded-(--shape-map-container) ${className}`;
  if (!supported) {
    return (
      <div
        role="region"
        aria-label={ariaLabel}
        className={`${shellCls} flex items-center justify-center p-24 text-center`}
      >
        {fallback ?? (
          <p className="max-w-280 text-p2 text-secondary">
            The map cannot be shown because WebGL is not available in this browser. Use the list of places instead.
          </p>
        )}
      </div>
    );
  }
  const attrSide = controls && controlsPosition === 'bottom-left' ? 'right-0' : 'left-0';
  return (
    <div data-map-root role="region" aria-label={ariaLabel} className={shellCls}>
      {/* Inline: the unlayered maplibre CSS (position: relative) would beat a Tailwind utility. */}
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      <MapCtx.Provider value={map}>
        {children}
        {controls && <Controls position={controlsPosition} {...controlsProps} />}
      </MapCtx.Provider>
      <p className={`absolute bottom-0 ${attrSide} z-10 max-w-full bg-overlay/80 px-8 py-2 text-c2 text-secondary`}>
        {credit}
      </p>
      {isLoading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-primary/60 rounded-(--shape-map-overlay)">
          <Spinner size="lg" aria-label="Loading map" />
        </div>
      )}
    </div>
  );
}

/** Figma Map, built on MapLibre GL. Parts: `.Marker`, `.MarkerDot`, `.PriceMarker`, `.MarkerPopup`, `.MarkerTooltip`, `.Controls`, and the layers `.Route`, `.Zone`, `.Heatmap`, `.Arc`. */
// `MarkerContent` is the Figma Code name of the price marker; `PriceMarker` reads better in code.
export const Map = Object.assign(MapRoot, {
  Marker,
  MarkerDot,
  PriceMarker,
  MarkerContent: PriceMarker,
  MarkerPopup,
  MarkerTooltip,
  Controls,
  Route,
  Zone,
  Heatmap,
  Arc,
});
