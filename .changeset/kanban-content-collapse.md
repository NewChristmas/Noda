---
'noda-ui': minor
---

Kanban: your own content in cards, and columns that fold.

- `renderCardContent` adds a status, a line of a log or buttons under the title of a card. Cards can hold extra fields for it.
- `collapsible` folds a column into a narrow strip with its title and card count. The strip still takes cards, by pointer and by keyboard.
- A long column title and a long word in a card wrap and no longer spill out.

**What to do in your projects**

Nothing, unless you want the new props. The types `KanbanProps` and `KanbanColumnData` can now take the type of your cards, and without it they mean the same as before.
