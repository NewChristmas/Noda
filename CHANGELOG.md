# noda-ui

## 0.2.0

### Minor Changes

- 71cd5eb: The primary colour is now black (white in dark mode) instead of the blue “info” status colour. The neutral palette moves from slate to a pure grey scale, and new tokens carry the main colour: `bg-accent`, `bg-accent-subtle`, `bg-accent-muted`, `bg-state-accent-hover`, `bg-state-accent-pressed`, `text-accent`, `text-icon-accent`, `border-accent`. Buttons, checked controls, selection, tabs, progress, the caret and other non-status places now use them; `status-info` is left for real information messages (Alert). The focus ring and `bg-state-selected` are neutral too.
  
  Other fixes: on the inverse Action Bar, Delete is a red ghost button instead of a pale pink one; the Rating heart, PDF attachments and Prompt Input command/file tokens use the decorative accent palette instead of status colours.
  
  What to do in your projects: if you used `bg-status-info`, `text-status-info`, `border-status-info` or `bg-state-info-*` to mean “primary”, switch to the matching `accent` class. Keep `status-info` only for information messages. Expect neutral greys to look slightly warmer (no blue tint).
- 71cd5eb: New `BottomActionBar`: the sticky bottom of a mobile screen with the main action. `layout` is `single`, `stacked` (main on top) or `side-by-side` (main on the right); a 24 px fade above it can be turned off with `hideFade`; the bottom padding adds the safe-area inset.
  
  `DataGrid` columns get `skeleton` (`text`, `number`, `badge`, `avatar`) for the loading rows; text lines now vary in length.
  
  Nothing to change in your projects.
- New chart cards: `ChartCard` (the shared header and stat tiles: `ChartCardHeader`, `ChartCardTiles`, `ChartCardTile`), `ScatterChartCard`, `RadialChartCard` (up to three rings, a gauge or one thick ring), `FunnelChartCard`, `MostActiveDaysCard`, `SankeyChartCard`, `HeatmapChartCard` and `ContributionsCard`. Their corners follow the shape mode through six new `--shape-*` tokens.
  
  `RadialChart` gets `thickness` to set the ring width in px.
  
  Nothing to change in your projects.
- 71cd5eb: Data Grid: export and “Select all N”. Columns take `exportValue` (and `exportHeader` when the header is not text); `downloadCsv(filename, columns, rows)` builds a CSV in the browser and `toCsv` returns the text. With `totalCount`, selecting the whole page shows “Select all N” in the bulk bar; `onSelectAllMatching` tells you it was pressed.
  
  Tab Bar Item: `notification` puts an unread mark on the icon — a number shows a count (99+ above 99), `true` a dot. Screen readers hear the count with the label.
  
  Nothing to change in your projects: both are new optional props.
- 24bd877: `DataGrid` gets `listBelow`: below that container width (768 is a good start) rows show as a list, with the row-header column as the title and the other columns as label · value lines. Selection, loading, the empty state and pagination still work. Off by default, so nothing changes in your projects.
- 71cd5eb: `Badge` gets `color="info"` (blue, an informational status). `accent` stays the neutral black emphasis.
  
  `AlertDialog` `status="default"` shows a blue info icon again: it is a status.
  
  `RichTextEditor` toolbar stays on one line, scrolls sideways and fades at the cut edge instead of wrapping.
  
  Visual updates from Figma: `TrendChip` md is 28 px tall and lg has 8 px on the icon side; the Color Slider thumb is 22 px tall and fully round; Toolbar radius is 20; 20 and 24 px avatars use radius 8; Color Swatch colour radius is 8.
  
  What to do in your projects: if you used `Badge color="accent"` for informational statuses (In review, Scheduled), switch to `color="info"`.
- f134871: New media components: `PhotoGrid` (up to five photos with “+N”), `ImageViewer` (full-screen, always dark; swipe, arrows, pinch and double-tap zoom), `AudioPlayer` (only one plays at a time) and `VideoPlayer` (controls hide while playing; Space, ←/→, F, M). `MediaSeekBar`, `ViewerButton` and `formatMediaTime` are exported for custom players.
  
  New mobile pieces: `PullToRefresh` with `PullToRefreshIndicator`, `ResponsiveDialog` (Modal md from 768 px, a Sheet that fits its content below; `useIsDesktop` is exported) and `Passcode` (3 × 4 keypad, 4–6 digits, `error` shakes, `locked` disables the keypad).
  
  New `PhoneField`: country chip with the flag and dial code, a searchable country list (Popover on desktop, Sheet on phones), masks for the main countries, pasting “+44 …” switches the country, `onChange` gives the national digits and E.164. The 271 flags load one by one on demand (`Flag`); `countries`, `countryByIso`, `formatPhone` and `parseInternational` are exported.
  
  The Motion page shows every duration, easing and preset live.
  
  Nothing to change in your projects.
