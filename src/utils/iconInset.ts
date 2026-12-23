/**
 * Optical padding of a control with a label and an icon: an icon is lighter than text and has empty space of its own,
 * so its side gets 4 px less. An icon without a label keeps the full padding. `data-icon` marks a wrapped icon.
 */
export const iconInset = {
  sm: 'has-[>:is(svg,[data-icon]):first-child:not(:last-child)]:ps-8 has-[>:is(svg,[data-icon]):last-child:not(:first-child)]:pe-8',
  md: 'has-[>:is(svg,[data-icon]):first-child:not(:last-child)]:ps-12 has-[>:is(svg,[data-icon]):last-child:not(:first-child)]:pe-12',
  lg: 'has-[>:is(svg,[data-icon]):first-child:not(:last-child)]:ps-16 has-[>:is(svg,[data-icon]):last-child:not(:first-child)]:pe-16',
};
