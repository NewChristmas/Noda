---
'noda-ui': minor
---

Data Grid: people can move columns. Set `allowsReordering` on a column, and it moves by dragging its header, with Alt + ← / → or from the new menu in the header. `onColumnOrderChange` gives the new order, `columnOrder` and `defaultColumnOrder` take it back, and `orderColumns` puts the columns of a CSV file in the same order.

Data Grid: `menu` on a column adds your own items to the menu of its header, for example “Hide column”.

Table: `Table.Column` takes `action`, a small button next to the text of the header.
