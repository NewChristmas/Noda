---
'noda-ui': minor
---

Charts and chart cards fit a phone screen.

- Chart Card: with little room the period goes under the headline, and a long headline wraps instead of being cut. Tiles go two in a row, and their labels wrap.
- Bar Chart and Composed Chart: bars get thinner when the chart is narrow, so neighbouring categories no longer merge.
- Line, Area, Bar and Composed Chart leave out axis labels evenly (every second, every third) when they do not fit.
- Radar Chart gets smaller when its labels need the room at the sides.
- Sankey Chart Card: the labels keep their width and the flows between them shrink.
- Contributions Card: a year that is wider than the card scrolls and opens on the latest weeks.
- Heatmap Chart Card hides every other column label when they would touch.
- Most Active Days Card: the rings shrink with the card, and the month switcher goes under the headline.
- KPI Group turns vertical when its KPIs have less than 144 px each.
- `Chart` has `onResize`, called with the width of the plot.
