# Changesets

Run `npx changeset` to describe a change; `npx changeset version` bumps the version and changelog.

## How to write a changeset

One sentence per change, in plain words: what changed and where you see it.

If people using `noda-ui` have to do something — a new default, a renamed prop or component, a changed size or token — add a block with the steps:

```md
---
'noda-ui': minor
---

Card: the default padding is now 16 (was 20).

**What to do in your projects**
- Where you need the old look, pass `padding="lg"`.
- `CardHeader` is now `Card.Header`. The old name still works and is marked `@deprecated`; it will be removed in the next major version.
```

Renamed or replaced components keep the old name as a thin wrapper until the next major version (see ROADMAP, “Versions and deprecation”).
