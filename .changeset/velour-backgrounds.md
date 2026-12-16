---
"noda-ui": minor
---

Backgrounds: shader backgrounds and the first one, Velour.

- New `ShaderBackground`, the base of every Noda background: a WebGL canvas behind the content that renders at a capped pixel ratio, pauses off screen and in hidden tabs, holds a still frame under reduced motion and falls back to a CSS gradient. `SHADER_HEADER` and `SHADER_NOISE` give new backgrounds a common start.
- New `Velour`: a soft, slowly folding gradient with satin streaks and optional film grain. 2–8 colours or a palette (`ember`, `dusk`, `lagoon`, `moss`, `graphite`), linear or radial, bands, softness, flow, scale, silk, contrast, saturation, grain; the pointer stirs the colours, a click twists them, and the colours bloom in on mount.
- `HoloCard.Shader` now paints Velour (default `ember`, stir 0.55, saturation 0.8, no grain). It accepts 2–8 colours or a palette name and an `angle`.
- `HoloCard.Shine` is now a soft white glare that only lightens: the card keeps its colours on hover (the rainbow tint is gone).
- `HoloCard` layers follow its rounded corners while tilted, and `HoloCard.Inset` uses the card radius minus 8 px, so the hairline is concentric with the edge.
- `HoloCard` tilt follows the pointer smoothly from the first move: it eases toward the pointer every frame instead of restarting a CSS transition, and measures from the card centre so the tilt no longer feeds back into itself.
