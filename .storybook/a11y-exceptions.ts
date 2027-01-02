/**
 * Findings of the axe check that are not defects, by component and with the reason. The check skips only these rules
 * for only these components: anything else fails `npm test`.
 * Fix a real violation in the component. Add a line here only when the rule is wrong about it, and say why.
 */
export const exceptions: Record<string, string[]> = {
  // Disabled controls have no contrast requirement (WCAG 1.4.3), but axe cannot tell that this text belongs to one.
  'color-color-slider': ['color-contrast'],
  'data-display-item-card': ['color-contrast'],
  'forms-cell': ['color-contrast'],
  'forms-input-group': ['color-contrast'],
  'forms-slider': ['color-contrast'],
  'forms-text-area': ['color-contrast'],
  'forms-upload': ['color-contrast'],
  // Hovering a series dims the others on purpose; they return to full strength when the pointer leaves.
  'charts-sankey-chart-card': ['color-contrast'],
  'charts-scatter-chart-card': ['color-contrast'],
  // Decorative copies of the label in the fill layer: hidden from screen readers, clipped until the fill reaches them.
  'animation-pressable-feedback': ['color-contrast', 'label-content-name-mismatch'],
  // The extra "visible text" is an emoji, or initials in a decorative circle; the name says the same in words.
  'ai-chat-source': ['label-content-name-mismatch'],
  'ai-inline-citation': ['label-content-name-mismatch'],
  'ai-bubble': ['label-content-name-mismatch'],
  'finance-currency-select': ['label-content-name-mismatch'],
  'selection-inline-select': ['label-content-name-mismatch'],
  // The name reads "9:00 AM to 10:00 AM", the tile has a dash.
  'date-time-agenda': ['label-content-name-mismatch'],
  // The name has the whole date, “Friday, March 13, 2026”, the pill a short “Fri 13”. The detail under it is the description.
  'date-time-date-strip': ['label-content-name-mismatch'],
  // The label inside the field and the value are both in the name, in React Aria's order: value first.
  'selection-select': ['label-content-name-mismatch'],
  // React Aria points a tab at its panel even when the app shows the content without a `TabPanel`.
  'navigation-tabs': ['aria-valid-attr-value'],
  'selection-emoji-picker': ['aria-valid-attr-value'],
  // Focus stays in the search field above the list, and the arrow keys scroll it from there.
  'overlays-command': ['scrollable-region-focusable'],
  'forms-phone-field': ['scrollable-region-focusable'],
  // The same for the command menu: the focus stays in the text. The contrast is about disabled text, as above.
  'forms-rich-text-editor': ['scrollable-region-focusable', 'color-contrast'],
  // React Aria announces a pending button by pointing a live region at its spinner. The region outlives the spinner by a
  // few seconds, so after a quick answer axe finds one that points at nothing.
  'patterns-10-error-pages': ['role-img-alt'],
  'patterns-11-budgets-and-bills': ['role-img-alt'],
  'patterns-12-shared-money': ['role-img-alt'],
  'patterns-13-account-states': ['role-img-alt'],
  'patterns-14-requests-and-sheets': ['role-img-alt'],
};
