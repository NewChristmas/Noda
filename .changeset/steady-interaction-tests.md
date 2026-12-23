---
---

Story tests run four files at a time, and the interaction tests of Modal, Alert Dialog, Command, Date Picker and Filter Bar wait for focus to return and for callbacks, so a busy machine no longer fails them. Only stories change; nothing ships.
