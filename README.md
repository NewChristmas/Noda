# Noda UI

The Noda UI design system in code: React + TypeScript + Tailwind CSS v4, with accessibility from react-aria-components.
Source of truth: the Noda UI Figma file.

## Run

```bash
npm install
npm run storybook   # http://localhost:6006, Theme and Shape switches in the toolbar
npm run typecheck
npm test            # story tests: each story renders and passes axe
npm run build-storybook && npm run test:visual   # screenshots of every story, light and dark, vs baselines (-- -u to update)
npm run build       # library + types + styles.css in dist/
npx changeset       # describe a change for the next release
```

## Install in an app

```bash
npm i noda-ui
```

```tsx
import 'noda-ui/styles.css';
import { TooltipProvider } from 'noda-ui';
// <TooltipProvider> at the app root; <html data-theme="light" data-shape="default">
```

Set `data-theme` and `data-shape` on `<html>` (see Tokens) and load the Inter and Google Sans Flex fonts yourself.

## Tokens

`src/styles/tokens.css` is generated from the Figma variables by `scripts/export-tokens.figma.js`
(run it in the Figma file with the Figma MCP `use_figma` tool and overwrite the file with its output).

To check that the file still matches Figma, run `npm run tokens:check`: it prints a snippet to run in the Figma file
the same way, which returns the lines that differ. Figma's Variables REST API needs an Enterprise plan, so this check
cannot run in CI on the current Pro plan.

| Figma | Code |
|---|---|
| `bg/status/info-subtle` | `bg-status-info-subtle` |
| `text/secondary` | `text-secondary` |
| `border/focus` | `border-focus` |
| `icon/tertiary` | `text-icon-tertiary` |
| `accent/blue/500` | `bg-accent-blue-500` |
| `spacing/16` | `p-16`, `gap-16` (1 unit = 1px) |
| `radius/12` | `rounded-12` |
| `Paragraph/P2 · Medium` | `text-p2 font-medium` |
| `Header/H1` | `font-heading text-h1` |
| `Elevation/Level 2` | `shadow-2` |
| `easing/standard`, `duration/fast` | `ease-standard`, `duration-(--duration-fast)` |
| `shape` collection, e.g. `button/container` | `rounded-(--shape-button-container)` |

Primitives (`--noda-blue-500` …) are internal, like in Figma: use semantic tokens.
Tailwind's default palette, radii and type scale are switched off, so only Noda tokens exist.

Modes are set with attributes on any ancestor, usually `<html>`:

```html
<html data-theme="dark" data-shape="rounded">
```

`data-theme`: `light` (default) or `dark`. `data-shape`: `default`, `sharp`, `rounded`, `pill`.

Fonts are not bundled: load Inter and Google Sans Flex in the app (see `.storybook/preview-head.html`).

Wrap the app once in `<TooltipProvider>`: all tooltips inside share one popup that glides between triggers
(built on the Animate UI tooltip primitive, `@animate-ui/react`; its license is MIT + Commons Clause).

## Icons

Icons come from [`lucevias`](https://luceviasicons.com), the design system’s icon set.

```bash
npm i lucevias
```

```tsx
import { MagnifyingGlass } from 'lucevias';

<IconButton aria-label="Search" icon={<MagnifyingGlass />} />
```

Regular is the default weight. The size follows the component, so don't pass `size`.

## Components

One folder per component in `src/components`, named like the Figma page; props mirror Figma variant properties
(`Variant=primary, Size=md` → `variant="primary" size="md"`). Exports in `src/index.ts`.
