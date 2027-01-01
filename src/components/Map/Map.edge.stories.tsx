import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import type { StyleSpecification } from 'maplibre-gl';
import { setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Map } from './Map';

const meta = { title: 'Data Display/Map', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

setWorkerUrl(workerUrl);

// A plain color in place of tiles: nothing is loaded from the network.
const plain: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#cbd5e1' } }],
};

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Map aria-label="Long credit" mapStyle={plain} darkMapStyle={plain} attribution={long.text} className="h-240">
        <Map.Marker
          lngLat={[-122.68, 45.57]}
          aria-label={long.label}
          label={long.label}
          type="cluster"
          count={12_500}
        />
        <Map.PriceMarker lngLat={[-122.68, 45.5]} price="$1,250,000,000" aria-label="House, $1,250,000,000" />
      </Map>
      <Map aria-label="Open popup" mapStyle={plain} darkMapStyle={plain} controls={false} className="h-400">
        <Map.Marker lngLat={[-122.68, 45.49]} aria-label={long.label} isSelected>
          <Map.MarkerPopup
            title={long.word + long.word}
            subtitle={long.text}
            meta={long.word + long.word}
            onClose={() => {}}
          />
        </Map.Marker>
      </Map>
      <Map aria-label="Low map" mapStyle={plain} darkMapStyle={plain} className="h-160" isLoading />
      <Map aria-label="No WebGL" forceFallback className="h-120" />
      <Map
        aria-label="Long message"
        forceFallback
        className="h-160"
        fallback={<p className="text-p2">{long.word + long.word}</p>}
      />
    </Edge>
  ),
};
