---
"noda-ui": patch
---

Tokens: synced with the Figma file.

- Red is calmer in the dark theme: `--noda-red-400` is now `#e3636a` (was `#f64c5e`). It drives the danger text, icons, fills and borders in dark, and the inverse danger colours in light.
- `--shape-drawer-container` is 32 px in the default, rounded and pill shape modes (was 36, 48 and 48), matching the Drawer's 32 px cap.
- New tokens: `--border-color-overlay` (none in light, a hairline in dark, for floating surfaces), `--shape-card-media` (the inset photo inside a Card), `--shape-tab-bar-item` (a Tab Bar tab with labels) and `--radius-28`.
