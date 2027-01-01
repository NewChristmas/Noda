import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { StyleSpecification } from 'maplibre-gl';
import { useMessages } from '../LocaleProvider/useMessages';
import { Spinner } from '../Spinner/Spinner';
import { LIBERTY_STYLE, DARK_STYLE, MapCtx, useWebgl, useDark } from './mapShared';
import { MarkerDot, Marker, PriceMarker, MarkerPopup, MarkerTooltip } from './MapMarkers';
import { Route, Zone, Heatmap, Arc } from './MapLayers';
import { type MapControlsProps, Controls } from './MapControls';

export { DARK_STYLE, LIBERTY_STYLE, useMap } from './mapShared';
export type {
  MarkerDotProps,
  MapMarkerProps,
  MapPriceMarkerProps,
  MapMarkerPopupProps,
  MapMarkerTooltipProps,
} from './MapMarkers';
export type { MapRouteProps, MapZoneProps, MapHeatmapProps, MapArcProps } from './MapLayers';
export type { MapControlsProps } from './MapControls';

export type MapMarkerType = 'dot' | 'pin' | 'cluster';
export type MapMarkerColor = 'blue' | 'green' | 'orange' | 'red' | 'purple';
export type MapControlsPosition = 'bottom-right' | 'top-right' | 'bottom-left' | 'top-left';
export type MapStyle = string | StyleSpecification;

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

function DefaultAttribution() {
  const t = useMessages();
  return (
    <>
      <a href="https://openfreemap.org" target="_blank" rel="noreferrer" className="underline">
        OpenFreeMap
      </a>{' '}
      <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer" className="underline">
        © OpenMapTiles
      </a>{' '}
      {t('map.dataFrom')}{' '}
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">
        OpenStreetMap
      </a>
    </>
  );
}

function CartoAttribution() {
  const t = useMessages();
  return (
    <>
      <a href="https://carto.com/attributions" target="_blank" rel="noreferrer" className="underline">
        © CARTO
      </a>{' '}
      {t('map.dataFrom')}{' '}
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">
        OpenStreetMap
      </a>
    </>
  );
}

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
  'aria-label': ariaLabelProp,
  isLoading,
  attribution,
  fallback,
  forceFallback,
  onMoveEnd,
  children,
  className = 'h-400',
}: MapProps) {
  const t = useMessages();
  const ariaLabel = ariaLabelProp ?? t('map.label');
  const host = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<maplibregl.Map | null>(null);
  const webgl = useWebgl();
  const supported = webgl && !forceFallback;
  const dark = useDark();
  const style = dark ? darkMapStyle : mapStyle;
  const credit = attribution ?? (style === DARK_STYLE ? <CartoAttribution /> : <DefaultAttribution />);
  const first = useRef({ center, zoom, bearing, pitch, style });
  // The style the map shows now: the theme can change before the map exists, so the style effect compares with it.
  const shown = useRef(style);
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
    // MapLibre names every canvas "Map" and makes it a region: several maps on a page would be landmarks with one name.
    // The region is the box around it, and the canvas is the part that takes the arrow keys.
    m.getCanvas().setAttribute('role', 'application');
    m.on('error', () => {}); // tile or style failures must not crash the page
    m.on('moveend', () => {
      const { lng, lat } = m.getCenter();
      moveEnd.current?.({ center: [lng, lat], zoom: m.getZoom(), bearing: m.getBearing(), pitch: m.getPitch() });
    });
    shown.current = s;
    setMap(m);
    return () => {
      m.remove();
      setMap(null);
    };
  }, [supported]);

  useEffect(() => {
    if (!map || shown.current === style) return;
    shown.current = style;
    map.setStyle(style);
  }, [map, style]);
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
        className={`${shellCls} flex items-center justify-center p-24 text-center [&>*]:min-w-0 [&>*]:break-words`}
      >
        {fallback ?? <p className="max-w-280 text-p2 text-secondary">{t('map.fallback')}</p>}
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
      <p
        className={`absolute bottom-0 ${attrSide} z-3 ${controls && controlsPosition.startsWith('bottom') ? 'max-w-[calc(100%-56px)]' : 'max-w-full'} bg-overlay/80 px-8 py-2 text-c2 text-secondary`}
      >
        {credit}
      </p>
      {isLoading && (
        <div className="absolute inset-0 z-4 flex items-center justify-center bg-primary/60 rounded-(--shape-map-overlay)">
          <Spinner size="lg" aria-label={t('map.loading')} />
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
