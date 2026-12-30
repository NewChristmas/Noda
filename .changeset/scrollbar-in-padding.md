---
'noda-ui': minor
---

The scrollbar of dialogs, sheets, popovers, menus, lists and the Sidebar now runs inside the padding, in its middle. It no longer makes the padding thicker, moves the content or reaches into a rounded corner. Scroll has a new prop `inset` for the same in your own cards: `<Scroll inset={16}>` around content with 16 px of padding.
