import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Map, type MapMarkerColor, type MapMarkerType } from './Map';
import 'maplibre-gl/dist/maplibre-gl.css';
import { setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';

// The app owns MapLibre's worker (its ESM build needs one); here Storybook is the app.
setWorkerUrl(workerUrl);

// Tiles load from the network, so no story has a stable snapshot.
const skip = ['skip-visual'];

const meta = {
  title: 'Data Display/Map',
  component: Map,
  tags: skip,
  args: {
    center: [-122.68, 45.52],
    zoom: 12,
    controls: true,
    controlsPosition: 'bottom-right',
    controlsProps: { showZoom: true, showLocate: true, showCompass: true, showFullscreen: false },
    isLoading: false,
    'aria-label': 'Store map',
  },
  argTypes: {
    controlsPosition: { control: 'inline-radio', options: ['bottom-right', 'top-right', 'bottom-left', 'top-left'] },
    mapStyle: { control: 'text' },
    darkMapStyle: { control: 'text' },
    center: { control: 'object' },
    onMoveEnd: { control: false },
  },
  parameters: { layout: 'padded' },
  decorators: [(Story) => <div className="w-720 max-w-full"><Story /></div>],
} satisfies Meta<typeof Map>;
export default meta;
type Story = StoryObj<typeof meta>;

const places: { name: string; status: string; at: [number, number]; color: MapMarkerColor; dist: string }[] = [
  { name: 'Pearl pickup', status: 'Open · 31 ready', at: [-122.683, 45.5265], color: 'blue', dist: '0.8 mi' },
  { name: 'Downtown desk', status: 'Open · 12 ready', at: [-122.676, 45.5152], color: 'green', dist: '1.6 mi' },
  { name: 'Hawthorne hub', status: 'Closed', at: [-122.653, 45.5122], color: 'orange', dist: '2.4 mi' },
  { name: 'Alberta counter', status: 'Open · 4 ready', at: [-122.64, 45.559], color: 'purple', dist: '3.1 mi' },
];

export const Playground: Story = {
  render: (args) => (
    <Map {...args}>
      {places.map((p) => (
        <Map.Marker key={p.name} lngLat={p.at} color={p.color} aria-label={`${p.name}, ${p.status}`} />
      ))}
    </Map>
  ),
};

/** Dot, pin and cluster, in five colors, normal and selected. */
export const MarkerGallery: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <div className="grid grid-cols-[auto_repeat(5,64px)] items-center gap-x-16 gap-y-24 rounded-(--shape-map-container) border border-secondary bg-secondary p-24">
      {(['dot', 'pin', 'cluster'] as MapMarkerType[]).flatMap((type) =>
        [false, true].flatMap((sel) => [
          <span key={`${type}${sel}`} className="text-c2 text-secondary">{type}{sel ? ' · selected' : ''}</span>,
          ...(['blue', 'green', 'orange', 'red', 'purple'] as MapMarkerColor[]).map((color) => (
            <Map.MarkerDot key={`${type}${sel}${color}`} type={type} color={color} isSelected={sel} count={24} />
          )),
        ]),
      )}
    </div>
  ),
};

/** A marker with a label under it (Figma "Label"). */
export const Labels: Story = {
  render: (args) => (
    <Map {...args}>
      <Map.Marker lngLat={places[3].at} color="purple" label="Alberta counter · 0.8 mi" aria-label="Alberta counter, 0.8 miles" />
      <Map.Marker lngLat={places[1].at} type="pin" color="green" label="Downtown desk" aria-label="Downtown desk" />
    </Map>
  ),
};

export const Listings: Story = {
  render: (args) => {
    const [sel, setSel] = useState('$1,250');
    const prices: [string, [number, number]][] = [['$980', [-122.7, 45.53]], ['$1,250', [-122.67, 45.515]], ['$2,100', [-122.64, 45.54]], ['$870', [-122.63, 45.5]]];
    return (
      <Map {...args}>
        {prices.map(([price, at]) => (
          <Map.PriceMarker key={price} lngLat={at} price={price} isSelected={sel === price} aria-label={`Listing ${price}`} onPress={() => setSel(price)} />
        ))}
      </Map>
    );
  },
};

export const Clusters: Story = {
  args: { zoom: 11 },
  render: (args) => (
    <Map {...args}>
      <Map.Marker lngLat={[-122.7, 45.54]} type="cluster" count={48} color="blue" aria-label="48 places, zoom in to see them" />
      <Map.Marker lngLat={[-122.64, 45.55]} type="cluster" count={12} color="purple" aria-label="12 places" />
      <Map.Marker lngLat={[-122.66, 45.49]} type="cluster" count={31} color="green" aria-label="31 places" />
      <Map.Marker lngLat={[-122.58, 45.52]} type="dot" color="orange" aria-label="Single place" />
    </Map>
  ),
};

