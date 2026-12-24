---
"noda-ui": patch
---

Layers have names: `z-sticky`, `z-floating`, `z-popup`, `z-dialog` and `z-toast`, also as CSS variables `--z-index-*`, so an app can place its own bars and windows between them. Small parts inside components, such as the reactions of a Bubble or the thumb of a Slider, no longer show over a sticky bar when the page scrolls under it. App Layout: the “skip to content” link is above a sticky Navbar.
