---
"noda-ui": patch
---

Video Player and Audio Player leave out an empty `src` instead of passing `""`, so the browser no longer requests the page again.
