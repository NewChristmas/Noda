---
'noda-ui': minor
---

Phone navigation in App Layout, rows that open in Data Grid, and a Payment Card that fills its container.

- App Layout: `bottomNav` takes a Tab Bar for phones. The page, the footer, a Bottom Action Bar at the end of the page and toasts leave room for it.
- Data Grid: `onRowAction` runs when a row is pressed or Enter is pressed on it. Checkboxes, links and buttons in the row, and editable cells, keep their own press.
- Data Grid: a column's `width` now works without `allowsResizing`, and plain text that does not fit ends with an ellipsis.
- Data Grid: F2 and Enter edit the focused cell, as documented (only a double-click worked), and the focus returns to the cell afterwards.
- Payment Card and Payment Card Stack: `width="full"` fills the container up to 400 px. The card reads well from 240 px.

**What to do in your projects**
- Data Grid: if your columns have a `width` but no `allowsResizing`, check how they look. The widths used to be ignored; now they are exact, the row header takes the room that is left, and a grid that does not fit scrolls sideways. Remove `width` from a column to let it stretch.
- Data Grid: in columns with a `width`, long text no longer wraps. To wrap it, return an element from `cell`, such as `<span>{row.note}</span>`.
