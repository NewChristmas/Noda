---
'noda-ui': minor
---

Navbar is larger and keeps the context of the page: a summary on scroll, a menu in the title, steps of a flow, and buttons with or without a surface.

- The bar is translucent, and its border shows only while the page is scrolled under it.
- `summary` and `summaryOf`: the short version of the main thing on the page, such as the balance, takes the place of the title once the full one has left the screen.
- `NavbarMenu`: the title of a mobile bar, or a link of a desktop one, opens a panel with quick actions and links.
- `NavbarProgress` and `NavbarBackButton`: the steps of a flow, and a cross that turns into an arrow after the first one.
- `NavbarButton`, `buttons` and `surface`: icon buttons with a surface that fits the page, or without one.
- `align="center"` keeps the links in the middle of the desktop bar.
- The mobile bar leaves room for the safe area at the top of the screen.

**What to do in your projects**
- The desktop bar is now 72 px high (was 64), the mobile one 64 (was 56). If something is placed under the bar by a number, change the number.
- Links are 16 px (were 14), the title of the mobile bar 18 (was 16), and the mark of `NavbarBrand` 40 (was 32).
- Replace `IconButton variant="ghost"` in the bar with `NavbarButton` or `NavbarBackButton`. The old buttons still work, but are smaller.
- On a page with `bg-secondary`, pass `surface="secondary"`.
