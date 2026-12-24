---
'noda-ui': patch
---

The types no longer point to CSS files that are not in the package. Apps that check the types of their libraries (`skipLibCheck: false`) got an error for each of them.
