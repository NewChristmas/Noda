# noda-ui

## 0.13.0

### Minor Changes

- 8566b1c: Activity Feed: `changes` shows each value before and after, and the new `ActivityFeedUndo` undoes an event. Before it does, it lists what will be undone together with the event and what can't be undone. An undone event stays in the feed, crossed out, and can be brought back.
- 0b64052: Agent Tree: a new component that shows which agent or person started whom. Cards are joined by lines, every branch closes and adds up its cost, and a closed branch still says how many agents need you. Where the chart has no room, it becomes a list.
- 5aa78ab: Audio Player: `waveform` draws the sound in place of the seek bar and fills it as it plays. Press it, drag along it or use the arrow keys to seek. `getWaveform` measures a file in the browser, for example a voice message that was just recorded.
  
  - Seeking is exact to a tenth of a second in Audio Player and Video Player, so a voice message of a few seconds no longer jumps by whole seconds. The arrow keys still move by a second.
  - A swipe that starts on the seek bar and goes up or down scrolls the page.
  - Screen readers now say the position of both players as “0:42 of 2:15”, not as a bare number of seconds.
  - The corners of Audio Player follow the shape mode, like the other attachments in a chat.
- 0109651: Line Chart and Area Chart: `events` mark what happened on the x-axis, such as a new version, and `ranges` highlight a stretch of time, such as an outage. Labels keep clear of each other, and the tooltip and screen readers name them too. Chart Tooltip: `notes` adds lines under the title.
- bfa16ee: Companion: a new character made of one simple shape that shows what is going on with its eyes and brows. It has 46 moods, 12 shapes, any color and four tempers, follows the pointer or the caret of a field, and stays readable at 24 px.
- c26a064: Confirmation: `ConfirmationDuration` asks how long a permission lasts (once, for 1 hour, always, or your own times). `ConfirmationOptions` with `ConfirmationOption` and `ConfirmationOwnAnswer` asks a question with numbered answers, which the keys 1 to 9 give too. `ConfirmationAccepted` and `ConfirmationRejected` take a `description`, and the answered line keeps the keyboard focus.
- 79b5808: Context: `parts` shows what fills the context window, as a split bar and a list with sizes. `compactAt` marks where the conversation is compacted by itself, and `onCompact` adds a button to do it now. A tap opens the card on a touch screen.
- e9bc7f8: Date Strip: a new component that shows the month and a few days in a row, for a booking, a delivery or a history of payments. The mark slides to the day you pick, a swipe or the arrows bring the days before and after, and each day can have a price or a sum under it.
- 25fc09e: Inline Citation: an answer and its sources are connected. Put a sentence inside the citation, and it is highlighted together with its Chat Source on hover and focus. Pointing at a source highlights every sentence that relies on it. Chat Message connects them by itself, elsewhere use the new `InlineCitationGroup`.
  
  `source.quote` is the passage the sentence relies on: the card shows two lines of it, a press shows all of it. A press now also opens the card on a touch screen, with or without a quote.
  
  The citation is now as high as a line of text, 20 px instead of 32: it no longer covers the letters of the line above.
- 8d55cfa: Kanban: your own content in cards, and columns that fold.
  
  - `renderCardContent` adds a status, a line of a log or buttons under the title of a card. Cards can hold extra fields for it.
  - `collapsible` folds a column into a narrow strip with its title and card count. The strip still takes cards, by pointer and by keyboard.
  - A long column title and a long word in a card wrap and no longer spill out.
  
  **What to do in your projects**
  
  Nothing, unless you want the new props. The types `KanbanProps` and `KanbanColumnData` can now take the type of your cards, and without it they mean the same as before.
- a59d19c: Lanes: a new component that shows who did what and when. A row per agent or person with pieces of work on one axis of time, a line of the current time, lines where work changes hands, and a bright mark on what waits for an answer. The axis takes seconds, hours, weeks or months by itself, so the same component draws a plan for a quarter.
- 48aeb98: Live Status: a new component, a pill that says what happens right now. It grows and shrinks with every step, shows progress around the icon and asks when it needs an answer. Pressed, it opens to the last steps with Pause and Stop.
- 0326688: Status Strip: a new component that shows how a service or an agent worked over time. Every period is a thin bar, failures are taller and in another color, and the uptime and the response time stand next to the name. A pointer, a finger or the arrow keys tell what happened in each period, and a strip can open to its parts.

### Patch Changes

- fec737e: AI components hold up with long texts, large numbers and a 320 px screen.
  
  - **Trace** and everything built on it (Chain of Thought, Task, Plan, Queue, Subagent, Terminal, Test Results): a long description no longer runs off the screen and hides the title, and a running title that does not fit ends with "…".
  - **Inline Citation:** an address without `https://`, or one that is not an address, no longer crashes the page.
  - **Subagent:** an empty `tools` list no longer draws a "0".
  - **Plan:** a failed step has a warning icon instead of a red check mark.
  - **Prompt Input:** actions that don't fit go to a second row instead of under the send button. The corners of the compact layout no longer grow with the text: 24 px at most.
  - **Checkpoint, Marker:** a long label wraps, and the Restore button stays on the screen.
  - **Chat Tool:** the question of an approval no longer runs under its buttons: on a narrow screen they go below it. The card has the 20 px corners of Card, and the blocks inside have 12 px.
  - **Chat List View:** a long date no longer squeezes the title out.
  - **File Tree:** the actions next to a file stay on the screen.
  - **Markdown:** long words wrap, numbers of three digits and more stay inside the list, and a wide table can be scrolled with the keyboard.
  - **Chat Message:** on a narrow screen the actions go under the time instead of off the screen.
  - **Chat Conversation, Chat Loader, Chat Message Actions, Chat Source, Code Block, Confirmation:** long words and labels wrap or end with "…".
- 0493e9f: Scatter Chart Card: the highest bubble is no longer cut off. Radial Chart Card: a tile without a ring, such as the goal, has no colour mark. Accordion: in the bordered variant the text starts under the title.
- ddd0135: Chat Conversation: the last message stays in view when the composer grows, for example when a prompt waits over the field.
- 5eff4a5: Currency Exchange: the currency pickers show as pills on their cards in the light theme. They had the same grey as the card.
- 8020550: Data components and buttons hold up with long texts, large numbers and a 320 px screen.
  
  - **Holo Card:** a landscape card shrinks to the screen and keeps its shape.
  - **Toolbar:** controls that don't fit go to the next row instead of off the screen.
  - **Tree:** a long note at the end of a row no longer pushes the name out, and the names of very deep levels stay in view.
  - **Table:** the pages in the footer turn into "2 of 50" on a narrow screen, and long texts in the footer and in group rows wrap.
  - **Carousel:** the dots of a hero with many slides stay inside the picture, a long title wraps, and the arrows are off when there are no slides.
  - **Photo Grid:** "+12,340" fits a small tile.
  - **Map:** the credit line no longer covers the buttons on a phone. Several maps on a page are told apart by a screen reader.
  - **Link:** a long word wraps, and a long link with `hoverEffect="roll"` takes several lines.
  - **Emoji Reaction Button:** a large count is written with separators.
  - **Disclosure, Image, Kbd:** a long word wraps, and the name of a key stays on one line.
