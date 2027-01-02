---
"noda-ui": patch
---

Long texts, small sizes and narrow screens in backgrounds, animation, scrolling and layout components.

- `Scroll`: a `max-h-…` in `className` limits the height; before, the content ran over what was below.
- `FloatingToc`: with many sections the bars move closer and the list scrolls inside the screen (or inside its box with `strategy="absolute"`), opening at the active section. Without sections nothing is shown.
- `Skeleton`: never wider than its container, and `shrink` in `className` works.
- `VideoPlayer`: in a player up to 240 px wide the play button is smaller and no longer covers the timeline; below 136 px only the play button is left.
- `GlowFrame`: in a low box the light reaches at most a quarter of its shorter side, so the content stays readable.
- `PressableFeedback` and `TextLoop` wrap long texts, `HoldButton` shortens a long label.
- `AppLayout`: the toolbar wraps on a phone, a long panel title no longer pushes the close button out.
- `ChartTooltip`: long names and values wrap, it fits a 320 px screen, and a missing value is a dash.
- `Resizable`: a panel with text that scrolls can be reached from the keyboard in Safari too.
- `TextShimmer`, `Surface`, `ScrollShadow`, `PullToRefresh`, `CursorFollow`: long words wrap.
- Backgrounds read `#rgba` colours; the alpha channel is dropped.
