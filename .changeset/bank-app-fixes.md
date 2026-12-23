---
'noda-ui': minor
---

Fixes found while building a complete app:

- Modal, Sheet, Drawer, Alert Dialog, Command and Image Viewer cover a sticky Tab Bar, Bottom Action Bar and Payment Card Stack; before, those showed over the open window.
- Toast: toasts sit above a Tab Bar or Bottom Action Bar at the bottom of the screen instead of covering it. New `bottomOffset` on `ToastRegion` for a bar of your own.
- Scroll, App Layout: the focus ring appears only when the scrolling area itself has focus, not when a field inside it does.
- Switch, Cell: the track of a switch that is off is `bg/strong`, so it stays visible on `bg/secondary`.
- Charts: the hidden data table no longer makes the page scroll sideways.
- Currency Exchange: balances show cents (“1,240.80”), and the details row is no longer a heading, so it cannot break the order of headings on your page.
- Payment Card: the expiry label stays on one line, and is shorter in Russian.
- Currency Select: built-in currencies are named in the app's language also when you pass only some of them.
- Alert: a long description in size `sm` wraps instead of being cut off.
