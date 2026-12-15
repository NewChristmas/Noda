---
'noda-ui': minor
---

New media components: `PhotoGrid` (up to five photos with “+N”), `ImageViewer` (full-screen, always dark; swipe, arrows, pinch and double-tap zoom), `AudioPlayer` (only one plays at a time) and `VideoPlayer` (controls hide while playing; Space, ←/→, F, M). `MediaSeekBar`, `ViewerButton` and `formatMediaTime` are exported for custom players.

New mobile pieces: `PullToRefresh` with `PullToRefreshIndicator`, `ResponsiveDialog` (Modal md from 768 px, a Sheet that fits its content below; `useIsDesktop` is exported) and `Passcode` (3 × 4 keypad, 4–6 digits, `error` shakes, `locked` disables the keypad).

New `PhoneField`: country chip with the flag and dial code, a searchable country list (Popover on desktop, Sheet on phones), masks for the main countries, pasting “+44 …” switches the country, `onChange` gives the national digits and E.164. The 271 flags load one by one on demand (`Flag`); `countries`, `countryByIso`, `formatPhone` and `parseInternational` are exported.

The Motion page shows every duration, easing and preset live.

Nothing to change in your projects.
