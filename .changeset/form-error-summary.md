---
'noda-ui': patch
---

Form: the error summary now lists every field. With a real click or Enter it showed only the last one. A line repeats the message of the field itself, a group of radios or checkboxes takes one line, and the link lands on Select, Date Picker and other composite fields too. Errors from the server (`validationErrors`) and `validationBehavior="aria"` get the summary as well, and resetting the form clears it. The submit button no longer needs a second click when a fixed error goes away and moves it from under the pointer.
