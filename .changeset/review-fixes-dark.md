---
"noda-ui": minor
---

Review round: dark theme, live feedback and interaction fixes.

- Floating surfaces (Modal, Sheet, Drawer, Popover, Menu, Toast, Fab, ActionBar) use `bg-overlay`, so they stand off the page in dark theme; popovers get a hairline in dark.
- Table and DataGrid: header corners follow the card's curve, selected rows stay visible in dark theme and fade in.
- Select: the list follows the field's radius with concentric options; the bright border shows only for keyboard focus (also in Cascader). Chart card period select no longer truncates.
- Tree: rows expand and collapse with a height and opacity animation.
- Resizable: `Panel` render children receive the live `size`.
- HoloCard: new `HoloCard.Shader`, a live WebGL gradient of three `colors` with `stir`, `saturation`, `grain` and `speed`, bending toward the pointer.
- Popover, Menu, Select lists and Modal now animate `scale` on enter and exit instead of snapping to 95 %.
- Carousel: Previous works again after reaching the end when several slides fit in view.
- PullToRefresh: also pulls with a mouse drag and a trackpad swipe (`desktop`), with a rubber-band curve and a pop when armed.