- 71cd5eb: New `StatusLine`: a quiet line above content saying the data may be old — `type` `offline`, `updating` or `stale`, text as children, an optional `action` (a `Link`). It is a polite live region.
  
  `EmptyState` gets `variant="success"` (a finished task: payment sent, form submitted) and `size="fullscreen"`, which fills its parent, centres the content and stacks full-width buttons.
  
  `Sheet` gets the `fit` detent: as tall as its content, up to 760 px. Use it for action sheets and short confirmations.
  
  `Switch`: the off track is darker (`bg-control-off`, 4.76:1 in light), so the off state is visible without the knob.
  
  Nothing to change in your projects; all additions are optional. If you built a status line or a success screen by hand, you can replace it.

### Patch Changes

- 17fa952: Chart series colours now come from the palette: series 3 (teal) and 5 (lime) are one step darker in light mode so every series has at least 3:1 contrast with the background, and the other series moved slightly. New radius primitives `--radius-6`, `--radius-10`, `--radius-14`; component radii that used those raw values now point to them (no visual change).
- 5d28aac: `ColorArea` and `ColorSlider` show the disabled state at 50% opacity, like `Slider`.
- 09d448b: `NumberField`, `NumberStepper`, `Rating` and `ModelSelector` use the Plus and Star icons from lucevias 0.6.5 instead of drawing their own.
- fcc3ab6: Map: pages with many maps no longer lose the first one, and a route added before the style finished loading now shows.
- b1bbdd9: Spacing follows the token scale. Fab sm padding 8 (was 10), Bubble horizontal padding 8 (was 6), Chain of Thought and Subagent gap 8 (was 6), Confirmation padding and gap 16 (was 14), Model Selector bottom row 8 (was 10), Trace detail offset 8 (was 7). Visual change of 1–2 px, no API change.
- ca204b6: Tooltip now moves on the motion tokens instead of a spring: it opens, closes and glides between triggers in `--duration-fast` with `--ease-enter`, the Tooltip preset (Figma `Motion/Tooltip`). With reduced motion it only fades, on `--ease-linear`. You can still pass your own `transition` to `TooltipProvider`.
  
  `AvatarGroup` now has an accessible name by default: screen readers hear “6 people”, counting the avatars behind the “+N” counter. Pass `aria-label` to say more, for example “Shared with 6 people”.
- 3bbeb32: New token `--background-color-status-warning-strong` (yellow-500) for the solid warning `Badge` and primary warning `Notification`, with white text (5.07:1) in both themes.
- Overlay surfaces have no stroke: Popover (and everything built on it: Hover Card, Popconfirm, Menu, Dropdown, Select, Combo Box, pickers), Tooltip, Toast, Chart Tooltip and Command use shadow only, as in Figma. Kanban cards get a keyboard and screen-reader drag button, shown on keyboard focus.

## 0.1.0

### Minor Changes

- First release: the Noda UI design system in code, synced with the Noda UI Figma file — design tokens (light and dark themes, four shape modes), components and their documentation.

  - Buttons: Button, Icon Button, Close Button, Toggle Button, Button Group, Toolbar, Action Bar, FAB, Emoji Reaction Button.
  - Forms: Label, Helper Text, Input, Text Field, Text Area, Checkbox, Radio, Switch, Input Group, Number Field, Number Stepper, Search Field, Input OTP, Slider, Rating, Checkbox Button, Radio Button, Cell, Form, Upload, Rich Text Editor.
  - Selection: List Box, Select, Combo Box, Autocomplete, Inline Select, Native Select, Cascader, Transfer, Tag Group, Emoji Picker.
  - Date, time and colour: Calendar, Range Calendar, Date Field, Time Field, Date Range Field, Date Picker, Date Range Picker, Time Picker, Agenda, Color Swatch, Color Slider, Color Area, Color Field, Color Swatch Picker, Color Picker.
  - Navigation: Link, Tabs, Segmented Control, Breadcrumbs, Pagination, Stepper, Navbar, Sidebar, Floating TOC.
  - Overlays: Tooltip, Popover, Modal, Menu, Dropdown, Context Menu, Hover Card, Popconfirm, Alert Dialog, Drawer, Sheet, Command, Toast, Notification.
  - Data display: Badge, Accordion, Avatar, Chip, Kbd, Trend Chip, Number Value, Disclosure, Card, Item Card, Image, Carousel, Holo Card, Widget, KPI, List Item, List View, Table, Data Grid, Tree, Timeline, Kanban, Map.
  - Feedback: Spinner, Progress, Meter, Skeleton, Alert, Empty State.
  - Layout: Separator, Surface, Scroll Shadow, Scroll, Resizable, App Layout.
  - Charts: chart foundation, Chart Tooltip, Line Chart with Sparkline, Area, Bar, Composed, Pie, Radar and Radial charts, with keyboard navigation between points.
  - AI: Chat Message, Chat Message Actions, Chat Conversation, Chat List View, Chat Loader, Chat Attachment, Chat Source, Chat Tool, Chain of Thought, Prompt Input, Prompt Suggestion, Code Block, Markdown and StreamMarkdown, Bubble, Marker, Checkpoint, Confirmation, Trace, Context, Inline Citation, Model Selector, Plan, Task, Queue, Terminal, Stack Trace, Subagent, Test Results, File Tree.
  - Animation: Text Shimmer, Pressable Feedback, Hold Button.

  Map needs the app to import the map engine's stylesheet and set its worker URL (see the Map docs).
