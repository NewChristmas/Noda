import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import pkg from './package.json' with { type: 'json' };

const deps = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies), 'react/jsx-runtime'];

// One entry per published import path: `noda-ui`, `noda-ui/charts`, `noda-ui/map`, `noda-ui/editor`.
// The heavy parts get their own entry so an app that never imports them doesn't load their libraries.
const entries = { index: 'src/index.ts', charts: 'src/charts.ts', map: 'src/map.ts', editor: 'src/editor.ts' };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    lib: { entry: entries, formats: ['es'], fileName: (_format, name) => `${name}.js`, cssFileName: 'styles' },
    rollupOptions: { external: (id) => deps.some((d) => id === d || id.startsWith(`${d}/`)) },
  },
});
