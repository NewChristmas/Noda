# Noda UI

> An accessible React design system, built 1:1 from the Noda UI Figma file.

Noda UI is the Noda design system in code: **React + TypeScript + Tailwind CSS v4**, with keyboard and screen-reader behaviour from [React Aria](https://react-spectrum.adobe.com/react-aria/). Every component mirrors its Figma page — the same property names, tokens, states and documentation — so design and code stay one system.

## What's included

- **150 components** — buttons, forms, selection, date & time, color, navigation, overlays, data display, layout, charts and AI chat, with **930+ stories**.
- **Design tokens from Figma** — colors, spacing, radius, typography, elevation and motion, exported from the Figma variables. Light and dark themes, plus four shape modes (default, sharp, rounded, pill).
- **AI components** — chat messages, prompt input, chain of thought, tools, sources, terminal, test results and more, matched to [shadcn AI Elements](https://ui.shadcn.com/docs/ai-elements).
- **Charts** — line, area, bar, composed, pie, radar and radial charts on [Recharts](https://recharts.org), themed by tokens, with keyboard navigation.
- **Accessibility built in** — React Aria primitives, focus management, axe checks on every story, WCAG and APCA contrast on every docs page.
- **Documentation** — a Storybook page per component on the Figma documentation template: Specs, Guidelines and Accessibility.
- **Quality gates** — story tests with axe, Playwright visual regression in light and dark, type checks and CI on every push.

## Next steps

- [Installation](#installation) — add Noda UI to a React app.
- [Use a component](#use-a-component) — your first component in a few lines.
- [Theming](#theming) — themes, shape modes and tokens.
- [Development](#development) — run Storybook, tests and builds in this repository.

---

## Installation

### Requirements

- [React](https://react.dev) 18 or later
- [Tailwind CSS](https://tailwindcss.com) v4 is **not** required in your app: Noda ships its compiled CSS.
- The [Inter](https://fonts.google.com/specimen/Inter), [Google Sans Flex](https://fonts.google.com/specimen/Google+Sans+Flex) and [Google Sans Code](https://fonts.google.com/specimen/Google+Sans+Code) fonts, loaded by your app.

> [!NOTE]
> Noda UI is not on npm yet. Until it is, install it from a local build: run `npm run build && npm pack` in this repository and `npm install ./noda-ui-0.1.0.tgz` in your app.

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

`lucevias` is the Noda icon set ([luceviasicons.com](https://luceviasicons.com)). React Aria, Motion, Recharts and the other runtime libraries install with Noda.

### Import styles

Import the stylesheet once, at the root of your app:

```tsx
// main.tsx
import 'noda-ui/styles.css';
```

> [!WARNING]
> Import `noda-ui/styles.css` before your own styles, so your overrides win.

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

Props use the names from the Figma "Figma property → Code" tables (`Variant=primary, Size=md` → `variant="primary" size="md"`). Code may offer more than Figma, never less.

### Components with extra setup

| Component | Setup |
|---|---|
| `Map` | MapLibre GL: import `maplibre-gl/dist/maplibre-gl.css` and call `setWorkerUrl()` once (see the Map docs page). Light map: OpenFreeMap, dark map: CARTO Dark Matter — no API key. |
| `RichTextEditor` | Built on Tiptap; nothing extra to configure. |
| `CodeBlock`, `Markdown` | Shiki loads languages on demand; react-markdown + GFM. |
| Charts | Recharts; give the chart a sized parent. |

## Theming

| Attribute on `<html>` | Values |
|---|---|
| `data-theme` | `light` (default), `dark` |
| `data-shape` | `default`, `sharp`, `rounded`, `pill` |

Tokens live in [`src/styles/tokens.css`](src/styles/tokens.css), generated from the Figma variables by [`scripts/export-tokens.figma.js`](scripts/export-tokens.figma.js). In Tailwind classes they read like their Figma names:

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

Primitives (`--noda-blue-500` …) are internal, as in Figma — use semantic tokens. Tailwind's default palette, radii and type scale are switched off, so only Noda tokens exist.

## Development

```bash
npm install
npm run storybook
```

Storybook opens at <http://localhost:6006>, with **Theme** and **Shape** switches in the toolbar.

| Command | What it does |
|---|---|
| `npm run storybook` | Storybook dev server on port 6006 |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Story tests (every story renders and passes axe) and unit tests |
| `npm run build-storybook && npm run test:visual` | Playwright screenshots of every story, light and dark, against the baselines |
| `npm run build` | Library, types and `styles.css` in `dist/` |
| `npm run tokens:check` | Prints a Figma snippet that lists tokens that differ from Figma |
| `npx changeset` | Describe a change for the next release |

### Verify installation

1. `npm run typecheck` finishes with no errors.
2. `npm test` reports every test file passing.
3. `npm run build` writes `dist/index.js`, `dist/index.d.ts` and `dist/styles.css`.

### Contributing

Each component lives in `src/components/<Name>/` with `<Name>.tsx`, `<Name>.stories.tsx` and `<Name>.mdx`, and is exported from [`src/index.ts`](src/index.ts). The rules every component meets are in [ROADMAP.md](ROADMAP.md) (Definition of Done) and [`.claude/component-brief.md`](.claude/component-brief.md). Animations are designed in the Figma timeline first; code follows its timing and easing.

### Troubleshooting

**Components look unstyled.** Import `noda-ui/styles.css` once at the app root, and load the fonts.

**Colors or radii don't change.** `data-theme` and `data-shape` must be on `<html>` or an ancestor of the components — overlays render in a portal at the end of `<body>`.

**Tooltips throw "useContext must be used within GlobalTooltipProvider".** Wrap the app in `TooltipProvider`.

**The map is blank.** Call `setWorkerUrl()` and import the MapLibre stylesheet in your app (see the Map docs).

## What's next

- [ROADMAP.md](ROADMAP.md) — phases, status and what comes next.
- Storybook — every component with Specs, Guidelines and Accessibility.
- [Changesets](.changeset) — what changed in each release.

## Acknowledgements

Built with [React Aria](https://react-spectrum.adobe.com/react-aria/), [Tailwind CSS](https://tailwindcss.com), [Motion](https://motion.dev), [Recharts](https://recharts.org), [Tiptap](https://tiptap.dev), [MapLibre GL](https://maplibre.org), [Shiki](https://shiki.style), [react-markdown](https://github.com/remarkjs/react-markdown) and [Storybook](https://storybook.js.org). Tooltip motion from [Animate UI](https://animate-ui.com) (MIT + Commons Clause). AI components follow [shadcn AI Elements](https://ui.shadcn.com/docs/ai-elements). Icons: [lucevias](https://luceviasicons.com).

## License

[MIT](LICENSE)
