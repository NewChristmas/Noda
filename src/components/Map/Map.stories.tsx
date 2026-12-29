import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DARK_STYLE, Map, type MapMarkerColor, type MapMarkerType } from './Map';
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
  // The map is the whole example: it fills the preview edge to edge, without its own frame.
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="[&_[role=region]]:h-504 [&_[role=region]]:rounded-none [&_[role=region]]:border-0">
        <Story />
      </div>
    ),
  ],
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
          <span key={`${type}${sel}`} className="text-c2 text-secondary">
            {type}
            {sel ? ' · selected' : ''}
          </span>,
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
      <Map.Marker
        lngLat={places[3].at}
        color="purple"
        label="Alberta counter · 0.8 mi"
        aria-label="Alberta counter, 0.8 miles"
      />
      <Map.Marker lngLat={places[1].at} type="pin" color="green" label="Downtown desk" aria-label="Downtown desk" />
    </Map>
  ),
};

export const Listings: Story = {
  render: (args) => {
    const [sel, setSel] = useState('$1,250');
    const prices: [string, [number, number]][] = [
      ['$980', [-122.7, 45.53]],
      ['$1,250', [-122.67, 45.515]],
      ['$2,100', [-122.64, 45.54]],
      ['$870', [-122.63, 45.5]],
    ];
    return (
      <Map {...args}>
        {prices.map(([price, at]) => (
          <Map.PriceMarker
            key={price}
            lngLat={at}
            price={price}
            isSelected={sel === price}
            aria-label={`Listing ${price}`}
            onPress={() => setSel(price)}
          />
        ))}
      </Map>
    );
  },
};

export const Clusters: Story = {
  args: { zoom: 11 },
  render: (args) => (
    <Map {...args}>
      <Map.Marker
        lngLat={[-122.7, 45.54]}
        type="cluster"
        count={48}
        color="blue"
        aria-label="48 places, zoom in to see them"
      />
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
          <Map.Marker
            key={p.name}
            lngLat={p.at}
            color={p.color}
            isSelected={open === p.name}
            aria-label={`${p.name}, ${p.status}`}
            onPress={() => setOpen(p.name)}
          >
            {open === p.name && (
              <Map.MarkerPopup title={p.name} subtitle="NW 13th Ave" meta={p.status} onClose={() => setOpen(null)} />
            )}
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
      <div className="relative">
        <Map.MarkerPopup
          title="Pearl pickup"
          subtitle="NW 13th Ave"
          meta="Open · 31 ready"
          onClose={() => {}}
          className="static! translate-x-0! mb-0"
        />
      </div>
      <div className="relative">
        <Map.MarkerTooltip isOpen className="static! translate-x-0! mb-0">
          Courier · 6 min away
        </Map.MarkerTooltip>
      </div>
    </div>
  ),
};

const route: [number, number][] = [
  [-122.7, 45.53],
  [-122.683, 45.5265],
  [-122.676, 45.5152],
  [-122.653, 45.5122],
  [-122.62, 45.52],
];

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