- add5932: Long texts, small sizes and narrow screens in backgrounds, animation, scrolling and layout components.
  
  - `Scroll`: a `max-h-…` in `className` limits the height; before, the content ran over what was below. A horizontal one has no bar on a phone or a touch screen, its edges fade instead.
  - `FloatingToc`: with many sections the bars move closer and the list scrolls inside the screen (or inside its box with `strategy="absolute"`), opening at the active section. Without sections nothing is shown. The list has no card and no shadow any more.
  - `Skeleton`: never wider than its container, and `shrink` in `className` works.
  - `VideoPlayer`: in a player up to 240 px wide the play button is smaller and no longer covers the timeline; below 136 px only the play button is left.
  - `GlowFrame`: in a low box the light reaches at most a quarter of its shorter side. The light inside is much weaker and never fades the text: its contrast stays above 4.5. The bright edge fades inwards, its width is the same.
  - `PressableFeedback` and `TextLoop` wrap long texts, `HoldButton` shortens a long label.
  - `AppLayout`: the toolbar wraps on a phone, a long panel title no longer pushes the close button out.
  - `ChartTooltip`: long texts wrap, a value that does not fit next to its name goes under it, the tooltip fits a 320 px screen, and a missing value is a dash.
  - `Resizable`: a panel with text that scrolls can be reached from the keyboard in Safari too.
  - `TextShimmer`, `Surface`, `ScrollShadow`, `PullToRefresh`, `CursorFollow`: long words wrap.
  - Backgrounds read `#rgba` colours; the alpha channel is dropped.
- 92929ab: Dialogs and popups hold long texts on a 320 px screen: long words wrap in Menu, Command, Popover, Hover Card, Modal, Drawer, Sheet and Toast instead of running over the edge. The buttons of a Drawer footer take a row each when their labels don't fit side by side, and a long action of a Toast goes under its text. A long caption in Image Viewer scrolls and no longer squeezes the photo, and a photo that did not load shows an icon and its description. A Drawer or a Sheet without a header keeps the space above the text. The text of a dialog can be scrolled with the keyboard in Safari too. The close icon of an inverse Toast is visible in the light theme.

## 0.12.0

### Minor Changes

- 089f068: Activity Feed: a new component for notifications and history. It shows who did what and when, marks what is not read yet, groups events by day, and its rows can open and hold buttons.
- 8c9b896: Agent Card: a new component for one AI agent at work. It shows the status, the current step, time and cost, opens to the steps and the context window, and keeps a question for the person and its buttons in view.
- d1d10ff: Data Grid and List View stay fast with thousands of rows. From 101 rows on, only the rows in view are on the page: a grid of 10,000 rows opens in a third of a second instead of half a minute. There is nothing to turn on, and selection, the keyboard, pins, moving rows and columns work on all the rows.
  
  - The browser's own search and print see only the rows in view. `renderAllRows` puts every row on the page.
  - In a grid of more than 100 rows the columns without a `width` share the room that is left equally.
  - Dragging a row in a long List View no longer draws all the rows on every move.
  - Rows that scroll under the sticky header of a Table no longer show in its round corners.

### Patch Changes

- 27a0fa0: Fields hold up with long texts, narrow screens and extreme values.
  
  - **Select, Inline Select:** the description of the chosen option no longer spills out of the field. It stays in the list.
  - **Date Field, Date Range Field, Date Picker, Time Field:** the spaces are back: "12/31/2027, 11:59 PM", not "12/31/2027,11:59PM".
  - **Amount Input:** an amount that does not fit at the smallest size scrolls and fades at the cut side, so its first digits stay in view. Typing or deleting in the middle keeps the caret next to the same digit, it used to jump to the end.
  - **Cascader:** on a narrow screen the levels scroll inside the popup, and the next one comes into view by itself.
  - **Calendar:** fits a 320 px screen, and two months stand one under the other when there is no room side by side.
  - **Input Group:** a long add-on, list or button ends in an ellipsis and leaves room for the value.
  - **Time Picker:** at least four rows, so the hours can be scrolled with a `minuteStep` of 30 or 60.
  - **Color Field, List Box:** your own width or `max-h-…` in `className` now works.
  - **Currency Select, Emoji Picker, Passcode, Color Slider, Native Select:** long texts are cut with an ellipsis or wrap, and the large emoji panel fits a phone.
  - **Rich Text Editor:** a long footer text no longer pushes the character count out, and the lines between the tools stand in the middle.
  - **All fields:** a long value or placeholder ends in an ellipsis, a long word in a label or a message wraps, and the asterisk follows the last word of the label.
- f4c2c77: Sheet and Responsive Dialog on a phone: a quick swipe down on the handle closes the sheet also on a busy phone. The sheet used to read an older position of the finger and could stay open.

## 0.11.0

### Minor Changes

- e3d6829: `npx noda-ui add appearance` puts the code of a ready-made screen into your project, with components imported from `noda-ui`. Without a name it lists the screens.
- 4be6fbf: Data Grid: people can move columns. Set `allowsReordering` on a column, and it moves by dragging its header, with Alt + ← / → or from the new menu in the header. `onColumnOrderChange` gives the new order, `columnOrder` and `defaultColumnOrder` take it back, and `orderColumns` puts the columns of a CSV file in the same order.
  
  Data Grid: `menu` on a column adds your own items to the menu of its header, for example “Hide column”.
  
  Table: `Table.Column` takes `action`, a small button next to the text of the header.
- 5944596: List View, Prompt Input and Agenda: things that are dragged can now be moved without dragging, also with a screen reader on a phone. A press on the grip of a List View row or of a queued prompt opens a menu with “Move up” and “Move down”. In Agenda a screen reader finds a “Move” button after each event, with steps of minutes, an hour or a day. The new place is announced, now also for queued prompts. In your tests, a query for an event by a part of its name may find this button too.
- 48ef47d: The scrollbar of dialogs, sheets, popovers, menus, lists and the Sidebar now runs inside the padding, in its middle. It no longer makes the padding thicker, moves the content or reaches into a rounded corner. Scroll has a new prop `inset` for the same in your own cards: `<Scroll inset={16}>` around content with 16 px of padding.

### Patch Changes

- 62d5874: List View: dragging a row by its grip twice in quick succession no longer opens the menu of the grip.
- 9cfdb2a: Prompt Input: dragging a queued prompt by its handle twice in quick succession no longer opens the menu of the handle.
- d857227: Segmented Control: `value` and `defaultValue` select an item, the same as `selectedKey` and `defaultSelectedKey`. Before, they were ignored.

## 0.10.0

### Minor Changes

- 2adfe0e: MCP server for AI assistants: `npx noda-ui mcp`. Claude Code, Cursor and others search the components, read their props and examples, and look up icons and tokens of the installed version.

### Patch Changes

- c4b1986: Calendar, Range Calendar: with two or more months side by side, the rows line up. A month with five weeks no longer stretches to the height of a month with six.

## 0.9.0

### Minor Changes

