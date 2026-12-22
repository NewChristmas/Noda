import type { Dictionary } from './types';

/**
 * Every text the components bring along, in English. This is the list of messages: other languages follow its keys.
 * `common.*` holds words several components share; the rest is grouped by component.
 */
export const en = {
  'common.apply': 'Apply',
  'common.cancel': 'Cancel',
  'common.close': 'Close',
  'common.search': 'Search',

  'calendar.nextMonth': 'Next month',
  'calendar.previousMonth': 'Previous month',

  'datePicker.chooseDate': 'Choose date',
  'datePicker.period': 'Period',

  'searchField.clear': 'Clear search',

  'transfer.available': 'Available',
  'transfer.empty': 'No items',
  'transfer.emptySelected': 'Nothing selected yet',
  'transfer.moved': { one: '{count} item moved to {list}', other: '{count} items moved to {list}' },
  'transfer.moveTo': 'Move to {list}',
  'transfer.searchList': 'Search {list}',
  'transfer.selectAll': 'Select all {list}',
  'transfer.selected': 'Selected',
} as const satisfies Dictionary;
