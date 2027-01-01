---
"noda-ui": patch
---

Fields hold up with long texts, narrow screens and extreme values.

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