- a92e5d0: Line Chart and Area Chart: `minMax` marks the lowest and the highest point with their values, and `referenceLine` draws a dashed line with a name, such as a budget. The labels stay inside the chart on a phone. Screen readers hear the same values after the name of the chart; `Chart` takes such a text as `description`.
- fccebc5: Sankey Chart Card: flows and targets react to the pointer, not only sources, and the header shows the value of what is highlighted. A press keeps the highlight until the next press or Escape. `formatValue` writes these values, and `active` also takes the id of a target.
  
  Chart Tooltip stands out from the chart: a lighter surface in the dark theme and a stronger shadow in both.
  
  KPI, Balance Card and Sparkline draw smooth lines, and the area of a KPI fades to nothing at the bottom, as in Area Chart. In a row of KPI cards the trends stand on one line.
  
  **What to do in your projects**
  - If you use `onActiveChange` of Sankey Chart Card, expect the id of a target too.
  - `defaultActive` of Sankey Chart Card now stays highlighted until a press or Escape, not until the first hover.
- 646dffe: Distribution Bar is new: one total split into parts, with a legend. `maxValue` leaves the rest of a budget empty, and `legend` shows a list with amounts, a short line or nothing.
- Every field has a success state: `isSuccess` gives it a green border and `successMessage` shows a confirmation with a check mark in place of the description. An error wins over it.
- 70337b8: Windows high contrast mode: buttons, fields, switches, sliders, menus, cards and charts are now visible in it. The selected item is marked with the system highlight color, and keyboard focus has a 2 px outline. Nothing changes in the usual light and dark themes.
- Small controls are easier to press: the pressable zone of every button, checkbox, slider and close button is at least 24 px, and up to 44 px high on a phone. The look stays the same, except for slightly wider gaps between the small swatches of Color Swatch Picker and the small stars of Rating. The new class `hit-area` does the same for your own controls.
- 9bd2362: Selected rows that are next to each other share one fill in lists with multiple selection: List Box, Select, Inline Select, Filter Bar, Transfer, List View and Tree. Select the row between two groups and they join smoothly; clear it and they part again. A selected row under the pointer keeps its fill and adds the hover color on top, instead of getting fainter.
- 7f41f36: Kanban: with `scrollColumns` long columns scroll inside themselves and fade at the edges, while the header and the add button stay in view. Give the board a height with `className`. An empty column now has the same space under the dashed block as at its sides, and tinted columns have 12 px at the bottom (was 8).
- Text at 200 % and page zoom at 400 %: fields, dates, lists and confirmations grow with the text instead of cutting it. Action Bar, the footer of Table, Widget and Command wrap when there is not enough room. On very low screens Modal, Alert Dialog, Sheet and Drawer scroll as a whole, so their buttons can always be reached.
- cd46ffa: `Notification.Anchor` puts a dot or a count on the outline of its child: on the edge of a round avatar instead of the empty corner next to it, and slightly inside the corner of a square one. A long label such as `99+` grows away from the child. The shape is found by itself; `shape` sets it for other round elements.
- 646dffe: Number Pad is new: digits, a decimal separator and delete for typing an amount on a phone. Amount Input takes `inputMode="none"`, so the system keyboard stays closed above it.
- 1221ee0: Fields: `isReadOnly` now looks the same everywhere and differs from `isDisabled`: a quiet border, no fill, the value in its usual colour, and no carets, steppers, Clear or calendar button. Select, Cascader and Native Select got the prop. They stay focusable, and Select and Native Select are sent with the form. Checkbox, Radio, Switch and their card versions have the read-only look too.
  
  Time Picker: a read-only field could still be changed from its popover, now it can't. Rich Text Editor hides the toolbar while it is read-only. Select and Input OTP: the value of a disabled field is grey, as in the other fields.
- fa844ca: Responsive Dialog: `desktop="drawer"` shows details on the right on a desktop and in a Sheet at the bottom on a phone, with the same markup. The default stays `modal`.
- a8a01e7: Separator: pass a word (“or”), a button (“Show more”) or a group of buttons as `children`, and it sits on the line. `align="start"` moves it to the start.
  
  Separator: horizontal lines were drawn in the text color whatever the `variant`. Now each variant has its own, lighter color.
  
  Section: `footer` adds a row under a line at the bottom, for “Cancel” and “Save” or for a button that opens the whole list.
  
  Progress Circle: `icon` shows an icon in the center, in place of the value text.

### Patch Changes

- 8db8581: Accordion, Disclosure, Chat Tool and Trace no longer load a part of the animation library to compute one curve. They open and close exactly as before.
- ba318a5: `lucevias` is updated to 0.8.1, where `ArrowLeft` points left and `ArrowRight` points right: in older versions the two were drawn the other way round. The components look the same. If your app swapped these two icons to get the right direction, update `lucevias` to 0.8.1 and remove the swap. `CaretCircleUp`, `CaretCircleRight`, `ArrowElbowUpLeft` and `ArrowElbowLeft` are corrected there too.
- b14de9a: - Popover, Menu, Select, Date Picker, Color Picker and every other popup have no border in the dark theme. The menus of Rich Text Editor, the popup of Map, the panel of Floating TOC, the inline panel of Emoji Picker and the list of a select Cell have none in the light theme either.
  - Slider Field: `ticks` stand across the middle of the field, clear of the label and the value. The field no longer grows by 20 px with them.
  - Emoji Picker: the trigger has the corners of Icon Button.
  - Color Slider and Color Area: the thumb has no dark outline, only a white ring with a soft shadow. Its keyboard focus ring is the usual one.
  - Tabs: a long list fades at the edge that has more tabs and shows no scrollbar. A tab pressed while half hidden comes into view.
  - Popover, Hover Card and Tooltip: the arrow grows out of the surface in a smooth curve and has a round tip.
  - Tabs: in the underline variant the hover highlight has smaller corners (8 px), and the tabs stand 4 px apart (was 8), so the highlight lies next to its neighbour and is as wide as the line of the selected tab.
- cd46ffa: Empty State stands in the middle of a wider container, so "Nothing found" in Command and List Box is centered. Chip keeps the width of its content in a grid or a column, with the label in the middle. The narrow list of Data Grid uses the whole row: values at the end of the line on a phone, columns side by side from 480 px, and the checkbox next to the title.
- 96d3be3: Chat Message and Chat Attachment: the user bubble, the thumbnail and the file card now share one corner radius (16 px in the default shape), and the bubble's tail corner is softer (8 px, was 4 px). The other shape modes match in the same way.
- cb3638f: Modal, Sheet, Drawer and Responsive Dialog: screen readers now read the `description` of the header together with the title when the dialog opens.
- cb3638f: Rich Text Editor: the command menu on `/` now works inside a Modal, Sheet or Drawer. Before, it opened under the dialog and could not be pressed, and Escape closed the dialog together with the menu. It also scrolls to the command chosen with the arrow keys and closes when the focus moves out of the editor.
- 21e653b: Form: the error summary now lists every field. With a real click or Enter it showed only the last one. A line repeats the message of the field itself, a group of radios or checkboxes takes one line, and the link lands on Select, Date Picker and other composite fields too. Errors from the server (`validationErrors`) and `validationBehavior="aria"` get the summary as well, and resetting the form clears it. The submit button no longer needs a second click when a fixed error goes away and moves it from under the pointer.
- 1efd6fc: Holo Card: TypeScript now knows `HoloCard.Shine`, `HoloCard.Pattern` and `HoloCard.Inset`. They worked, but were missing from the types of the package.
- 19cb471: Hover Card no longer scrolls inside: it shows all of its content and opens on the other side when there is no room. Only on a screen up to 400 px high it still scrolls.
  
  Fields: an icon or a button at the side is now as far from the side as from the top and the bottom, in every size. This moves the icons of Search Field, Text Field, Select, Combo Box, Autocomplete, Cascader, Native Select, Date Picker, Time Picker, Input Group, Phone Field, Color Field and Color Picker by a few pixels. Clear, the caret and the calendar have a pressable area almost as high as the field.
  
  The smallest fields (`size="sm"`) are no longer pills: their corners are 12 px in the default shape mode.
  
  Combo Box: while the field has text, Clear takes the place of the list toggle. The list opens by typing, by the arrow keys or by a press on the field. After Clear the focus stays in the field and the list opens for another choice.
  
  Upload: a file with an error keeps its red border and text, without the red fill.
  
  Fields with an error: the red fill of the `filled` variant is much weaker, above all in the dark theme.
