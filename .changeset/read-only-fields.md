---
'noda-ui': minor
---

Fields: `isReadOnly` now looks the same everywhere and differs from `isDisabled`: a quiet border, no fill, the value in its usual colour, and no carets, steppers, Clear or calendar button. Select, Cascader and Native Select got the prop. They stay focusable, and Select and Native Select are sent with the form. Checkbox, Radio, Switch and their card versions have the read-only look too.

Time Picker: a read-only field could still be changed from its popover, now it can't. Rich Text Editor hides the toolbar while it is read-only. Select and Input OTP: the value of a disabled field is grey, as in the other fields.
