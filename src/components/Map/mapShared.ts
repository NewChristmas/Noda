/** Shared pieces of the Map: public types, base styles, the map context, WebGL detection and the dark-theme hook. */
import { createContext, useContext, useSyncExternalStore } from 'react';
import type * as maplibregl from 'maplibre-gl';

export const LIBERTY_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
// CARTO Dark Matter: the OpenMapTiles dark-matter design, served without an API key (needs the CARTO credit below).
export const DARK_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

// Bundlers (and Vite's dev pre-bundling) cannot find the worker next to the pre-bundled library, so point to it explicitly.

export const MapCtx = createContext<maplibregl.Map | null>(null);
/** The MapLibre instance behind the nearest `Map`, for custom layers and sources. `null` until the map has loaded. */
export const useMap = () => useContext(MapCtx);

// Checked once: every probe holds a WebGL context, and past ~16 the browser drops the oldest (a live map on busy pages).
let webgl: boolean | undefined;
export const webglAvailable = () => {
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

const isDark = () => document.documentElement.dataset.theme === 'dark';
const watchTheme = (onChange: () => void) => {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => o.disconnect();
};
/** The server knows neither the theme nor WebGL, so it renders the light map frame; the browser corrects both on load. */
export const useDark = () => useSyncExternalStore(watchTheme, isDark, () => false);

const never = () => () => {};
export const useWebgl = () => useSyncExternalStore(never, webglAvailable, () => true);

// ---------------------------------------------------------------- Markers

// Static class names so Tailwind sees them. Dot and pin use accent/<hue>/500, halo (selected, cluster) accent/<hue>/200.