// A delivery run along real streets (geometry from OSRM, stored so the story needs no routing service).
const run: [number, number][] = [
  [-122.683, 45.52651],
  [-122.68319, 45.52651],
  [-122.68327, 45.52651],
  [-122.68327, 45.52644],
  [-122.68326, 45.52621],
  [-122.68325, 45.52587],
  [-122.68325, 45.5258],
  [-122.68315, 45.5258],
  [-122.68236, 45.52581],
  [-122.68233, 45.52581],
  [-122.68225, 45.52581],
  [-122.68223, 45.52581],
  [-122.68223, 45.52576],
  [-122.6822, 45.52517],
  [-122.6822, 45.5251],
  [-122.6822, 45.52504],
  [-122.68219, 45.52487],
  [-122.68218, 45.52439],
  [-122.68217, 45.52432],
  [-122.68215, 45.52374],
  [-122.68215, 45.52368],
  [-122.68215, 45.52361],
  [-122.68212, 45.52304],
  [-122.68212, 45.52296],
  [-122.68212, 45.52289],
  [-122.6821, 45.52237],
  [-122.6821, 45.52229],
  [-122.6821, 45.52226],
  [-122.6821, 45.52223],
  [-122.6821, 45.5222],
  [-122.68211, 45.52218],
  [-122.68227, 45.52188],
  [-122.68238, 45.52168],
  [-122.68241, 45.52162],
  [-122.68245, 45.52155],
  [-122.68271, 45.52107],
  [-122.68274, 45.52101],
  [-122.68277, 45.52095],
  [-122.68266, 45.52092],
  [-122.68249, 45.52087],
  [-122.68188, 45.52071],
  [-122.68175, 45.52068],
  [-122.6817, 45.52067],
  [-122.68164, 45.52065],
  [-122.68142, 45.52059],
  [-122.68085, 45.52044],
  [-122.68078, 45.52042],
  [-122.68071, 45.5204],
  [-122.68031, 45.52029],
  [-122.68025, 45.52028],
  [-122.68016, 45.52025],
  [-122.67967, 45.52012],
  [-122.67941, 45.52005],
  [-122.67927, 45.52001],
  [-122.67916, 45.51998],
  [-122.67839, 45.51978],
  [-122.67828, 45.51975],
  [-122.67827, 45.51974],
  [-122.67814, 45.51971],
  [-122.67734, 45.5195],
  [-122.67722, 45.51946],
  [-122.67721, 45.51946],
  [-122.67712, 45.51944],
  [-122.67635, 45.51923],
  [-122.67633, 45.51923],
  [-122.67628, 45.51921],
  [-122.67621, 45.5192],
  [-122.67609, 45.51917],
  [-122.67603, 45.51916],
  [-122.6756, 45.51904],
  [-122.67543, 45.51899],
  [-122.67531, 45.51896],
  [-122.67518, 45.51892],
  [-122.67508, 45.5189],
  [-122.67477, 45.51881],
  [-122.67437, 45.51871],
  [-122.67431, 45.51869],
  [-122.6742, 45.51866],
  [-122.67407, 45.51867],
  [-122.67389, 45.51865],
  [-122.67342, 45.5186],
  [-122.67277, 45.51852],
  [-122.67245, 45.51848],
  [-122.67223, 45.51845],
  [-122.67208, 45.51842],
  [-122.67183, 45.51837],
  [-122.6715, 45.51833],
  [-122.67106, 45.51821],
  [-122.67049, 45.51806],
  [-122.67031, 45.51801],
  [-122.66968, 45.51784],
  [-122.66904, 45.51767],
  [-122.66886, 45.51763],
  [-122.66829, 45.51747],
  [-122.66779, 45.51722],
  [-122.6674, 45.51705],
  [-122.66701, 45.51687],
  [-122.66681, 45.51679],
  [-122.6666, 45.51672],
  [-122.66646, 45.51667],
  [-122.66628, 45.51663],
  [-122.66609, 45.5166],
  [-122.66596, 45.51657],
  [-122.66583, 45.51656],
  [-122.66567, 45.51655],
  [-122.66548, 45.51654],
  [-122.66522, 45.51653],
  [-122.66372, 45.51653],
  [-122.66259, 45.51653],
  [-122.66196, 45.51652],
  [-122.66149, 45.51653],
  [-122.66109, 45.51654],
  [-122.66089, 45.51654],
  [-122.66074, 45.51653],
  [-122.66067, 45.51653],
  [-122.66063, 45.51653],
  [-122.65984, 45.51653],
  [-122.65974, 45.51653],
  [-122.65965, 45.51652],
  [-122.65941, 45.51652],
  [-122.65883, 45.51652],
  [-122.6587, 45.51652],
  [-122.65856, 45.51652],
  [-122.6581, 45.51652],
  [-122.65793, 45.51652],
  [-122.65783, 45.51652],
  [-122.65772, 45.51652],
  [-122.65764, 45.51652],
  [-122.65731, 45.51652],
  [-122.65693, 45.51651],
  [-122.6568, 45.51651],
  [-122.65671, 45.51651],
  [-122.65659, 45.51651],
  [-122.6558, 45.51651],
  [-122.65569, 45.51651],
  [-122.65561, 45.51651],
  [-122.65518, 45.51651],
  [-122.65477, 45.51651],
  [-122.65468, 45.51651],
  [-122.65468, 45.51642],
  [-122.65469, 45.5158],
  [-122.65469, 45.51562],
  [-122.65469, 45.51515],
  [-122.65469, 45.51507],
  [-122.65469, 45.51499],
  [-122.6547, 45.51436],
  [-122.6547, 45.51364],
  [-122.65471, 45.51321],
  [-122.65471, 45.51308],
  [-122.65471, 45.51299],
  [-122.65471, 45.51293],
  [-122.65471, 45.51287],
  [-122.65471, 45.51231],
  [-122.65471, 45.51224],
  [-122.6546, 45.51224],
  [-122.65453, 45.51224],
  [-122.6544, 45.51225],
  [-122.65408, 45.51225],
  [-122.65389, 45.51221],
  [-122.65381, 45.51219],
  [-122.65378, 45.51219],
  [-122.65371, 45.51219],
  [-122.65364, 45.51219],
  [-122.65344, 45.51219],
  [-122.65321, 45.51221],
  [-122.653, 45.51221],
];
const stop = 72;
const stats = [
  ['8 min', 'ETA'],
  ['2', 'Stops'],
  ['3.6 km', 'Distance'],
];

