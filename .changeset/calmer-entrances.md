---
'noda-ui': minor
---

Surfaces appear more calmly; leaving is as quick as before.

- Modal, Alert Dialog, Sheet and Drawer open in 500 ms (was 200).
- Popover and everything built on it (Menu, Dropdown, Select, Combo Box, pickers) opens in 300 ms (was 100).
- Toast, Alert and Notification appear in 300 ms (was 200).
- Tooltip opens, closes and glides in 200 ms (was 100).
- Tooltip, Tree rows and the theme switch animate in production builds again: a minified duration (`.2s`) was read as 0.2 ms.
- With reduced motion Sheet and Drawer fade in 100 ms (was 200).
- `enter-rise` and `enter-pop` take their duration from `--enter-duration` when it is set.