/** Select a marker to open its popup; Esc or the close button closes it and focus stays on the marker. */
export const WithPopup: Story = {
  render: (args) => {
    const [open, setOpen] = useState<string | null>('Pearl pickup');
    return (
      <Map {...args}>
        {places.map((p) => (
          <Map.Marker key={p.name} lngLat={p.at} color={p.color} isSelected={open === p.name} aria-label={`${p.name}, ${p.status}`} onPress={() => setOpen(p.name)}>
            {open === p.name && <Map.MarkerPopup title={p.name} subtitle="NW 13th Ave" meta={p.status} onClose={() => setOpen(null)} />}
          </Map.Marker>
        ))}
      </Map>
    );
  },
};

export const WithTooltip: Story = {
  render: (args) => (
    <Map {...args}>
      <Map.Marker lngLat={places[0].at} aria-label="Courier, 6 min away">
        <Map.MarkerTooltip isOpen>Courier · 6 min away</Map.MarkerTooltip>
      </Map.Marker>
      <Map.Marker lngLat={places[2].at} color="red" aria-label="Hawthorne hub">
        <Map.MarkerTooltip>Hawthorne hub</Map.MarkerTooltip>
      </Map.Marker>
    </Map>
  ),
};

/** Popup, tooltip and price marker on their own, without a map. */
export const Parts: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <div className="flex items-end gap-48 rounded-(--shape-map-container) border border-secondary bg-secondary p-24 pt-120">
      <div className="relative"><Map.MarkerPopup title="Pearl pickup" subtitle="NW 13th Ave" meta="Open · 31 ready" onClose={() => {}} className="static! translate-x-0! mb-0" /></div>
      <div className="relative"><Map.MarkerTooltip isOpen className="static! translate-x-0! mb-0">Courier · 6 min away</Map.MarkerTooltip></div>
    </div>
  ),
};

const route: [number, number][] = [[-122.7, 45.53], [-122.683, 45.5265], [-122.676, 45.5152], [-122.653, 45.5122], [-122.62, 45.52]];

/** Figma "Example: route". A solid line, and a dashed one for a planned leg. */
export const Routes: Story = {
  render: (args) => (
    <Map {...args}>
      <Map.Route coordinates={route.slice(0, 4)} color="blue" />
      <Map.Route coordinates={route.slice(3)} color="blue" isDashed />
      <Map.Marker lngLat={route[0]} color="green" aria-label="Start" />
      <Map.Marker lngLat={route[4]} type="pin" color="red" aria-label="Destination" />
    </Map>
  ),
};

/** Figma "Example: zones". A polygon with an outline and an optional label. */
export const Zones: Story = {
  render: (args) => (
    <Map {...args}>
      <Map.Zone color="blue" label="Delivery zone" coordinates={[[-122.71, 45.54], [-122.66, 45.545], [-122.65, 45.5], [-122.7, 45.495]]} />
      <Map.Zone color="orange" label="Closed" fillOpacity={0.3} coordinates={[[-122.64, 45.56], [-122.6, 45.55], [-122.61, 45.52], [-122.65, 45.53]]} />
    </Map>
  ),
};

/** Figma "Example: heatmap". Weighted points. */
export const Heatmap: Story = {
  render: (args) => (
    <Map {...args}>
      <Map.Heatmap
        points={[
          ...[0, 1, 2, 3, 4, 5].map((i) => ({ lngLat: [-122.68 + i * 0.004, 45.52 + (i % 3) * 0.004] as [number, number], weight: 1 + (i % 3) })),
          ...[0, 1, 2, 3].map((i) => ({ lngLat: [-122.63 + i * 0.006, 45.55 - i * 0.005] as [number, number], weight: 2 })),
          { lngLat: [-122.7, 45.5], weight: 1 },
        ]}
      />
    </Map>
  ),
};

/** Figma "Example: arcs". Quadratic curves at city scale, a great circle across distance. */
export const Arcs: Story = {
  args: { zoom: 3, center: [-100, 40] },
  render: (args) => (
    <Map {...args}>
      <Map.Arc from={[-122.68, 45.52]} to={[-74, 40.7]} curve="great-circle" color="purple" />
      <Map.Arc from={[-122.68, 45.52]} to={[-118.24, 34.05]} color="blue" bend={0.3} />
      <Map.Arc from={[-122.68, 45.52]} to={[-104.99, 39.74]} color="green" isDashed bend={-0.2} />
    </Map>
  ),
};

export const ControlsTopLeft: Story = { args: { controlsPosition: 'top-left', controlsProps: { showZoom: true, showLocate: true, showCompass: true, showFullscreen: true } } };
export const Loading: Story = { args: { isLoading: true } };

/** A custom style object or URL replaces the default OpenFreeMap styles. */
export const CustomStyle: Story = {
  args: {
    mapStyle: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#e9eef5' } }] },
    darkMapStyle: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#1b2330' } }] },
    attribution: 'Placeholder basemap',
  },
};

/** Shown when WebGL is unavailable. Pair the map with a list of the same places. */
export const WebGLFallback: Story = { args: { forceFallback: true } };
