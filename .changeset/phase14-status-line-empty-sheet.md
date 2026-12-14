---
'noda-ui': minor
---

New `StatusLine`: a quiet line above content saying the data may be old — `type` `offline`, `updating` or `stale`, text as children, an optional `action` (a `Link`). It is a polite live region.

`EmptyState` gets `variant="success"` (a finished task: payment sent, form submitted) and `size="fullscreen"`, which fills its parent, centres the content and stacks full-width buttons.

`Sheet` gets the `fit` detent: as tall as its content, up to 760 px. Use it for action sheets and short confirmations.

`Switch`: the off track is darker (`bg-control-off`, 4.76:1 in light), so the off state is visible without the knob.

Nothing to change in your projects; all additions are optional. If you built a status line or a success screen by hand, you can replace it.
