---
"noda-ui": minor
---

New Tab Bar component, and the tab bar leaves Navbar (breaking).

`TabBar` is the mobile bottom navigation for 3–5 sections: a frosted bar with a border and a shadow that floats above the page, with 28 px icons over the labels. The page shows through it softly blurred; browsers without backdrop blur get a solid background. `showLabels={false}` shows icons only in a fully rounded bar.

Migration:
- `<Navbar variant="tab-bar">…</Navbar>` → `<TabBar>…</TabBar>`.
- Import `TabBarItem` and its props from `TabBar` (still exported from `noda-ui`); `selectedIcon` is removed: the selected tab keeps its icon and gets a fill behind it, as in a segmented control.
- `NavbarVariant` is now `'desktop' | 'mobile'`.
