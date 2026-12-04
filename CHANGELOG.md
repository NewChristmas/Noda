# noda-ui

## 0.1.1

### Patch Changes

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
