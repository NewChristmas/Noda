/** Map controls: zoom, compass, locate and fullscreen buttons. */
import { useEffect, useState } from 'react';
import { Compass, CornersIn, CornersOut, Gps, MagnifyingGlassMinus, MagnifyingGlassPlus } from 'lucevias';
import { useMessages } from '../LocaleProvider/useMessages';
import { IconButton } from '../IconButton/IconButton';
import { Separator } from '../Separator/Separator';
import { useMap } from './mapShared';
import type { MapControlsPosition } from './Map';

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
export function Controls({
  position = 'bottom-right',
  showZoom = true,
  showLocate = true,
  showCompass = false,
  showFullscreen = false,
  onLocate,
  className = '',
}: MapControlsProps) {
  const t = useMessages();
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
    <div className={`absolute z-3 flex flex-col items-center gap-8 [--hit-y:0px] ${positions[position]} ${className}`}>
      {showFullscreen && (
        <div
          className={`${box} rounded-(--shape-map-controls-fullscreen) [--radius-outer:var(--shape-map-controls-fullscreen)]`}
        >
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={t(full ? 'map.exitFullscreen' : 'map.enterFullscreen')}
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
            aria-label={t('map.bearing')}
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
            aria-label={t('map.locate')}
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
            aria-label={t('map.zoomIn')}
            isDisabled={off}
            icon={<MagnifyingGlassPlus aria-hidden />}
            onPress={() => map?.zoomIn()}
          />
          <Separator variant="secondary" isDecorative />
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={t('map.zoomOut')}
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
