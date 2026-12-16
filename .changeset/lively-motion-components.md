---
"noda-ui": minor
---

Motion: new components and livelier interactions.

- New: `AmountInput` (auto-fitting amount field with rolling digits), `Timer` (countdown), `ScrollProgress` (tick ruler), `SectionNav` (in-page contents with a sliding marker), `CursorFollow`, `TextLoop` with the `useLoop` hook, `GlowFrame` (spinning AI glow), `ThemeToggle` (sun to moon) and the `useThemeTransition` hook (circular theme reveal through View Transitions).
- `Link`: `underline="animated"` draws the hover underline from left to right.
- `Tabs`: in the underline variant the hover highlight slides from tab to tab.
- `NumberValue`: `animated` rolls the digits to a new value.
- `TextShimmer`: the highlight is narrower and brighter and stays on the label for the whole loop, so the animation is visible.
- Everything respects `prefers-reduced-motion`.
