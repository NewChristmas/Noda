---
'noda-ui': patch
---

Transfer and Model Selector fit a phone screen.

- Transfer: with less than 176 px per list the lists go one under the other, with the move buttons between them pointing down and up. To keep two lists narrower than that side by side, add `[&_section]:min-w-0!`.
- Model Selector: in a narrow box the word "Effort" goes away, and with a long model name the row wraps, so Send stays inside the box.
