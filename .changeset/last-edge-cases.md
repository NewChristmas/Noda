---
"noda-ui": patch
---

Long texts, small sizes and narrow screens in backgrounds, animation, scrolling and layout components.

- `Scroll`: a `max-h-…` in `className` limits the height; before, the content ran over what was below. A horizontal one has no bar on a phone or a touch screen, its edges fade instead.
- `FloatingToc`: with many sections the bars move closer and the list scrolls inside the screen (or inside its box with `strategy="absolute"`), opening at the active section. Without sections nothing is shown. The list has no card and no shadow any more.
- `Skeleton`: never wider than its container, and `shrink` in `className` works.
- `VideoPlayer`: in a player up to 240 px wide the play button is smaller and no longer covers the timeline; below 136 px only the play button is left.
- `GlowFrame`: in a low box the light reaches at most a quarter of its shorter side. The light inside is much weaker and never fades the text: its contrast stays above 4.5. The bright edge fades inwards, its width is the same.
- `PressableFeedback` and `TextLoop` wrap long texts, `HoldButton` shortens a long label.
- `AppLayout`: the toolbar wraps on a phone, a long panel title no longer pushes the close button out.
- `ChartTooltip`: long texts wrap, a value that does not fit next to its name goes under it, the tooltip fits a 320 px screen, and a missing value is a dash.
- `Resizable`: a panel with text that scrolls can be reached from the keyboard in Safari too.
- `TextShimmer`, `Surface`, `ScrollShadow`, `PullToRefresh`, `CursorFollow`: long words wrap.
- Backgrounds read `#rgba` colours; the alpha channel is dropped.