/** The page header: the dark style in both themes, a route with labelled stops and a summary card. */
export const NightRoute: Story = {
  args: {
    mapStyle: DARK_STYLE,
    darkMapStyle: DARK_STYLE,
    zoom: 12.9,
    center: [-122.672, 45.5195],
    'aria-label': 'Delivery route',
  },
  render: (args) => (
    // data-theme="dark" so the card, labels and controls match the dark map in both themes.
    <div data-theme="dark" className="relative">
      <Map {...args}>
        <Map.Route coordinates={run.slice(0, stop + 1)} color="blue" />
        <Map.Route coordinates={run.slice(stop)} color="blue" isDashed />
        <Map.Marker lngLat={run[0]} color="green" label="Start" aria-label="Start, Pearl pickup" />
        <Map.Marker lngLat={run[stop]} color="blue" label="Downtown desk" aria-label="Stop, Downtown desk" />
        <Map.Marker
          lngLat={run[run.length - 1]}
          type="pin"
          color="blue"
          label="Hawthorne hub"
          aria-label="Destination, Hawthorne hub"
        />
      </Map>
      <div className="pointer-events-none absolute top-16 right-16 z-10 flex w-240 flex-col gap-16 rounded-20 border border-secondary bg-overlay p-20 shadow-3">
        <div className="flex flex-col gap-2">
          <span className="text-p1 font-medium text-primary">Delivery route</span>
          <span className="text-p2 text-secondary">Pearl pickup to Hawthorne</span>
        </div>
        <dl className="m-0 grid grid-cols-3 gap-12">
          {stats.map(([value, label]) => (
            <div key={label} className="flex flex-col">
              <dt className="order-2 text-c2 text-secondary">{label}</dt>
              <dd className="m-0 text-p1 font-medium text-primary tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  ),
};

// Outlines along real streets, corner by corner, so a zone never cuts through a block.
// Burnside Street and Bridge, 12th Avenue, Hawthorne Boulevard and Bridge, Main Street, 14th Avenue.
const delivery: [number, number][] = [
  [-122.68525, 45.5229],
  [-122.67915, 45.52298],
  [-122.67164, 45.52309],
  [-122.67148, 45.52313],
  [-122.66226, 45.52292],
  [-122.65361, 45.52291],
  [-122.65364, 45.51863],
  [-122.65371, 45.51219],
  [-122.65408, 45.51225],
  [-122.66724, 45.5123],
  [-122.66811, 45.5125],
  [-122.67368, 45.51394],
  [-122.67425, 45.51422],
  [-122.67467, 45.51465],
  [-122.67509, 45.51503],
  [-122.67771, 45.51579],
  [-122.68659, 45.51815],
  [-122.68767, 45.51843],
  [-122.68729, 45.51911],
  [-122.68593, 45.52164],
];
// Broadway, 33rd and 32nd Avenue, Burnside Street, 20th Avenue, Everett Street, 21st Avenue.
const closed: [number, number][] = [
  [-122.64485, 45.53501],
  [-122.64232, 45.53501],
  [-122.64111, 45.53513],
  [-122.63447, 45.53513],
  [-122.6343, 45.53516],
  [-122.63068, 45.53516],
  [-122.63067, 45.53169],
  [-122.63068, 45.52862],
  [-122.63092, 45.528],
  [-122.63141, 45.5274],
  [-122.63167, 45.52672],
  [-122.6317, 45.52286],
  [-122.6455, 45.52288],
  [-122.6455, 45.52502],
  [-122.64456, 45.52502],
  [-122.64458, 45.52625],
  [-122.64446, 45.52641],
  [-122.64444, 45.52927],
  [-122.64489, 45.52982],
];

/** Figma "Example: zones". Outlines that follow the streets, each with a label. */
export const Zones: Story = {
  args: { zoom: 13, center: [-122.659, 45.5235] },
  render: (args) => (
    <Map {...args}>
      <Map.Zone color="blue" label="Delivery zone" coordinates={delivery} />
      <Map.Zone color="orange" label="Closed" fillOpacity={0.3} coordinates={closed} />
    </Map>
  ),
};

/** Figma "Example: heatmap". Weighted points. */
export const Heatmap: Story = {
  render: (args) => (
    <Map {...args}>
      <Map.Heatmap
        points={[
          ...[0, 1, 2, 3, 4, 5].map((i) => ({
            lngLat: [-122.68 + i * 0.004, 45.52 + (i % 3) * 0.004] as [number, number],
            weight: 1 + (i % 3),
          })),
          ...[0, 1, 2, 3].map((i) => ({
            lngLat: [-122.63 + i * 0.006, 45.55 - i * 0.005] as [number, number],
            weight: 2,
          })),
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

export const ControlsTopLeft: Story = {
  args: {
    controlsPosition: 'top-left',
    controlsProps: { showZoom: true, showLocate: true, showCompass: true, showFullscreen: true },
  },
};
export const Loading: Story = { args: { isLoading: true } };

/** A custom style object or URL replaces the default OpenFreeMap styles. */
export const CustomStyle: Story = {
  args: {
    mapStyle: {
      version: 8,
      sources: {},
      layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#e9eef5' } }],
    },
    darkMapStyle: {
      version: 8,
      sources: {},
      layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#1b2330' } }],
    },
    attribution: 'Placeholder basemap',
  },
};

/** Shown when WebGL is unavailable. Pair the map with a list of the same places. */
export const WebGLFallback: Story = { args: { forceFallback: true } };
