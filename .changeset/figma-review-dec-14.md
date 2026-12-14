---
'noda-ui': minor
---

`Badge` gets `color="info"` (blue, an informational status). `accent` stays the neutral black emphasis.

`AlertDialog` `status="default"` shows a blue info icon again: it is a status.

`RichTextEditor` toolbar stays on one line, scrolls sideways and fades at the cut edge instead of wrapping.

Visual updates from Figma: `TrendChip` md is 28 px tall and lg has 8 px on the icon side; the Color Slider thumb is 22 px tall and fully round; Toolbar radius is 20; 20 and 24 px avatars use radius 8; Color Swatch colour radius is 8.

What to do in your projects: if you used `Badge color="accent"` for informational statuses (In review, Scheduled), switch to `color="info"`.
