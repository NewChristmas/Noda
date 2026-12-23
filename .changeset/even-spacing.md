---
'noda-ui': minor
---

Spacing, alignment and corners agree with each other.

- Segmented Control: a long label keeps its side padding when the control hugs its content. Segments stay equal.
- Stepper: the label is centred on the indicator, and the line keeps 12 px from both ends.
- List View: rows without a checkbox no longer have an empty 12 px column at the start, and the line under the pinned rows is as wide as the other lines.
- Modal, Alert Dialog, Drawer and Sheet: 24 px between the header, the body and the footer (was 16).
- Sheet: the close circle is 24 px from the edge, as the content is (was 8).
- Responsive Dialog: new `size`; `sm` suits one field or a code.
- Page Header: the back arrow lines up with the content below it.
- Filter Bar: the search has the same corners as the buttons next to it.
- Icon Button: on `ghost` the dot sits on the icon, not in the corner of the invisible square.
- Corners inside a rounded surface follow it: options in Filter Bar and Cascader, buttons in Action Bar, the copy button in Code Block, the Model Selector field.