- 8db8581: Smaller downloads: the icons inside the components now come with the package and only in the weights they are drawn in, not in all six. A form with a few fields is about 20% lighter, and the whole library about 150 KB (gzip). Nothing looks different, and icons you import from `lucevias` yourself work as before.
- 068e05b: Navbar: the focus ring is no longer cut off. The title with a menu on mobile shows the whole ring, and links and sections of the desktop bar draw it inside, because they are as tall as the bar.
- 646dffe: Passcode: holding the delete key erases one digit after another. A hardware keyboard no longer types into it from behind an open dialog or with Ctrl, Alt or Cmd held.
- 7f47964: Scroll Shadow and scrolling Kanban columns: the fade appears when the content grows without a scroll or a resize.
- 7f41f36: Pagination, Tabs, Segmented Control, Section Nav and Navbar: the mark of the current item slides only from one item to another. It no longer flies across the page while the page scrolls or the content above it loads.
- c190714: The text in the smallest fields (`size="sm"`) is 12 px instead of 14, so it no longer looks too large for a field 32 px high.
- 7f41f36: Timeline: icons in the markers are bolder, 2 px larger and have more contrast with their circle in both themes.
- 7f41f36: Map: the label of a zone stands at the center of its area, also when one side of the outline has many points.

## 0.8.0

### Minor Changes

- 7350592: Charts and chart cards fit a phone screen.
  
  - Chart Card: with little room the period goes under the headline, and a long headline wraps instead of being cut. Tiles go two in a row, and their labels wrap.
  - Bar Chart and Composed Chart: bars get thinner when the chart is narrow, so neighbouring categories no longer merge.
  - Line, Area, Bar and Composed Chart leave out axis labels evenly (every second, every third) when they do not fit.
  - Radar Chart gets smaller when its labels need the room at the sides.
  - Sankey Chart Card: the labels keep their width and the flows between them shrink.
  - Contributions Card: a year that is wider than the card scrolls and opens on the latest weeks.
  - Heatmap Chart Card hides every other column label when they would touch.
  - Most Active Days Card: the rings shrink with the card, and the month switcher goes under the headline.
  - KPI Group turns vertical when its KPIs have less than 144 px each.
  - `Chart` has `onResize`, called with the width of the plot.
- a603824: Quiet controls no longer merge with a grey background, and nested corners run in parallel.
  
  - Search Field and other filled fields, Button and Icon Button (`secondary`, `tertiary`), Segmented Control, Tabs, Quick Actions and Currency Exchange take another fill on a grey surface. Inside Surface, Card, Section, Balance Card, dialogs and popovers it happens by itself.
  - Kanban: the corners of a column (24) are larger than those of the cards in it.
  - Emoji Picker: the search field has a radius of 16 inside the panel of 24. The inline panel has the same corners as the popover.
  
  **What to do in your projects**
  - On your own container with `bg-secondary`, add `data-surface="secondary"`, so the controls in it stand out. On a white block inside it add `data-surface="primary"`.
- e0e9f54: Navbar is larger and keeps the context of the page: a summary on scroll, a menu in the title, steps of a flow, and buttons with or without a surface.
  
  - The bar is translucent, and its border shows only while the page is scrolled under it.
  - `summary` and `summaryOf`: the short version of the main thing on the page, such as the balance, takes the place of the title once the full one has left the screen.
  - `NavbarMenu`: the title of a mobile bar, or a link of a desktop one, opens a panel with quick actions and links.
  - `NavbarProgress` and `NavbarBackButton`: the steps of a flow, and a cross that turns into an arrow after the first one.
  - `NavbarButton`, `buttons` and `surface`: icon buttons with a surface that fits the page, or without one.
  - `align="center"` keeps the links in the middle of the desktop bar.
  - The mobile bar leaves room for the safe area at the top of the screen.
  
  **What to do in your projects**
  - The desktop bar is now 72 px high (was 64), the mobile one 64 (was 56). If something is placed under the bar by a number, change the number.
  - Links are 16 px (were 14), the title of the mobile bar 18 (was 16), and the mark of `NavbarBrand` 40 (was 32).
  - Replace `IconButton variant="ghost"` in the bar with `NavbarButton` or `NavbarBackButton`. The old buttons still work, but are smaller.
  - On a page with `bg-secondary`, pass `surface="secondary"`.
- 8b61283: Search Field has the corners of the other fields (16 px in the default shape mode) instead of a pill. The `rounded` shape mode changes too: 24 px. To keep the pill, set `--shape-search-field-container` to `var(--radius-80)`.
- a995912: Small parts no longer merge with a grey background either.
  
  - Chip, Slider Field, Badge, Avatar, Kbd, Progress, Meter, Skeleton, Number Stepper, Trend Chip, Hold Button, Passcode, Currency Select and other quiet parts take another fill on a grey surface. Selected items (Toggle Button, Tree, Sidebar) stay visible on it in the dark theme.
  - Chart Card, Widget, Table, Toolbar, Item Card, Empty State, App Layout, Kanban and Bottom Action Bar tell the parts inside that they are grey.
  - A white block with the class `bg-primary` on a grey surface gives the parts inside it their usual fills; `data-surface="primary"` is not needed there any more.
  - Emoji Picker trigger, Emoji Reaction Button and Passcode: hover and press are visible in the light theme.
  - Tabs: the count is visible on the grey track.
  - New utilities `bg-fill-secondary`, `bg-fill-tertiary`, `bg-fill-track` and `bg-fill-selected` for your own components.

### Patch Changes

