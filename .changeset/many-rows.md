---
"noda-ui": minor
---

Data Grid and List View stay fast with thousands of rows. From 101 rows on, only the rows in view are on the page: a grid of 10,000 rows opens in a third of a second instead of half a minute. There is nothing to turn on, and selection, the keyboard, pins, moving rows and columns work on all the rows.

- The browser's own search and print see only the rows in view. `renderAllRows` puts every row on the page.
- In a grid of more than 100 rows the columns without a `width` share the room that is left equally.
- Dragging a row in a long List View no longer draws all the rows on every move.
- Rows that scroll under the sticky header of a Table no longer show in its round corners.
