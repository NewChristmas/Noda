import { addons } from 'storybook/manager-api';
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events';
import { dark, light } from './theme';

addons.setConfig({
  theme: light,
  // One sidebar entry per page: stories still render inside the docs pages, in tests and by direct link.
  sidebar: { filters: { patterns: (item) => item.type !== 'story' } },
});

// The shell follows the Theme toolbar switch, so the sidebar and the page are never in two different themes.
addons.register('noda/theme', (api) => {
  const apply = ({ globals }: { globals?: { theme?: string } }) =>
    api.setOptions({ theme: globals?.theme === 'dark' ? dark : light });
  api.on(SET_GLOBALS, apply);
  api.on(GLOBALS_UPDATED, apply);
});