- c4e166e: Red text (`text/status/danger`) is one step darker in the light theme: errors, soft danger buttons and red text in selected rows are easier to read, at least 5.4:1 in every state.
- da07f3e: Pull to Refresh and Pull to Search: a quick pull counts on a slow phone too. The release used to miss the last movement of the finger.
- c0a6c96: Layers have names: `z-sticky`, `z-floating`, `z-popup`, `z-dialog` and `z-toast`, also as CSS variables `--z-index-*`, so an app can place its own bars and windows between them. Small parts inside components, such as the reactions of a Bubble or the thumb of a Slider, no longer show over a sticky bar when the page scrolls under it. App Layout: the “skip to content” link is above a sticky Navbar.
- c0a6c96: Toast: with reduced motion the cards behind the front one no longer change height with an animation.
- cf4d72a: Transfer and Model Selector fit a phone screen.
  
  - Transfer: with less than 176 px per list the lists go one under the other, with the move buttons between them pointing down and up. To keep two lists narrower than that side by side, add `[&_section]:min-w-0!`.
  - Model Selector: in a narrow box the word "Effort" goes away, and with a long model name the row wraps, so Send stays inside the box.

## 0.7.0

### Minor Changes

- 1d7a8c8: Phone navigation in App Layout, rows that open in Data Grid, and a Payment Card that fills its container.
  
  - App Layout: `bottomNav` takes a Tab Bar for phones. The page, the footer, a Bottom Action Bar at the end of the page and toasts leave room for it.
  - Data Grid: `onRowAction` runs when a row is pressed or Enter is pressed on it. Checkboxes, links and buttons in the row, and editable cells, keep their own press.
  - Data Grid: a column's `width` now works without `allowsResizing`, and plain text that does not fit ends with an ellipsis.
  - Data Grid: F2 and Enter edit the focused cell, as documented (only a double-click worked), and the focus returns to the cell afterwards.
  - Payment Card and Payment Card Stack: `width="full"` fills the container up to 400 px. The card reads well from 240 px.
  
  **What to do in your projects**
  - Data Grid: if your columns have a `width` but no `allowsResizing`, check how they look. The widths used to be ignored; now they are exact, the row header takes the room that is left, and a grid that does not fit scrolls sideways. Remove `width` from a column to let it stretch.
  - Data Grid: in columns with a `width`, long text no longer wraps. To wrap it, return an element from `cell`, such as `<span>{row.note}</span>`.
- 00b8f63: Charts in the dark theme use their own lighter series colors, as in Figma. Before, the light theme colors were used in both themes.
- 90d3878: New Number Ticker: an odometer number whose digits roll up when it grows and down when it shrinks, and count in from zero the first time it is on screen.
- 05847ac: New Social Button: signs people in with Apple, Google, Facebook, Microsoft, GitHub or X. It comes in two looks and two sizes, with the words or with the mark only.
- 05847ac: Stepper: the new `variant="compact"` fits a phone. It shows the current step, "Step 2 of 5" and a bar per step.
- 1a9a157: New stylesheet `noda-ui/tailwind.css` for apps that use Tailwind CSS v4: your own Tailwind makes the classes for the components and for your code, so any class on Noda tokens works, with any value and variant.
  
  `noda-ui/styles.css` stays for apps without Tailwind. It has only the classes the components use, so other classes do nothing there.
  
  **What to do in your projects**
  - If your app uses Tailwind, replace the import of `noda-ui/styles.css` with these lines in your main CSS file:
  
    ```css
    @import "tailwindcss";
    @import "noda-ui/tailwind.css";
    ```
  
  - If your app has pages on the default Tailwind scale (`p-4` is 16 px), keep `noda-ui/styles.css` and use `@import "tailwindcss" prefix(tw);`.
- eb67295: Easier to read text colors. In the dark theme links and status text are one step lighter: 8.9 : 1 or better on `bg-primary`. In the light theme `text-tertiary` and `text-link-muted` are darker: 5.3 : 1 on grey. Placeholders are dimmer than entered text in both themes and stay above 4.5 : 1, so an empty field no longer looks filled. New token `text-on-warning-strong` for text on `bg-status-warning-strong`; Badge and Notification use it.
- d6ba71b: Tooltip is placed the same way as Popover and the other overlays, and the package has two dependencies fewer. The look, the props and the glide between triggers stay the same.
  
  - The pointer can move onto the tooltip without closing it.
  - Tapping a button on a touch screen no longer opens its tooltip.
  - Clicking a button before its tooltip appears cancels the tooltip.
  - `TooltipProvider` takes `openDelay` and `closeDelay`; the undocumented `id` and `transition` props are gone.

### Patch Changes

- 37db772: The documentation for AI assistants has two more pages: which component to choose when several look alike (`llms/choosing.md`), and layout rules with numbers for spacing, alignment and corners (`llms/layout.md`).
- 7d7a42b: Rich Text Editor: the command menu stays next to the `/` while the page scrolls, opens upwards when there is no room below and closes on a press outside.
- 9c599f4: Gestures, tested with real touches:
  
  - Sheet: an interrupted swipe, for example by a call, no longer leaves the sheet halfway down. Dragging the handle up with a mouse makes a sheet with two heights taller; it used to go back at once.
  - Context Menu: press and hold opens the menu when the finger trembles a little.
  - List View: a row goes back when its drag is interrupted, instead of moving to where the finger was.
  - Image Viewer: on a phone, screen readers have the “Previous photo” and “Next photo” buttons.
- 1a9a157: Button and Toggle Button with an icon and a label: the padding on the icon side is 4 px smaller, as 0.6.0 announced. The classes for it were missing from `styles.css`, so apps still had the old padding.
- 05847ac: Passcode: a second wrong code typed right after the first one is cleared too, and the first digits of a new try are no longer lost.
- 7d7a42b: Calendar, Date Field and Time Field: no more hydration warnings in Next.js for two months side by side and for 12-hour time.
- 7d7a42b: Table and Data Grid: with `maxHeight`, the scrollbar in Firefox starts under the header, as in Chrome and Safari.
- 7d7a42b: Toast: a closed toast fades out and slides down instead of disappearing at once. The next one comes to the front right away; before, it could stay behind as an empty card. With reduced motion the toast only fades.
- 7d7a42b: Toast: toasts stay above a Tab Bar, a Bottom Action Bar or the footer of a Sheet or Drawer also when the bar moves without changing its size.
- 4acded6: The types no longer point to CSS files that are not in the package. Apps that check the types of their libraries (`skipLibCheck: false`) got an error for each of them.

## 0.6.0

### Minor Changes

- decdb08: Two new animated components. Gradient Background is a calm, slowly moving colour backdrop for hero sections and call-to-action blocks, with the Lagoon, Iris, Apricot and Floor palettes and `speed`, `intensity` and `fade`. Voice Orb is the face of a voice assistant: a sphere of dots that breathes, catches sound, turns into a spinning ring while thinking and ripples when it speaks, with `level`, `label` and `onPress`.
- c4daf20: Optical corrections: things that measured even now also look even.
  
  - Button, Toggle Button, Tabs, Chip and the chips of Prompt Suggestion: 4 px less padding on the icon side.
  - Trend Chip: the arrow side is tighter than the text side in every size; without the arrow both sides are equal.
  - FAB: an extended button gets 4 px more after the label.
  - Table and Data Grid: the selection checkbox sits in the middle of the row (it was 2 px high).
  - Avatar: initials of the sizes 56 and 72 are centred.
  - Badge: `soft` `accent` stays visible on a selected row and on a dark card.
  - Small text (9, 10 and 12 px) has a little more letter spacing.

