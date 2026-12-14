---
'noda-ui': minor
---

The primary colour is now black (white in dark mode) instead of the blue “info” status colour. The neutral palette moves from slate to a pure grey scale, and new tokens carry the main colour: `bg-accent`, `bg-accent-subtle`, `bg-accent-muted`, `bg-state-accent-hover`, `bg-state-accent-pressed`, `text-accent`, `text-icon-accent`, `border-accent`. Buttons, checked controls, selection, tabs, progress, the caret and other non-status places now use them; `status-info` is left for real information messages (Alert). The focus ring and `bg-state-selected` are neutral too.

Other fixes: on the inverse Action Bar, Delete is a red ghost button instead of a pale pink one; the Rating heart, PDF attachments and Prompt Input command/file tokens use the decorative accent palette instead of status colours.

What to do in your projects: if you used `bg-status-info`, `text-status-info`, `border-status-info` or `bg-state-info-*` to mean “primary”, switch to the matching `accent` class. Keep `status-info` only for information messages. Expect neutral greys to look slightly warmer (no blue tint).
