---
'noda-ui': minor
---

Sankey Chart Card: flows and targets react to the pointer, not only sources, and the header shows the value of what is highlighted. A press keeps the highlight until the next press or Escape. `formatValue` writes these values, and `active` also takes the id of a target.

Chart Tooltip stands out from the chart: a lighter surface in the dark theme and a stronger shadow in both.

KPI, Balance Card and Sparkline draw smooth lines, and the area of a KPI fades to nothing at the bottom, as in Area Chart. In a row of KPI cards the trends stand on one line.

**What to do in your projects**
- If you use `onActiveChange` of Sankey Chart Card, expect the id of a target too.
- `defaultActive` of Sankey Chart Card now stays highlighted until a press or Escape, not until the first hover.
