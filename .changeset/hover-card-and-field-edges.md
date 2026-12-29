---
'noda-ui': patch
---

Hover Card no longer scrolls inside: it shows all of its content and opens on the other side when there is no room. Only on a screen up to 400 px high it still scrolls.

Fields: an icon or a button at the side is now as far from the side as from the top and the bottom, in every size. This moves the icons of Search Field, Text Field, Select, Combo Box, Autocomplete, Cascader, Native Select, Date Picker, Time Picker, Input Group, Phone Field, Color Field and Color Picker by a few pixels. Clear, the caret and the calendar have a pressable area almost as high as the field.

The smallest fields (`size="sm"`) are no longer pills: their corners are 12 px in the default shape mode.

Combo Box: while the field has text, Clear takes the place of the list toggle. The list opens by typing, by the arrow keys or by a press on the field. After Clear the focus stays in the field and the list opens for another choice.

Upload: a file with an error keeps its red border and text, without the red fill.

Fields with an error: the red fill of the `filled` variant is much weaker, above all in the dark theme.
