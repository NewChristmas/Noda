---
'noda-ui': patch
---

Data components and buttons hold up with long texts, large numbers and a 320 px screen.

- **Holo Card:** a landscape card shrinks to the screen and keeps its shape.
- **Toolbar:** controls that don't fit go to the next row instead of off the screen.
- **Tree:** a long note at the end of a row no longer pushes the name out, and the names of very deep levels stay in view.
- **Table:** the pages in the footer turn into "2 of 50" on a narrow screen, and long texts in the footer and in group rows wrap.
- **Carousel:** the dots of a hero with many slides stay inside the picture, a long title wraps, and the arrows are off when there are no slides.
- **Photo Grid:** "+12,340" fits a small tile.
- **Map:** the credit line no longer covers the buttons on a phone. Several maps on a page are told apart by a screen reader.
- **Link:** a long word wraps, and a long link with `hoverEffect="roll"` takes several lines.
- **Emoji Reaction Button:** a large count is written with separators.
- **Disclosure, Image, Kbd:** a long word wraps, and the name of a key stays on one line.
