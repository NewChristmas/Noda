---
"noda-ui": minor
---

New Tab Bar component, and the tab bar leaves Navbar (breaking).

`TabBar` is the mobile bottom navigation for 3–5 sections: a bar with a border and a shadow that floats above the page, with 28 px icons over the labels. `showLabels={false}` shows icons only in a fully rounded bar. Selecting a tab makes its icon jump and squash on landing; with reduced motion it only fades in.

Migration:
- `<Navbar variant="tab-bar">…</Navbar>` → `<TabBar>…</TabBar>`.
- Import `TabBarItem` and its props from `TabBar` (still exported from `noda-ui`); its props are the same.
- `NavbarVariant` is now `'desktop' | 'mobile'`.
