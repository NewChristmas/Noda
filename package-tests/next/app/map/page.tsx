'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import { setWorkerUrl } from 'maplibre-gl';
import { Map } from 'noda-ui/map';

// The setup from the docs of Map: the bundler has to find the worker file of the map engine.
setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).href);

export default function MapPage() {
  return (
    <Map aria-label="Pickup points">
      <Map.Marker lngLat={[-122.68, 45.52]} aria-label="Pearl pickup" />
    </Map>
  );
}
