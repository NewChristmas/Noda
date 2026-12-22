---
"noda-ui": patch
---

Long texts, large amounts and narrow screens, plus accessibility fixes.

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