### Patch Changes

- 0728462: Animated backgrounds go easier on weak phones. A new `quality` prop on every background (`auto` by default) starts lighter on devices with little memory, 2 or fewer cores or data saving on, and when frames slow down renders at a lower resolution, then at 30 frames per second. `low` starts there, `high` keeps full quality.
- d49cd64: Select, Combo Box, Cascader, Phone Field, Model Selector, Cell and Prompt Input: the caret turns over smoothly while the list is open. The new utility `caret-turn` does the same for a caret in your own button, such as the trigger of a Dropdown.
- de06546: Filter Bar: the caret of a filter turns over while its list is open, and the space after it is tighter.
- b7e6d6d: Kanban: the card count in a neutral column of the `tinted` board is darker in the light theme, so it meets the 4.5 : 1 contrast norm.
- b7e6d6d: Phone Field and Currency Select: flags are much lighter. No flag is over 20 KB now (Peru was 648 KB, the Dominican Republic 508 KB), and all of them together went from 4.4 MB to 0.8 MB. They look the same. The unpacked package is less than half its former size.

## 0.5.0

### Minor Changes

- 98d5723: Surfaces appear more calmly; leaving is as quick as before.
  
  - Modal, Alert Dialog, Sheet and Drawer open in 500 ms (was 200).
  - Popover and everything built on it (Menu, Dropdown, Select, Combo Box, pickers) opens in 300 ms (was 100).
  - Toast, Alert and Notification appear in 300 ms (was 200).
  - Tooltip opens, closes and glides in 200 ms (was 100).
  - Tooltip, Tree rows and the theme switch animate in production builds again: a minified duration (`.2s`) was read as 0.2 ms.
  - With reduced motion Sheet and Drawer fade in 100 ms (was 200).
  - `enter-rise` and `enter-pop` take their duration from `--enter-duration` when it is set.
- f3b989b: Spacing, alignment and corners agree with each other.
  
  - Segmented Control: a long label keeps its side padding when the control hugs its content. Segments stay equal.
  - Stepper: the label is centred on the indicator, and the line keeps 12 px from both ends.
  - List View: rows without a checkbox no longer have an empty 12 px column at the start, and the line under the pinned rows is as wide as the other lines.
  - Modal, Alert Dialog, Drawer and Sheet: 24 px between the header, the body and the footer (was 16).
  - Sheet: the close circle is 24 px from the edge, as the content is (was 8).
  - Responsive Dialog: new `size`; `sm` suits one field or a code.
  - Page Header: the back arrow lines up with the content below it.
  - Filter Bar: the search has the same corners as the buttons next to it.
  - Icon Button: on `ghost` the dot sits on the icon, not in the corner of the invisible square.
  - Corners inside a rounded surface follow it: options in Filter Bar and Cascader, buttons in Action Bar, the copy button in Code Block, the Model Selector field.
- 89f18e9: - List View: people can pin rows. `defaultPinnedKeys`, or `pinnedKeys` with `onPinnedChange`, adds a pin button to every row and a “Pinned” section at the top; on a touch screen press and hold does the same. The row flies to its new place.
  - New `PullToSearch`: a list with a search hidden above it. Pull down and a drop spreads into a search field; `/` and a button open it from the keyboard.
  - New `CollapsingHeader`: a large header, with or without a picture, that turns into a slim bar as the page scrolls. `header` collapses your own header, such as a Home Header.
  - Pull to Refresh: the list can be reached and scrolled from the keyboard, and with `aria-label` it is a named region.

### Patch Changes

- 13bd5cc: - Toast: toasts sit above the buttons in the footer of an open Sheet or Drawer, the filters of Filter Bar on a phone included, instead of covering them.
  - Sheet: two buttons in `Sheet.Footer` are 8 px apart; before, they touched.
- a72e56e: List View: a fast swipe over the rows scrolls the list and no longer pins the row under the finger.

## 0.4.0

### Minor Changes

- 861491e: Documentation for AI assistants ships in the package: `noda-ui/llms.txt` with the rules and an index, a file per component with its props, values and examples, lists of all icons and tokens, and `noda-ui/components.json` with the same data for tools. It is generated from the code, so it always matches the installed version.
- 7c8af26: Fixes found while building a complete app:
  
  - Modal, Sheet, Drawer, Alert Dialog, Command and Image Viewer cover a sticky Tab Bar, Bottom Action Bar and Payment Card Stack; before, those showed over the open window.
  - Toast: toasts sit above a Tab Bar or Bottom Action Bar at the bottom of the screen instead of covering it. New `bottomOffset` on `ToastRegion` for a bar of your own.
  - Scroll, App Layout: the focus ring appears only when the scrolling area itself has focus, not when a field inside it does.
  - Switch, Cell: the track of a switch that is off is `bg/strong`, so it stays visible on `bg/secondary`.
  - Charts: the hidden data table no longer makes the page scroll sideways.
  - Currency Exchange: balances show cents (“1,240.80”), and the details row is no longer a heading, so it cannot break the order of headings on your page.
  - Payment Card: the expiry label stays on one line, and is shorter in Russian.
  - Currency Select: built-in currencies are named in the app's language also when you pass only some of them.
  - Alert: a long description in size `sm` wraps instead of being cut off.
- ca93f1e: Home Header: the top of an app's home screen with profile, search and notifications, then the balance or any content of yours, on slow folds of coloured cloth. The colour can follow the balance or be your brand's, and the background can be your own.
  
  - `glass`: a translucent look for photos and animated backgrounds in Icon Button, Search Field, Segmented Control and Quick Actions.
  - Icon Button: `dot` marks that something new is waiting.
  - Segmented Control: the sliding thumb no longer covers the label it leaves.
  - Balance Card: with new data the sparkline bends into its new shape instead of jumping.
  - Drape: new `colors` flow in smoothly.
- 14d16cf: Locale Provider: every component now takes its built-in texts from it, about 100 components in all, and `noda-ui/locales/ru` has the Russian ones. Phone Field shows and sorts the countries in the app's language, Currency Select names the built-in currencies in it, and charts, file sizes and Number Value follow `locale`. Without the provider the texts stay English.
  
  - Counts in English now agree with the number: “1 review”, “1 source”, “1 person”.
  - Line, Area, Bar and Composed Chart, Scatter Chart Card: the value axis is wide enough when its last label has one digit more than the data (data up to 88M, axis up to 100M).
- f597be6: New components for the structure of a page:
  
  - Page Header: the title of a page with a back button, breadcrumbs, a description and actions, and room for tabs or filters below.
  - Section Header: the title of a part of the page with an action. `Section` adds the surface and names the region.
  - Description List: labels with their values for receipts, payment details and summaries. Rows can have a copy button.
  - Filter Bar: search, filters and the picked options in one row above a list or a table. On phones the filters move into a Sheet.

## 0.3.0

### Minor Changes

