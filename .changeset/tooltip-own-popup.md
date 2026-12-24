---
"noda-ui": minor
---

Tooltip is placed the same way as Popover and the other overlays, and the package has two dependencies fewer. The look, the props and the glide between triggers stay the same.

- The pointer can move onto the tooltip without closing it.
- Tapping a button on a touch screen no longer opens its tooltip.
- Clicking a button before its tooltip appears cancels the tooltip.
- `TooltipProvider` takes `openDelay` and `closeDelay`; the undocumented `id` and `transition` props are gone.
