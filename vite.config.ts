import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { ownIcons } from './scripts/own-icons.mjs';
import pkg from './package.json' with { type: 'json' };

// Not `lucevias`: the icons of the components come with the package, see scripts/own-icons.mjs.
const deps = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies), 'react/jsx-runtime'].filter(
  (name) => name !== 'lucevias',
);

// One entry per published import path: `noda-ui`, `noda-ui/charts`, `noda-ui/map`, `noda-ui/editor`.
// The heavy parts get their own entry so an app that never imports them doesn't load their libraries.
const entries = {
  index: 'src/index.ts',
  charts: 'src/charts.ts',
  map: 'src/map.ts',
  editor: 'src/editor.ts',
  // One path per language, so an app ships only the ones it uses.
  'locales/en': 'src/locales/en.ts',
  'locales/ru': 'src/locales/ru.ts',
};

// Next.js and other React Server Components apps need `'use client'` on every module that uses React in the browser.
// Added to the built files, not the source: everything that imports React is marked, and the entries and plain helpers
// (`formatPhone`, `toCsv`…) are not, so a Server Component can still call them.
const clientDirective = (): Plugin => ({
  name: 'noda-use-client',
  apply: 'build',
  renderChunk: (code, chunk) =>
    chunk.imports.some((id) => /^react([/-]|$)/.test(id)) ? { code: `'use client';\n${code}`, map: null } : null,
});

export default defineConfig({
  plugins: [react(), tailwindcss(), ownIcons()],
  build: {
    lib: { entry: entries, formats: ['es'], fileName: (_format, name) => `${name}.js`, cssFileName: 'styles' },
    rollupOptions: {
      external: (id) => deps.some((d) => id === d || id.startsWith(`${d}/`)),
      // One file per component, so an app ships only the components it renders.
      output: { preserveModules: true, preserveModulesRoot: 'src' },
      plugins: [clientDirective()],
    },
  },
});