- a98cc5f: Backgrounds: five new shader backgrounds on `ShaderBackground`.
  
  - `Lacquer`: liquid ribbons of two colours over dark seams, with film grain; the pointer drags and twists the flow.
  - `Boreal`: soft, blurred bands of northern light over a dark sky, up to six layers, optional curtains, stars and grain; the pointer stirs and lights it.
  - `Strand`: a ribbon of up to 64 glowing lines that rolls and twists, broken up by film grain; the pointer parts or gathers the lines. Drawn as ink on a light background.
  - `Lumen`: a neon tube on an edge flickers on, runs across and pours coloured light over the content; a click ignites it again. Four directions, a mirrored second tube.
  - `Drape`: wide, soft folds of coloured cloth slowly settling, with an 8-colour gradient, rotation and pan.
  - New `useShaderPointer` hook: shared, eased pointer tracking for backgrounds.
- daaca5a: Balance Card: a large balance with a muted fraction, caption, trend, a sparkline that draws itself in and an eye button that hides the amount. Quick Actions: a row of equal action tiles or round buttons that squeeze on press.
- daaca5a: Checklist: a to-do list where a ticked item is struck through, holds for a moment and sinks below a Done divider while the other rows close the gap.
- daaca5a: Currency Exchange: pay and receive cards with a swap button, balance and Max, rate and fee details and a main button. Either amount can be typed; swapping turns the button over and the cards trade places. Amount Input gets `align="start"`.
- daaca5a: Currency Select: a compact currency pill with a flag or custom icon that opens a list of currencies. Also exports `CurrencyMark` and `commonCurrencies`.
- 146dc39: New Tab Bar component, and the tab bar leaves Navbar (breaking).
  
  `TabBar` is the mobile bottom navigation for 3–5 sections: a frosted bar with a border and a shadow that floats above the page, with 28 px icons over the labels. The page shows through it softly blurred; browsers without backdrop blur get a solid background. `showLabels={false}` shows icons only in a fully rounded bar.
  
  Migration:
  - `<Navbar variant="tab-bar">…</Navbar>` → `<TabBar>…</TabBar>`.
  - Import `TabBarItem` and its props from `TabBar` (still exported from `noda-ui`); `selectedIcon` is removed: the selected tab keeps its icon and gets a fill behind it, as in a segmented control.
  - `NavbarVariant` is now `'desktop' | 'mobile'`.
- 69fb59d: Floating TOC gets `align` (top, center or bottom of the edge) and `strategy` (`fixed` to the screen, or `absolute` to stay inside a box that scrolls on its own).
- 69fb59d: Glow Frame is redrawn as light from the edges: a bright edge, two inner layers that drift against each other (the wide one breathes), and a faint halo outside. `intensity` now sets how far the light reaches into the box (12, 24 or 40 px).
- daaca5a: List View: `onReorder` adds a grip to every row. Drag it to move the row (it lifts, the others make way, it settles with a spring), or press Alt + Up / Down.
- 739fb6c: Motion: new components and livelier interactions.
  
  - New: `AmountInput` (auto-fitting amount field with rolling digits), `Timer` (countdown), `ScrollProgress` (tick ruler), `SectionNav` (in-page contents with a sliding marker), `CursorFollow`, `TextLoop` with the `useLoop` hook, `GlowFrame` (spinning AI glow), `ThemeToggle` (sun to moon) and the `useThemeTransition` hook (circular theme reveal through View Transitions).
  - `Link`: `underline="animated"` draws the hover underline from left to right.
  - `Tabs`: in the underline variant the hover highlight slides from tab to tab.
  - `NumberValue`: `animated` rolls the digits to a new value.
  - `TextShimmer`: the highlight is narrower and brighter and stays on the label for the whole loop, so the animation is visible.
  - Everything respects `prefers-reduced-motion`.
- 3a165ac: Locale Provider: translates the texts that components bring along and sets the format of dates and numbers. Russian is in `noda-ui/locales/ru`; pass your own `messages` to change one text or add a language. Without the provider everything stays English. Calendar, Date Picker, Popover, Search Field and Transfer use it first.
- 739fb6c: Motion: feedback and loading.
  
  - New utilities in `styles.css`: `press-scale`, `enter-rise`, `enter-pop` (with reduced-motion fallbacks).
  - Button, Icon Button, Close Button, Fab, Toggle Button, Chip and Emoji Reaction Button squeeze slightly while pressed.
  - The pending spinner in Button and Icon Button pops in.
  - Alert, field errors (Helper Text) and new files in Upload rise in; a Notification count pops on change; Queue status icons pop when the status changes.
  - Under reduced motion Spinner and Skeleton pulse instead of standing still, so loading stays visible.
- 4b65129: Works in Next.js and other React Server Components apps, including `noda-ui/charts`, `noda-ui/map` and `noda-ui/editor`. Import components straight into a Server Component, dotted parts such as `Tabs.List` included; before, any import from the package failed the build. Plain helpers such as `formatPhone` and `toCsv` can be called on the server.
  
  Each component is now its own file in the package, so an app ships only the components it renders.
  
  Map renders on the server with markers inside, and Map and Phone Field no longer cause hydration errors.
- daaca5a: Page Dots: a row of page dots whose current pill pours into the next dot; tap, scrub or use the arrow keys. Carousel now uses it for its dots.
- daaca5a: Payment Card: a bank card with a masked number that drops in when revealed, a flip to the back with the CVV, a frozen state and a brand slot. Payment Card Stack fans several cards; swipe, tap or use the dots to bring the next one forward.
- 9f7842b: Review fixes and new interactions.
  
  - Agenda is more compact (40 px per hour, smaller header and day headers) and can add events: with `onEventCreate`, drag over empty time to draw one, click for a one-hour event, or press + in the header. The drag ghost now sits in its own column, and weekend shading fills the whole all-day row.
  - Link gets `hoverEffect="roll"`: the letters roll up one by one on hover.
  - Switch changes the colour of the knob and the track between off and on. Checkbox Button and Radio Button get a tinted fill when selected.
  - Drawer corners are capped at 32 px. The Popover and Popconfirm arrow joins the surface without a seam.
  - Stacked Toasts no longer clip shadows; the back ones are dimmed until the stack opens.
  - Avatar Group cuts a gap out of each avatar instead of drawing a ring, so the stack reads on any background.
  - Card media sits 8 px from the edges with all corners rounded. Chip with a remove button keeps its label centred.
  - Floating TOC shows reading progress through the active section. Theme Toggle plays a ring when pressed.
  - Phone Field flags load in any bundler, and the country list is never narrower than the field (`listWidth` widens it).
  - Bottom sheets (Responsive Dialog, Date Picker, Phone Field) open only on narrow touch screens; tablets and desktops keep the popover.
  - Color Area no longer crashes when `colorSpace` changes without new channels.
- cf72316: Review round: dark theme, live feedback and interaction fixes.
  
  - Floating surfaces (Modal, Sheet, Drawer, Popover, Menu, Toast, Fab, ActionBar) use `bg-overlay`, so they stand off the page in dark theme; popovers get a hairline in dark.
  - Table and DataGrid: header corners follow the card's curve, selected rows stay visible in dark theme and fade in.
  - Select: the list follows the field's radius with concentric options; the bright border shows only for keyboard focus (also in Cascader). Chart card period select no longer truncates.
  - Tree: rows expand and collapse with a height and opacity animation.
  - Resizable: `Panel` render children receive the live `size`.
  - HoloCard: new `HoloCard.Shader`, a live WebGL gradient of three `colors` with `stir`, `saturation`, `grain` and `speed`, bending toward the pointer.
  - Popover, Menu, Select lists and Modal now animate `scale` on enter and exit instead of snapping to 95 %.
  - Carousel: Previous works again after reaching the end when several slides fit in view.
  - PullToRefresh: also pulls with a mouse drag and a trackpad swipe (`desktop`), with a rubber-band curve and a pop when armed.
