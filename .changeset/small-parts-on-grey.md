---
'noda-ui': minor
---

Small parts no longer merge with a grey background either.

- Chip, Slider Field, Badge, Avatar, Kbd, Progress, Meter, Skeleton, Number Stepper, Trend Chip, Hold Button, Passcode, Currency Select and other quiet parts take another fill on a grey surface. Selected items (Toggle Button, Tree, Sidebar) stay visible on it in the dark theme.
- Chart Card, Widget, Table, Toolbar, Item Card, Empty State, App Layout, Kanban and Bottom Action Bar tell the parts inside that they are grey.
- A white block with the class `bg-primary` on a grey surface gives the parts inside it their usual fills; `data-surface="primary"` is not needed there any more.
- Emoji Picker trigger, Emoji Reaction Button and Passcode: hover and press are visible in the light theme.
- Tabs: the count is visible on the grey track.
- New utilities `bg-fill-secondary`, `bg-fill-tertiary`, `bg-fill-track` and `bg-fill-selected` for your own components.
