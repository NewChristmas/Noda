---
"noda-ui": patch
---

Animated backgrounds go easier on weak phones. A new `quality` prop on every background (`auto` by default) starts lighter on devices with little memory, 2 or fewer cores or data saving on, and when frames slow down renders at a lower resolution, then at 30 frames per second. `low` starts there, `high` keeps full quality.
