---
'noda-ui': minor
---

Charts, Map and Rich Text Editor move to their own import paths: `noda-ui/charts`, `noda-ui/map` and `noda-ui/editor`. Their libraries (`recharts`, `maplibre-gl`, Tiptap) are now optional peer dependencies: install them only if you use these parts. The main `noda-ui` entry is about 20 % smaller and no longer pulls in those libraries.

To update, change the import path, for example `import { LineChart } from 'noda-ui/charts'`, and install the library you use.

`styles.css` no longer includes classes used only by the documentation examples.
