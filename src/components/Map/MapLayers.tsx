/** Map layers drawn from GeoJSON: route, zone, heatmap and arc. */
import { useEffect, useId, useRef, type ReactNode } from 'react';
import type { GeoJSONSourceSpecification, LayerSpecification } from 'maplibre-gl';
import { useMap, useDark } from './mapShared';
import type { MapMarkerColor } from './Map';
import { MarkerHost } from './MapMarkers';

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
export function Route({ coordinates, color = 'blue', width = 4, isDashed }: MapRouteProps) {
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

/** The center of the area, so a side with many points, such as a riverside, does not pull the label to itself. */
const centerOf = (ring: LngLat[]): LngLat => {
  const [x0, y0] = ring[0];
  let area = 0;
  let x = 0;
  let y = 0;
  ring.forEach(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length];
    const cross = (ax - x0) * (by - y0) - (bx - x0) * (ay - y0);
    area += cross;
    x += (ax + bx - 2 * x0) * cross;
    y += (ay + by - 2 * y0) * cross;
  });
  return area ? [x0 + x / (3 * area), y0 + y / (3 * area)] : ring[0];
};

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
export function Zone({ coordinates, color = 'blue', fillOpacity = 0.2, label }: MapZoneProps) {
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
  const at = centerOf(coordinates);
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
export function Heatmap({ points, color = 'orange', radius = 28, intensity = 1 }: MapHeatmapProps) {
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
export function Arc({ from, to, curve = 'quadratic', bend = 0.25, ...line }: MapArcProps) {
  return (
    <Route {...line} coordinates={curve === 'quadratic' ? quadratic(from, to, bend, 48) : greatCircle(from, to, 64)} />
  );
}

// ---------------------------------------------------------------- Controls
