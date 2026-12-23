## Rules

- Use only the components, props and values listed in these files. They are generated from the code of this version. If something is not listed, it does not exist: compose it from what is listed, or tell the person it is missing.
- Read a component's file before using it. It has the exact import, every prop with its values and default, examples that type-check, and when to use the component.
- The lists leave out what works everywhere: `className`, `style`, `ref`, `data-*` and `aria-*` attributes, and the less common focus, hover, key and pointer handlers of the underlying element.
- Components are built on React Aria. Use `onPress`, not `onClick`; `isDisabled`, `isRequired` and `isInvalid`, not `disabled`, `required` and `invalid`, unless the component's file lists those.
- Every interactive element needs a name: visible text, a `label`, or `aria-label` for icon-only buttons.
- Icons come from `lucevias` and only from there. Check the name in the list of icons. Buttons, fields, tabs and menus size their icons themselves; elsewhere pass `size={20}`.
- Don't rebuild what exists. Before writing a `div` with styles, look for a component in the list below.

## Set up

```bash
npm install noda-ui lucevias
```

```tsx
// Once, at the root of the app, before the app's own styles.
import 'noda-ui/styles.css';
import { ToastRegion, TooltipProvider } from 'noda-ui';

root.render(
  <TooltipProvider>
    <App />
    <ToastRegion />
  </TooltipProvider>,
);
```

- React 18 or later. The app loads the fonts Inter, Google Sans Flex and Google Sans Code.
- `ToastRegion` is needed only for `toast()`.
- Theme and shape are attributes of `<html>`: `data-theme="light"` or `"dark"`, `data-shape="default"`, `"sharp"`, `"rounded"` or `"pill"`. Don't restyle components for the dark theme: they switch by themselves.
- Charts are imported from `noda-ui/charts` and need `recharts`; `Map` from `noda-ui/map` needs `maplibre-gl`; `RichTextEditor` from `noda-ui/editor` needs `@tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-placeholder @tiptap/suggestion`.
- Built-in texts are English. For Russian, wrap the app in `<LocaleProvider locale="ru-RU" messages={ru}>` with `import { ru } from 'noda-ui/locales/ru'`.
- Next.js: components work in Server Components. Files with handlers, state or `toast()` start with `'use client'`.

## Style the app's own layout

- `styles.css` always contains the design tokens as CSS variables. Use them in the app's CSS: `background: var(--background-color-secondary)`, `border-radius: var(--radius-12)`. All names are in the list of tokens.
- `styles.css` is not a full utility framework: it has only the utility classes the components use themselves. The examples use classes such as `flex gap-12` for layout, where one unit is one pixel. A class that isn't in `styles.css` does nothing, so write app layout in the app's own CSS.
- No raw colors and no made-up tokens. `--noda-*` variables are internal.
