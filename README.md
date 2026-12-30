<a href="https://nodaui.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/cover-dark.webp"><img alt="Noda UI: 200 components for React and Figma" src="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/cover-light.webp" width="1280"></picture></a>

# Noda UI

An accessible React design system. Every component is built 1:1 from the [Noda UI Figma file](https://www.figma.com/community/file/1292109151617581485/noda-ui), free on Figma Community, with the same names, tokens and states, so design and code stay one system.

**[Documentation](https://nodaui.com)** · **[Components](https://nodaui.com/docs/components)** · **[Installation](#installation)** · **[MCP server](#mcp-server)** · **[Figma](https://www.figma.com/community/file/1292109151617581485/noda-ui)** · **[Release notes](CHANGELOG.md)** · **[Icons](https://luceviasicons.com)**

```bash
npm install noda-ui lucevias
```

```tsx
import 'noda-ui/styles.css';
import { Button } from 'noda-ui';

<Button variant="primary">Save changes</Button>;
```

The full setup, with themes, Tailwind CSS and Next.js, is in [Installation](#installation).

## Components

<table>
<tr>
<td width="50%" valign="top">
<a href="https://nodaui.com/docs/components/balance-card"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/finance-dark.webp"><img alt="Balance card and a payment card" src="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/finance-light.webp" width="100%"></picture></a>
<br><b>Finance</b><br><a href="https://nodaui.com/docs/components/balance-card">Balance Card</a> · <a href="https://nodaui.com/docs/components/payment-card">Payment Card</a> · <a href="https://nodaui.com/docs/components/currency-exchange">Currency Exchange</a>
</td>
<td width="50%" valign="top">
<a href="https://nodaui.com/docs/components/area-chart"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/charts-dark.webp"><img alt="Area chart with a tooltip" src="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/charts-light.webp" width="100%"></picture></a>
<br><b>Charts</b><br><a href="https://nodaui.com/docs/components/area-chart">Area Chart</a> · <a href="https://nodaui.com/docs/components/bar-chart">Bar Chart</a> · <a href="https://nodaui.com/docs/components/heatmap-chart-card">Heatmap Chart Card</a>
</td>
</tr>
<tr></tr>
<tr>
<td width="50%" valign="top">
<a href="https://nodaui.com/docs/components/chat-message"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/ai-dark.webp"><img alt="Chat with a prompt input" src="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/ai-light.webp" width="100%"></picture></a>
<br><b>AI chat</b><br><a href="https://nodaui.com/docs/components/chat-message">Chat Message</a> · <a href="https://nodaui.com/docs/components/prompt-input">Prompt Input</a> · <a href="https://nodaui.com/docs/components/chain-of-thought">Chain of Thought</a>
</td>
<td width="50%" valign="top">
<a href="https://nodaui.com/docs/components/text-field"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/forms-dark.webp"><img alt="Form with a field, a slider, a stepper and a switch" src="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/forms-light.webp" width="100%"></picture></a>
<br><b>Forms</b><br><a href="https://nodaui.com/docs/components/text-field">Text Field</a> · <a href="https://nodaui.com/docs/components/slider-field">Slider Field</a> · <a href="https://nodaui.com/docs/components/upload">Upload</a>
</td>
</tr>
<tr></tr>
<tr>
<td width="50%" valign="top">
<a href="https://nodaui.com/docs/components/calendar"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/dates-dark.webp"><img alt="Calendar with a selected range" src="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/dates-light.webp" width="100%"></picture></a>
<br><b>Date and time</b><br><a href="https://nodaui.com/docs/components/calendar">Calendar</a> · <a href="https://nodaui.com/docs/components/date-picker">Date Picker</a> · <a href="https://nodaui.com/docs/components/agenda">Agenda</a>
</td>
<td width="50%" valign="top">
<a href="https://nodaui.com/docs/components/velour"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/backgrounds-dark.webp"><img alt="Four animated backgrounds" src="https://raw.githubusercontent.com/NewChristmas/Noda/main/.github/assets/backgrounds-light.webp" width="100%"></picture></a>
<br><b>Animated backgrounds</b><br><a href="https://nodaui.com/docs/components/velour">Velour</a> · <a href="https://nodaui.com/docs/components/lumen">Lumen</a> · <a href="https://nodaui.com/docs/components/strand">Strand</a> · <a href="https://nodaui.com/docs/components/boreal">Boreal</a>
</td>
</tr>
</table>

[See all components →](https://nodaui.com/docs/components)

## What's included

- **Light and dark themes, four shapes.** Two attributes on `<html>` switch the colors and the corners of the whole app. [Theming](#theming)
- **Tokens from Figma.** Colors, spacing, radius, type, elevation and motion are exported from the Figma variables. [Foundations](https://nodaui.com/docs/foundations/colors)
- **Accessibility.** Keyboard and screen-reader support, focus management, and WCAG and APCA contrast on every docs page.
- **Tested in three engines.** Every story is a test in Chromium, Safari and Firefox engines with accessibility checks, and every pull request compares its screenshots with the main branch.
- **Ready for Next.js.** Components work in Server Components. [Next.js setup](#nextjs)
- **MCP server for AI assistants.** Claude Code, Cursor and others search the components, props, icons and tokens of your version by themselves. [Connect it](#mcp-server)

Not sure which component to take? [Choosing a component](https://nodaui.com/docs/choosing) compares the similar ones.

## Installation

<!-- nodaui.com/docs/installation is made from this file: Installation, Use a component, Theming and Troubleshooting. -->

### Requirements

- [React](https://react.dev) 18 or later
- No CSS tooling is required in your app: Noda ships its compiled CSS. If you use Tailwind CSS, it has to be version 4.
- The [Inter](https://fonts.google.com/specimen/Inter), [Google Sans Flex](https://fonts.google.com/specimen/Google+Sans+Flex) and [Google Sans Code](https://fonts.google.com/specimen/Google+Sans+Code) fonts, loaded by your app.

### Install

```bash
npm install noda-ui lucevias
```

```bash
pnpm add noda-ui lucevias
```

```bash
bun add noda-ui lucevias
```

`lucevias` is the Noda icon set ([luceviasicons.com](https://luceviasicons.com)). Everything else Noda needs installs with it.

### Import styles

There are two stylesheets. Take one of them, not both:

| Your app | Import |
|---|---|
| Has its own CSS, without Tailwind | `noda-ui/styles.css` |
| Uses Tailwind CSS v4 | `noda-ui/tailwind.css` |

#### Without Tailwind

Import the stylesheet once, at the root of your app:

```tsx
// main.tsx
import 'noda-ui/styles.css';
```

> [!WARNING]
> Import `noda-ui/styles.css` before your own styles, so your overrides win.

This file styles the components and holds all tokens as CSS variables. It is not a set of utility classes for your own layout: it has only the classes the components use, so `gap-12` may work and `gap-13` does nothing. Write your layout in your own CSS with the tokens:

```css
.panel {
  padding: 16px;
  border-radius: var(--radius-12);
  background: var(--background-color-secondary);
}
```

#### With Tailwind

Import Noda in your main CSS file, after Tailwind:

```css
/* app.css */
@import "tailwindcss";
@import "noda-ui/tailwind.css";
```

Tailwind now makes the classes for the components and for your own code, so every class in the examples works, with any value and variant: `flex gap-12 md:p-24 bg-secondary rounded-12`. Classes follow the Noda tokens: one unit is one pixel (`p-16` is 16 px), and the default colors, radii and text sizes of Tailwind are replaced by Noda's. `dark:` follows `data-theme`. Your own `@theme` goes after these two lines and adds to the Noda one.

> [!WARNING]
> Don't use `noda-ui/styles.css` next to Tailwind with its default theme. Both define the size of one unit, so the components become four times larger.

Does your app already have pages on the default Tailwind scale, where `p-4` is 16 px? Keep `noda-ui/styles.css` and give your own classes a prefix, so the two don't meet:

```css
/* app.css, imported after noda-ui/styles.css */
@import "tailwindcss" prefix(tw);
```

Your classes are then written `tw:p-4`, and the components keep their size.

### Add the provider and modes

Wrap the app once in `TooltipProvider` (all tooltips share one popup that glides between triggers) and set the theme and shape on `<html>`:

```tsx
import { TooltipProvider } from 'noda-ui';

root.render(
  <TooltipProvider>
    <App />
  </TooltipProvider>,
);
```

```html
<html data-theme="light" data-shape="default">
```

### Set the language

Texts that components bring along (“Close”, “Next month”) are English. To change the language, wrap the app in `LocaleProvider`; it also sets how dates and numbers look. Russian is included, and you can pass your own messages:

```tsx
import { LocaleProvider } from 'noda-ui';
import { ru } from 'noda-ui/locales/ru';

<LocaleProvider locale="ru-RU" messages={ru}>
  <App />
</LocaleProvider>;
```

#### Leave out the languages you don't use

A few hidden texts for screen readers come from React Aria, in more than 30 languages, and an app loads all of them. If yours has two languages, keep those two:

```bash
npm install -D @react-aria/optimize-locales-plugin
```

```js
// vite.config.js
import optimizeLocales from '@react-aria/optimize-locales-plugin';

export default {
  plugins: [optimizeLocales.vite({ locales: ['en-US', 'ru-RU'] })],
};
```

```js
// next.config.mjs
import optimizeLocales from '@react-aria/optimize-locales-plugin';

const locales = ['en-US', 'ru-RU'];

export default {
  // Turbopack, the default since Next.js 16
  turbopack: optimizeLocales.turbopack({ locales }),
  // webpack
  webpack(config) {
    config.plugins.push(optimizeLocales.webpack({ locales }));
    return config;
  },
};
```

> [!WARNING]
> Always keep `en-US`: a visitor with any other language gets the English text, and without it the component throws an error.

### Next.js

Noda works in Server Components: import it into any page or layout, no `'use client'` needed.

```tsx
// app/layout.tsx
import 'noda-ui/styles.css';
import { TooltipProvider } from 'noda-ui';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-shape="default">
      <body>
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
```

- **Handlers and state** (`onPress`, `useState`, `toast()`) need a file that starts with `'use client'`, as in any React app with Server Components.
- **Bundling with webpack** (the default before Next.js 16): add the package to `optimizePackageImports`, or every page that uses Noda in a Server Component loads all of it. Turbopack needs no setting.

  ```js
  // next.config.mjs
  export default { experimental: { optimizePackageImports: ['noda-ui'] } };
  ```

- **`Agenda`** draws the current time, which differs between the server and the browser. Pass `now` from a Client Component to avoid a hydration warning.

## Use a component

```tsx
import { Button, TextField, Tooltip } from 'noda-ui';
import { PaperPlaneRight } from 'lucevias';

export function SendForm() {
  return (
    <form className="flex items-end gap-12">
      <TextField label="Recipient" description="Name or card number" isRequired />
      <Tooltip content="Send now">
        <Button variant="primary" size="md">
          <PaperPlaneRight />
          Send
        </Button>
      </Tooltip>
    </form>
  );
}
```

The layout classes in the examples (`flex items-end gap-12`) need the [Tailwind setup](#with-tailwind). Without it, write the same layout in your own CSS.

Props use the names from the Figma "Figma property → Code" tables (`Variant=primary, Size=md` → `variant="primary" size="md"`). Code may offer more than Figma, never less.

### Ready-made screens

Sign-in, settings, budgets and other [screens](https://nodaui.com/docs/components) are made of Noda components. One command puts the code of a screen into your project, and from there it is yours to change:

```bash
npx noda-ui add appearance
```

The screens go to `src/screens` (`--dir` picks another folder), together with `parts.tsx`, which they share. Files you already have stay as they are; `--overwrite` replaces them. Without a name, the command lists the screens. The layout needs the [Tailwind setup](#with-tailwind). The code comes from this repository on GitHub, from the version of `noda-ui` you use.

### MCP server

Noda has its own [MCP](https://modelcontextprotocol.io) server. With it, an AI assistant such as Claude Code, Cursor or GitHub Copilot looks things up in Noda while it writes your UI, so it takes components, props and icons that exist instead of guessing.

**Connect it.** In Claude Code, run this in your project:

```bash
claude mcp add noda -- npx -y noda-ui mcp
```

In Cursor (`.cursor/mcp.json`) and other assistants with an `mcpServers` setting:

```json
{
  "mcpServers": {
    "noda": { "command": "npx", "args": ["-y", "noda-ui", "mcp"] }
  }
}
```

In VS Code (`.vscode/mcp.json`):

```json
{
  "servers": {
    "noda": { "command": "npx", "args": ["-y", "noda-ui", "mcp"] }
  }
}
```

**Ask as usual.** The assistant picks the tool by itself:

- “Build a settings page with Noda: profile, notifications, theme.”
- “Which Noda component should confirm deleting an account?”
- “Replace this table with the Noda Data Grid and make the rows sortable.”

**What the assistant can do with it**

| Tool | What it gives |
|---|---|
| `search_components` | Components by name or by task: “confirm deleting” finds Alert Dialog |
| `get_component` | One component in full: import, props with values and defaults, examples, when to use it, accessibility |
| `search_icons` | Icon names, also by everyday words: “search” finds `MagnifyingGlass` |
| `get_guide` | Setup, choosing between similar components, layout, patterns, and all design tokens |

**Good to know**

- The server comes with `noda-ui` from version 0.10.0 and needs Node.js 20 or later.
- Its answers are generated from the code of the version in your project. After an update of `noda-ui`, restart the assistant.
- It runs on your computer and only reads the files of the package: it sends nothing anywhere and doesn't change your project.

### Docs for AI assistants without MCP

The same documentation is in the package as files. Point the assistant to it once, in `AGENTS.md`, `CLAUDE.md` or your editor's rules file:

```md
The UI is built with noda-ui. Before writing UI code, read
node_modules/noda-ui/dist/llms.txt, then the file of every
component you use. Don't use components, props or icons
that are not listed there.
```

For an assistant without access to your files, give it the link [nodaui.com/llms.txt](https://nodaui.com/llms.txt). Tools can read the same data from `noda-ui/components.json`.

### Charts, map and editor

Charts, the map and the rich text editor sit on large libraries, so they have their own import paths. Install the library only for the parts you use; an app that never imports them doesn't load them.

| Import from | Components | Also install |
|---|---|---|
| `noda-ui/charts` | `LineChart`, `AreaChart`, `BarChart`, `ComposedChart`, `PieChart`, `RadarChart`, `RadialChart`, `ChartCard` and the chart cards | `recharts` |
| `noda-ui/map` | `Map` with its markers, layers and controls | `maplibre-gl` |
| `noda-ui/editor` | `RichTextEditor` | `@tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-placeholder @tiptap/suggestion` |

```tsx
import { LineChart } from 'noda-ui/charts';
import { Map } from 'noda-ui/map';
import { RichTextEditor } from 'noda-ui/editor';
```

### Components with extra setup

| Component | Setup |
|---|---|
| `Map` | Import the map engine's stylesheet (`maplibre-gl/dist/maplibre-gl.css`) and call `setWorkerUrl()` once (see the Map docs page). No API key needed. |
| `RichTextEditor` | Nothing extra to configure. |
| `CodeBlock`, `Markdown` | Languages load on demand. |
| Charts | Give the chart a sized parent. |

## Theming

| Attribute on `<html>` | Values |
|---|---|
| `data-theme` | `light` (default), `dark` |
| `data-shape` | `default`, `sharp`, `rounded`, `pill` |

`data-theme="dark"` and any `data-shape` also work on a single element and everything inside it. Overlays render in a portal at the end of `<body>`, so for the whole app set them on `<html>`.

Tokens live in [`src/styles/tokens.css`](src/styles/tokens.css), generated from the Figma variables by [`scripts/export-tokens.figma.js`](scripts/export-tokens.figma.js). In utility classes they read like their Figma names:

| Figma | Code |
|---|---|
| `bg/status/info-subtle` | `bg-status-info-subtle` |
| `text/secondary` | `text-secondary` |
| `border/focus` | `border-focus` |
| `icon/tertiary` | `text-icon-tertiary` |
| `spacing/16` | `p-16`, `gap-16` (1 unit = 1 px) |
| `radius/12` | `rounded-12` |
| `Paragraph/P2 · Medium` | `text-p2 font-medium` |
| `Elevation/Level 2` | `shadow-2` |
| `easing/standard`, `duration/fast` | `ease-standard`, `duration-(--duration-fast)` |
| shape `button/container` | `rounded-(--shape-button-container)` |

Primitives (`--noda-blue-500` …) are internal, as in Figma — use semantic tokens.

## Troubleshooting

**Components look unstyled.** Import `noda-ui/styles.css` (or `noda-ui/tailwind.css` with Tailwind) once at the app root, and load the fonts.

**Some classes do nothing.** `noda-ui/styles.css` has only the classes the components use. For your own layout, follow [With Tailwind](#with-tailwind) or write your own CSS.

**Components are huge.** The app loads `noda-ui/styles.css` together with Tailwind's default theme. See [With Tailwind](#with-tailwind).

**Colors or radii don't change.** `data-theme` and `data-shape` must be on `<html>` or an ancestor of the components — overlays render in a portal at the end of `<body>`.

**Tooltips throw "Tooltip needs a TooltipProvider".** Wrap the app in `TooltipProvider`.

**The map is blank.** Call `setWorkerUrl()` and import the map engine's stylesheet in your app (see the Map docs).

## Development

```bash
npm install
npm run storybook
```

This runs the documentation locally at <http://localhost:6006> while you work on components; the toolbar switches **Theme** and **Shape**. The documentation of the latest release is at [nodaui.com](https://nodaui.com). The Storybook of `main` is at [newchristmas.github.io/Noda](https://newchristmas.github.io/Noda/).

| Command | What it does |
|---|---|
| `npm run storybook` | Docs dev server on port 6006 |
| `npm run typecheck` | TypeScript, no emit |
| `npm run check` | Lint and formatting check (Biome), as in CI |
| `npm test` | Story tests (every story renders and passes the automated accessibility checks) and unit tests |
| `npm run test:dark` | The same story tests in the dark theme |
| `npm run build-storybook && npm run test:visual` | Screenshots of every story, light and dark, compared with the ones recorded on your machine. The first run records them; add `-- -u` to record again |
| `npm run build` | Library, types, `styles.css`, `tailwind.css`, the documentation for AI assistants and the MCP server in `dist/` |
| `npm run tokens:check` | Prints a Figma snippet that lists tokens that differ from Figma |
| `npx changeset` | Describe a change for the next release |

### Verify installation

1. `npm run typecheck` finishes with no errors.
2. `npm test` reports every test file passing.
3. `npm run build` writes `dist/index.js`, `dist/index.d.ts`, `dist/styles.css` and `dist/tailwind.css`.

### Contributing

Each component lives in `src/components/<Name>/` with `<Name>.tsx`, `<Name>.stories.tsx` and `<Name>.mdx`, and is exported from [`src/index.ts`](src/index.ts). How the code is organised and the rules every change follows are in [CONTRIBUTING.md](CONTRIBUTING.md). Animations are designed in the Figma timeline first; code follows its timing and easing.

## What's next

- [Documentation](https://nodaui.com) — every component with live examples, Specs, Guidelines and Accessibility.
- [CONTRIBUTING.md](CONTRIBUTING.md) — how the code is organised and how to make a change.
- [Release notes](CHANGELOG.md) — what changed in each release.

## License

[MIT](LICENSE)
