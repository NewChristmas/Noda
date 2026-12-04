---
"noda-ui": minor
---

Components from roadmap phases 2–9:

- Buttons, forms and display: Toggle Button, Button Group, Toolbar, Action Bar, FAB, Emoji Reaction Button, Pressable Feedback, Input Group, Number Field, Number Stepper, Search Field, Input OTP, Slider, Rating, Checkbox Button, Radio Button, Cell, Form, Avatar, Chip, Tag Group, Kbd, Trend Chip, Number Value, Disclosure, Progress, Meter, Skeleton, Alert, Empty State, Separator, Surface, Scroll Shadow, Link.
- Overlays: Popover, Modal, Menu, Dropdown, Context Menu, Hover Card, Popconfirm, Alert Dialog, Drawer, Sheet, Command, Toast, Notification.
- Selection: List Box, Select, Combo Box, Autocomplete, Inline Select, Native Select, Cascader, Transfer, Emoji Picker.
- Navigation: Tabs, Segmented Control, Breadcrumbs, Pagination, Stepper, Navbar, Sidebar, Floating TOC.
- Date, time and colour: Calendar, Range Calendar, Date Field, Time Field, Date Range Field, Date Picker, Date Range Picker, Time Picker, Agenda, Color Swatch, Color Slider, Color Area, Color Field, Color Swatch Picker, Color Picker.
- Data display and layout: Card, Item Card, Image, Carousel, Holo Card, Widget, KPI, List Item, List View, Table, Data Grid, Tree, Timeline, Kanban, Upload, Scroll, Resizable, App Layout, Rich Text Editor (Tiptap), Map (MapLibre GL; the app imports MapLibre's CSS and sets its worker URL).
- Charts (Recharts): Chart foundation, Chart Tooltip, Line Chart with Sparkline, Area, Bar, Composed, Pie, Radar and Radial charts, with keyboard navigation between points.
- AI: Text Shimmer, Chat Loader, Chat Message, Chat Message Actions, Chat Attachment, Chat Source, Prompt Input, Prompt Suggestion, Chat Tool, Chain of Thought, Code Block (Shiki), Markdown and StreamMarkdown (react-markdown + remark-gfm), Chat Conversation, Chat List View.

Breaking: Chain of Thought is rebuilt on Trace to match shadcn. `isStreaming`, `defaultExpanded`/`isExpanded`/`onExpandedChange`, `duration`, `label` and `ChainOfThought.Step` (`label`, `description`, `isLast`, sources) are replaced by `status`, `open`/`defaultOpen`/`onOpenChange`, `title`, `keepMounted`, `ChainOfThoughtStep` and `ChainOfThoughtSearchResults`. New: Inline Citation, Model Selector, Plan, Task, Queue.
