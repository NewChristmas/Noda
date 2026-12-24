---
'noda-ui': minor
---

Quiet controls no longer merge with a grey background, and nested corners run in parallel.

- Search Field and other filled fields, Button and Icon Button (`secondary`, `tertiary`), Segmented Control, Tabs, Quick Actions and Currency Exchange take another fill on a grey surface. Inside Surface, Card, Section, Balance Card, dialogs and popovers it happens by itself.
- Kanban: the corners of a column (24) are larger than those of the cards in it.
- Emoji Picker: the search field has a radius of 16 inside the panel of 24. The inline panel has the same corners as the popover.

**What to do in your projects**
- On your own container with `bg-secondary`, add `data-surface="secondary"`, so the controls in it stand out. On a white block inside it add `data-surface="primary"`.
