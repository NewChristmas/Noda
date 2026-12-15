---
'noda-ui': patch
---

Chart series colours now come from the palette: series 3 (teal) and 5 (lime) are one step darker in light mode so every series has at least 3:1 contrast with the background, and the other series moved slightly. New radius primitives `--radius-6`, `--radius-10`, `--radius-14`; component radii that used those raw values now point to them (no visual change).
