---
'noda-ui': minor
---

- List View: people can pin rows. `defaultPinnedKeys`, or `pinnedKeys` with `onPinnedChange`, adds a pin button to every row and a “Pinned” section at the top; on a touch screen press and hold does the same. The row flies to its new place.
- New `PullToSearch`: a list with a search hidden above it. Pull down and a drop spreads into a search field; `/` and a button open it from the keyboard.
- New `CollapsingHeader`: a large header, with or without a picture, that turns into a slim bar as the page scrolls. `header` collapses your own header, such as a Home Header.
- Pull to Refresh: the list can be reached and scrolled from the keyboard, and with `aria-label` it is a named region.
