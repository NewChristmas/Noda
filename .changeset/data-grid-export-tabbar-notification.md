---
'noda-ui': minor
---

Data Grid: export and “Select all N”. Columns take `exportValue` (and `exportHeader` when the header is not text); `downloadCsv(filename, columns, rows)` builds a CSV in the browser and `toCsv` returns the text. With `totalCount`, selecting the whole page shows “Select all N” in the bulk bar; `onSelectAllMatching` tells you it was pressed.

Tab Bar Item: `notification` puts an unread mark on the icon — a number shows a count (99+ above 99), `true` a dot. Screen readers hear the count with the label.

Nothing to change in your projects: both are new optional props.
