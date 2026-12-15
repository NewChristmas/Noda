---
'noda-ui': patch
---

Tooltip now moves on the motion tokens instead of a spring: it opens, closes and glides between triggers in `--duration-fast` with `--ease-enter`, the Tooltip preset (Figma `Motion/Tooltip`). With reduced motion it only fades, on `--ease-linear`. You can still pass your own `transition` to `TooltipProvider`.

`AvatarGroup` now has an accessible name by default: screen readers hear “6 people”, counting the avatars behind the “+N” counter. Pass `aria-label` to say more, for example “Shared with 6 people”.