- 9f00bc4: Slider Field: `detents` draws notches across the field and snaps the value to them.
- 7c98120: Slider Field: a new field-sized slider with the label and value inside, an optional unit and ticks.
- 2e5da56: Charts, Map and Rich Text Editor move to their own import paths: `noda-ui/charts`, `noda-ui/map` and `noda-ui/editor`. Their libraries (`recharts`, `maplibre-gl`, Tiptap) are now optional peer dependencies: install them only if you use these parts. The main `noda-ui` entry is about 20 % smaller and no longer pulls in those libraries.
  
  To update, change the import path, for example `import { LineChart } from 'noda-ui/charts'`, and install the library you use.
  
  `styles.css` no longer includes classes used only by the documentation examples.
- d5eeebc: Backgrounds: shader backgrounds and the first one, Velour.
  
  - New `ShaderBackground`, the base of every Noda background: a WebGL canvas behind the content that renders at a capped pixel ratio, pauses off screen and in hidden tabs, holds a still frame under reduced motion and falls back to a CSS gradient. `SHADER_HEADER` and `SHADER_NOISE` give new backgrounds a common start.
  - New `Velour`: a soft, slowly folding gradient with satin streaks and optional film grain. 2–8 colours or a palette (`ember`, `dusk`, `lagoon`, `moss`, `graphite`), linear or radial, bands, softness, flow, scale, silk, contrast, saturation, grain; the pointer stirs the colours, a click twists them, and the colours bloom in on mount.
  - `HoloCard.Shader` now paints Velour (default `ember`, stir 0.55, saturation 0.8, no grain). It accepts 2–8 colours or a palette name and an `angle`.
  - `HoloCard.Shine` is now a soft white glare that only lightens: the card keeps its colours on hover (the rainbow tint is gone).
  - `HoloCard` layers follow its rounded corners while tilted, and `HoloCard.Inset` uses the card radius minus 8 px, so the hairline is concentric with the edge.
  - `HoloCard` tilt follows the pointer smoothly from the first move: it eases toward the pointer every frame instead of restarting a CSS transition, and measures from the card centre so the tilt no longer feeds back into itself.

### Patch Changes

- daaca5a: Agenda: a dragged event now lifts and is carried as a solid copy with the live time, leaves a dashed outline in its old slot and settles with a small overshoot on release.
- 1df5669: Boreal: stars are soft round points sized for the screen's pixel ratio instead of square pixels.
- d2777b0: Charts: turning `animate` on and off at runtime no longer breaks the chart (the reduced-motion check now runs on every render). Button Group: `className` also accepts a function of the render state, like other components.
- 9f7842b: Video Player and Audio Player leave out an empty `src` instead of passing `""`, so the browser no longer requests the page again.
- 0c51778: Tokens: synced with the Figma file.
  
  - Red is calmer in the dark theme: `--noda-red-400` is now `#e3636a` (was `#f64c5e`). It drives the danger text, icons, fills and borders in dark, and the inverse danger colours in light.
  - `--shape-drawer-container` is 32 px in the default, rounded and pill shape modes (was 36, 48 and 48), matching the Drawer's 32 px cap.
  - New tokens: `--border-color-overlay` (none in light, a hairline in dark, for floating surfaces), `--shape-card-media` (the inset photo inside a Card), `--shape-tab-bar-item` (a Tab Bar tab with labels) and `--radius-28`.
- 0499aad: Long texts, large amounts and narrow screens, plus accessibility fixes.
  
  - Modal, Alert Dialog, Popover, Popconfirm, Card: buttons that do not fit in a row wrap instead of leaving the window.
  - Charts: the value axis grows with its labels, so the minus of a large negative number is no longer cut off.
  - Balance Card, Currency Exchange: a long amount gets smaller instead of losing its last digits.
  - Button, Toggle Button, FAB, Button Group, Badge, Chip, Tag, Trend Chip, Select: a label that does not fit ends in an ellipsis; icons and the spinner stay in place.
  - Checkbox, Radio, Switch, Checkbox Button, Radio Button, Checklist, Accordion, Card, Timeline, Chat Message: a long word wraps inside the component. The line through a finished Checklist item covers every line of its title.
  - Item Card, List Item: the content at the end drops below the text when there is no room beside it. Cell Select no longer covers its label.
  - Stepper turns vertical, Pagination turns into "2 of 50" and Page Dots shows the dots around the current page when they do not fit. Input OTP, chart legends, Menu and the Agenda header fit a 320 px screen.
  - Helper Text: the icon keeps its size next to a long message. Avatar Group: a long counter grows into a pill.
  - Accessible names: Cell Switch with a label of several words, the value of Cascader, Hover Card, Context, Inline Citation, Context Menu and Chat Source popovers, the color value in Cell Color.
  - Contrast: captions in Contributions, Heatmap and Sankey cards, pending steps in Plan and Trace, Trend Chip in the dark theme.
  - Code Block no longer puts the programming language in the `lang` attribute; it is in `data-language`. Hidden chart tables name their first column, and decorative sparklines are not a keyboard stop.
- 739fb6c: Motion: controls. Tags pop in and squeeze when pressed; Number Stepper buttons, Radio Button cards and colour swatches respond to a press; Stepper indicators and connectors fade between statuses and the check or error mark pops in.
- 739fb6c: Motion: data and AI. Kpi values roll to new numbers and the progress bar eases; pressable Card and Item Card give a slight press; new chat messages rise in.
- 739fb6c: Motion: fields. Focus rings ease in on every text field, select and picker; a field that turns invalid shakes once; the Search Field clear button pops in; characters pop into Input OTP slots. All off under reduced motion.
- 739fb6c: Motion: navigation. The current-page fill in Pagination and the active underline in the desktop Navbar slide to the new item; Pagination items and Tab Bar items squeeze when pressed; the selected Tab Bar icon pops.
- 1040c38: Rich Text Editor: works in frameworks that render on the server (Next.js), where the editor is created after the first render.
- 2e5da56: Agenda, Map and Rich Text Editor: code split into smaller files (model, parts, markers, layers, controls, toolbar, menus, slash commands). No change to how they work or to their exports.
- 69fb59d: Switch in the off state no longer draws an outline around the track.
- 17977fc: Visual fixes in four components.
  
  - Tab Bar: the bar and the selected tab are fully rounded with labels too; icons are 24 px (were 28) and labels 10 px (were 14), so five tabs with long names fit on a phone.
  - Agenda: day view no longer repeats the date under the heading.
  - Phone Field: only the country list scrolls, inside the popover; the search field stays in place and the scrollbar no longer runs over the rounded corner.
  - Slider: at the minimum the fill no longer shows square corners behind the thumb.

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
