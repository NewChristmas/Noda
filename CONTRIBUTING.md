# Contributing to Noda UI

This guide explains how the code is organised and the rules every change follows, so you can find your way around and make a change that fits in.

- [Quick start](#quick-start)
- [Project layout](#project-layout)
- [Anatomy of a component](#anatomy-of-a-component)
- [Styling](#styling)
- [Accessibility](#accessibility)
- [Motion](#motion)
- [Tests](#tests)
- [Code style](#code-style)
- [Before you push](#before-you-push)
- [Releases](#releases)

## Quick start

```bash
npm install
npm run storybook   # docs and every component at http://localhost:6006
```

Edit a component in `src/components/<Name>/`; Storybook reloads as you save.

## Project layout

| Path | What lives there |
|---|---|
| `src/components/<Name>/` | One folder per component: code, stories, docs page. |
| `src/index.ts` | The public API (`noda-ui`). Anything not exported here or in the entries below is internal. |
| `src/charts.ts`, `src/map.ts`, `src/editor.ts` | Separate entries `noda-ui/charts`, `noda-ui/map`, `noda-ui/editor` for parts built on large libraries. A new chart goes in `charts.ts`, not `index.ts`. |
| `src/styles/noda.css` | Tokens import, base styles and shared utilities (`focus-ring`, `state-hover`, `press-scale`, `enter-rise`, `enter-pop`, `forced-edge`). |
| `src/styles/index.css`, `library.css` | Tailwind entry points: `index.css` for Storybook and the docs site (scans stories too), `library.css` for the npm build (components only). `scripts/tailwind-entry.mjs` makes `dist/tailwind.css`, for apps with their own Tailwind, from `noda.css`, `tokens.css` and the components' CSS, and checks that both files give the components the same classes. |
| `src/styles/tokens.css` | Design tokens. **Generated** from the Figma variables by `scripts/export-tokens.figma.js`: never edit it by hand. |
| `src/locales/` | Built-in texts of the components: `en.ts` is the source, one file per other language. |
| `src/utils/` | Small helpers shared by components, such as `cx()`. |
| `src/foundations/` | Docs pages for colors, type, spacing, layout, shape, elevation and motion. nodaui.com shows them too: a new page appears there by itself. |
| `src/ChoosingComponent.mdx` | Which component to take when several look alike. Add a row when a new component has a close neighbour. |
| `.storybook/` | Storybook config and the docs blocks (`Hero`, `Anatomy`, `TokenTable`…). |
| `scripts/ai-docs.mjs` | Writes the documentation for AI assistants (`llms.txt`, a file per component, `components.json`) into `dist/`. |
| `scripts/mcp/`, `scripts/mcp.mjs` | The MCP server (`npx noda-ui mcp`) that searches this documentation, and its build into `dist/mcp.js`. |
| `package-tests/` | Two small apps that install the built package: without a framework and on Next.js. |
| `visual/` | Screenshot tests of every story, light and dark. The screenshots themselves are not committed. |
| `.changeset/` | One note per change, collected into the release notes. |

## Anatomy of a component

Every component folder has the same four files:

```
src/components/Button/
├── Button.tsx          # the component
├── Button.stories.tsx  # examples, also the tests
├── Button.edge.stories.tsx  # edge cases: hidden from the docs, checked by the tests
└── Button.mdx          # the docs page: Specs, Guidelines, Accessibility
```

A component file reads top to bottom in this order:

1. **Imports.** React, React Aria, icons from `lucevias`, then other Noda components. Give an icon its `weight` as a plain string (`<X weight="light" />`): the build reads it and ships only the weights the components draw.
2. **Types.** `export type <Name>Variant`, `<Name>Size`, then `export interface <Name>Props`.
3. **Style maps.** Plain objects from a prop value to classes, such as `const variants: Record<ButtonVariant, string>`.
4. **The component.** `export function <Name>(…)`, with defaults set in the parameter list.

```tsx
export type TagSize = 'sm' | 'md';

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma "Size". */
  size?: TagSize;
}

const sizes: Record<TagSize, string> = {
  sm: 'h-20 px-4 text-c2',
  md: 'h-24 px-8 text-c1',
};

export function Tag({ size = 'md', className, ...props }: TagProps) {
  return <span {...props} className={cx('inline-flex items-center rounded-full', sizes[size], className)} />;
}
```

Rules:

- **Props mirror Figma.** Use the Figma property name in camelCase and say where it comes from in the JSDoc: `/** Figma "Full width": stretch to the container. */`. The JSDoc becomes the description in the docs Props table.
- **Build on React Aria.** Interactive parts use `react-aria-components` (`Button`, `ListBox`, `Dialog`…), which bring keyboard, focus and screen-reader behaviour. Don't hand-roll `onClick` on a `div`.
- **Compound components** use `Object.assign`: `export const Map = Object.assign(MapRoot, { Marker, Popup })`, so `<Map.Marker>` works.
- **Export from `src/index.ts`** (or `charts.ts`, `map.ts`, `editor.ts` for those parts). Export the component, its props type and its public union types. Keep helpers internal.
- **Heavy libraries stay out of the main entry.** A component that needs a large library goes into its own entry, and the library becomes an optional peer dependency.
- **Components also run on the server (Next.js).** Don't read `window` or `document` while rendering; use an effect, or `useSyncExternalStore` with a server value. A component that places its own parts checks them with `isPart` from `src/utils/isPart.ts`, not `child.type ===`. The build adds `'use client'`, so don't write it in the source.
- **No text in the component.** A built-in text or `aria-label` is a message: add it to `src/locales/en.ts` and every other language, then `const t = useMessages()` and `t('calendar.nextMonth')`. A prop still wins: `label ?? t('…')`. Don't glue sentences from pieces; use `{name}` placeholders, and plural forms for `{count}`.
- **One file is one idea.** When a file grows past about 300 lines, move a sub-part or a hook into its own file in the same folder.

### Documentation for AI assistants

`npm run build` writes `dist/llms.txt`, `dist/llms/*.md` and `dist/components.json`. Nothing there is edited by hand: props and defaults come from the types, descriptions from the JSDoc, examples from the stories and advice from the docs page. So a good JSDoc line on every prop pays off twice. A story becomes an example when it uses only public exports and type-checks on its own. General rules for assistants are in `scripts/ai-docs/guide.md`.

The MCP server reads the same files, so a new component is in it without any work. After a build, `npx @modelcontextprotocol/inspector node dist/mcp.js mcp` opens a page where you can call its tools. When people call an icon by a word that is not in its name, add the word to `iconNames` in `scripts/mcp/docs.mjs`.

## Styling

- **Tailwind v4, where one unit is one pixel:** `p-16` is 16 px, `gap-8` is 8 px.
- **Tokens only.** Colors, radii, shadows, durations and easings come from tokens: `bg-accent`, `text-secondary`, `rounded-(--shape-button-container)`, `duration-(--duration-fast)`. No raw hex values, no arbitrary pixel radii. The token names are listed on the Foundations pages.
- **Join classes with `cx()`**, from `src/utils/cx.ts`. It skips `false`, `null`, `undefined` and empty strings:

  ```tsx
  className={cx('flex gap-8', isActive && 'bg-accent-muted', className)}
  ```

- **React Aria render props.** When `className` can be a function, wrap it with `composeRenderProps`:

  ```tsx
  className={composeRenderProps(className, (cn) => cx('base classes', variants[variant], cn))}
  ```

- **State styles use data attributes** that React Aria sets: `data-hovered:`, `data-pressed:`, `data-selected:`, `data-disabled:`, `data-focus-visible:focus-ring`.
- **Start and end, not left and right.** New code names sides by the reading direction, so a right-to-left language later won't need a rewrite. Right-to-left itself is not supported before 1.0, and older code still has left and right: change it only in lines you edit anyway.

  | Instead of | Write |
  |---|---|
  | `ml-8`, `mr-8`, `pl-8`, `pr-8` | `ms-8`, `me-8`, `ps-8`, `pe-8` |
  | `left-0`, `right-0` | `inset-s-0`, `inset-e-0` (`start-0` and `end-0` in older code are the same) |
  | `text-left`, `text-right` | `text-start`, `text-end` |
  | `border-l`, `border-r` | `border-s`, `border-e` |
  | `rounded-l-8`, `rounded-r-8` | `rounded-s-8`, `rounded-e-8` |

  Left and right stay where the side is physical: a position measured from the pointer or a swipe, a chart axis, `left-1/2 -translate-x-1/2` for centering.
- **Icons and buttons inside a field** are equally far from the three sides they touch. An icon stands 8, 10 or 14 px from the sides in sm, md and lg, a button 4 px. Take `fieldSizes` with its `edge`, and `fieldButton` for the button, from `src/components/Input/Input.tsx`: they hold these numbers.
- **Icons and buttons inside a field** are equally far from the three sides they touch. An icon stands 8, 10 or 14 px from the sides in sm, md and lg, a button 4 px. Take `fieldSizes` with its `edge`, and `fieldButton` for the button, from `src/components/Input/Input.tsx`: they hold these numbers.
- **Layers have names.** What covers what on a page is one scale in `src/styles/noda.css`. A number (`z-1` to `z-9`) is only for the order of the parts inside one component, so nothing inside a component can cover a bar or a dialog. `npm test` fails on `z-10` and above.

  | Class | For | Value |
  |---|---|---|
  | `z-sticky` | Bars that stay while the page scrolls: Navbar, Tab Bar, Bottom Action Bar | 10 |
  | `z-floating` | What hangs over the page and its bars: Floating TOC, the skip link | 20 |
  | `z-dialog` | Modal, Sheet, Drawer, Image Viewer | 100 |
  | `z-popup` | A menu at the text cursor, also over a dialog | 200 |
  | `z-toast` | Toasts, seen over a dialog too | 1000 |

  Popovers, menus and tooltips built on React Aria get 100000 from it: don't set a layer on them. An overlay that is not built on it also needs `data-react-aria-top-layer`: without it an open dialog makes everything outside itself inert. A component whose parts go under its content (`-z-1`) also gets `isolate`.
- **Themes and shapes** come from `data-theme` and `data-shape` on an ancestor. Components never read the theme in JavaScript.
- **Dark theme:** floating surfaces (modal, sheet, popover, toast) use `bg-overlay`, not `bg-primary`. A popup has no border or hairline in either theme: the fill and the shadow set it apart. Selected states use `accent-muted`.
- **Quiet fills:** what lies on a surface (a control, a chip, a track) uses `bg-fill-secondary`, `bg-fill-tertiary`, `bg-fill-track` or `bg-fill-selected`, so it shows on a grey surface too. A container with a grey background sets `data-surface`.

## Accessibility

- Every story is checked with axe in a real browser, in the light theme (`npm test`) and in the dark one (`npm run test:dark`). A story that fails the check fails the build.
- `.storybook/a11y-exceptions.ts` lists the findings that are not defects, each with its reason. Fix real violations in the component instead of adding a line.
- **Text contrast** is at least 4.5:1 in both themes. `src/styles/contrast.test.ts` checks every text token on the backgrounds it is meant for, and every `bg-…` and `text-…` that stand in one class string of a component. A new text token needs a line in its table. When a new pair fails, choose another color: the list of known weak pairs only gets shorter.
- **Windows high contrast** (`forced-colors`): the system replaces every color with a few of its own and removes shadows and gradients. The tokens get system colors in one block of `src/styles/noda.css`, so most components need nothing. A new color token needs a line there, or a reason in the `kept` list of `src/styles/forced-colors.test.ts`. What only a fill or a shadow shows needs one of these classes. They do nothing in the usual colors:

  | Class | For |
  |---|---|
  | `forced-edge` | The outline of a control or a surface without a border. `bg-fill-…`, `glass` and `shadow-1` to `shadow-4` have it already |
  | `forced-highlight` | A selected or focused row: a fill in the highlight color, with readable text and icons |
  | `forced-mark` | A selected card, or the sliding pill of a tab: a frame in the highlight color |
  | `forced-color-adjust-none` | A color that is data: a chart series, a color swatch |

  Focus comes with `focus-ring`, `focus-ring-inset`, `focus-ring-danger` and `field-ring`. Don't draw it with a `shadow-[…]` of your own: it would be invisible in this mode. To look at the mode, open DevTools, Rendering, “Emulate CSS media feature forced-colors”.
- **Pressable zones** are at least 24 × 24 px, and 44 px high on a touch screen where the neighbours allow it. A control that looks smaller gets the class `hit-area`: it adds an invisible zone around the control and changes nothing in the look.
  - The zone goes at most 4 px over the sides and 8 px over the top and bottom. Change that with `[--hit-reach-x:…]` and `[--hit-reach-y:…]`.
  - Controls that touch each other must not take each other's presses: their container switches one direction off with `[--hit-x:0px]` in a row or `[--hit-y:0px]` in a column.
  - The zone is the `::before` of the control. If the control clips its content or already uses `::before`, make the zone larger in another way.
  - `npm test` measures every control of every story and names the ones under 24 px. The exceptions are in `.storybook/targets.ts`, each with its reason. Zones on a phone are checked in `src/foundations/Targets.touch.test.tsx`.
- **Large text and zoom.** With the text at 200 % nothing is cut: use `min-h-…` and not `h-…` for a box with text, and let rows wrap. At 400 % zoom the screen is about 320 × 256 px: the variant `short-screen:` is for screens up to 400 px high, where a dialog scrolls as a whole. The main components stand in `src/foundations/LargeText.stories.tsx` inside `<LargeText>` from `.storybook/large-text.tsx`. Add a new component with text there. The dialogs are checked in `src/foundations/Zoom.touch.test.tsx`.
- Every interactive element has an accessible name: visible text, a `<Label>`, or `aria-label`.
- Icons next to text get `aria-hidden`. Icon-only buttons need `aria-label`.
- Test with the keyboard: Tab, Enter, Space, arrows and Escape should all do the expected thing.

## Motion

- Pressables squeeze slightly while held: add `press-scale`, and include `scale` in the element's `transition`.
- Things that appear use `enter-rise` or `enter-pop`. Entering uses `--ease-enter`, leaving uses `--ease-exit`.
- With reduced motion on, only colour and opacity animate: add `motion-reduce:` variants or check `prefers-reduced-motion`.
- `npm run test:motion` runs every story with reduced motion on and fails when something still moves. It names the element and the property.

## Tests

Stories are the tests. `npm test` renders every story in Chromium and runs axe on it.

**Safari and Firefox.** On a pull request the **Browsers** workflow runs the same stories in WebKit (Safari's engine) and Firefox. Locally:

```bash
npx playwright install webkit firefox   # once
npm run test:webkit -- src/components/Sheet
npm run test:firefox -- src/components/Sheet
```

The whole set in WebKit needs a lot of memory: run it in parts with `-- --shard=1/3`, `2/3`, `3/3`. A story that needs a finger in every browser takes `touchDrag` from `.storybook/touch.ts`: it sends made-up events, because only Chromium can construct `TouchEvent`. It does not replace the tests below.

On a busy runner a page can go without a single frame for several seconds while its timers run on. Until the next frame no animation ends and no scroll event comes, so a closing dialog stays on the page. `waitFor` and `findBy…` therefore wait up to 15 s (`.storybook/preview.tsx`): leave out a shorter `timeout` of your own.

**Gestures** are tested with a real finger in `<Name>.touch.test.tsx`, on a phone-sized screen in Chromium. `npm test` runs them, one file at a time; alone: `npx vitest run --project touch --no-file-parallelism`. The helpers in `.storybook/finger.ts` send touches through the browser, which then scrolls, cancels the pointer or clicks by itself:

```tsx
import { composeStories } from '@storybook/react-vite';
import { press, swipe } from '../../../.storybook/finger';
import * as stories from './Sheet.stories';

const { AttachedMedium } = composeStories(stories);

test('an interrupted swipe puts the sheet back', async () => {
  await AttachedMedium.run();
  const finger = await press(handle());
  await finger.move([[0, 150]]);
  await finger.cancel(); // a call came in
  // …
});
```

- Test the gesture, one that is too short, one that is cancelled, and a swipe that only wants to scroll. A swipe in one step (`steps: 1`) is a fast one.
- Wait for an entrance animation to end before you press: the finger goes to where the element is now.
- Every gesture has another way for the keyboard and screen readers. Add it to the table in `src/foundations/Gestures.mdx`.

**High contrast** is checked in `src/styles/forced-colors.contrast.test.tsx`, in Chromium with forced colors on: controls have an edge, the selected one is marked, focus has an outline. `npm test` runs it; alone: `npx vitest run --project contrast`. A new control with a selected state gets a line in its table.

**Clicks, keyboard and states** are checked in an interaction story with a `play` function. Hide it from the sidebar and the docs with the two tags:

```tsx
import { expect, fn, userEvent, within } from 'storybook/test';

export const CheckboxInteraction: Story = {
  tags: ['!dev', '!autodocs'],
  args: { onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: /Label/ });
    await userEvent.click(box);
    await expect(box).toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
  },
};
```

- Query by role and accessible name (`getByRole('button', { name: 'Close' })`), the way a screen reader sees the page, not by class or test id.
- Overlays (menus, popovers, dialogs) render in a portal: query them with `screen`, and wait for exit animations with `waitFor`.
- **Open overlays** need a story that ends with them open, because axe checks what is on the screen after `play`. Finish it with `await opened('dialog')` from `.storybook/opened.ts`: it waits until the overlay is there and its entrance has ended. `npm test` fails when a component has an overlay and no such story.
- **Edge cases** live in `<Name>.edge.stories.tsx`: the minimum, the maximum, one step from the edge, empty, a long label, one long word. They render in `<Edge>`, a column as wide as a small phone, and `play: fits` fails when something sticks out of it. A popup gets its own story, `OpenEdgeCases`, with `parameters: smallPhone` and `await popupFits('listbox')`: it has to stay on a 320 px screen. A new component without edge cases fails `npm test`.
- **A refactor must not change a test.** If you change how a component works inside, the interaction stories should pass untouched.
- Pure functions (parsers, formatters) get a unit test next to them: `csv.ts` and `csv.test.ts`.

### Screenshots on a pull request

The **Visual** workflow takes a screenshot of every story, light and dark, and of the main example and the edge cases at 320 px. It compares them with screenshots of the base branch taken in the same run, so there are no baselines to update. A difference counts only when it repeats three times. Stories named `…Interaction` are left out: `npm test` covers them.

- The run's summary lists what changed and what is new. The `visual-report` artifact shows before, after and the difference; new stories have their screenshot attached.
- Look at every changed and new story. If all of it is intended, add the label `visual-approved`; the next push removes it.
- If a part of the comparison ran out of time, the check fails even with the label. Re-run the failed jobs.

### The package outside the repository

The **Package** workflow checks what an app gets from npm. The `package` check installs the result of `npm pack` in two apps from `package-tests/`:

- `plain`, without a framework: the types, both stylesheets, a render on the server, the MCP server, every path in `exports` and every library the built files import.
- `next`, on Next.js with Server Components: a production build with Turbopack and with webpack.

```bash
npm run build && npm run test:package     # about 2 minutes; add `-- plain` or `-- next` for one of them
PACKAGE_TEST_DIR=/tmp/noda npm run test:package -- next     # keeps the app: `npx next start` in /tmp/noda/next opens it
```

A new entry in `exports` is checked by itself. If it needs a library the app installs, add it to `needsLibrary` in `scripts/package-test.mjs`.

**Size.** The `size` check compares the minified and gzipped size of Button, a form, each entry and `styles.css` with the base branch. The difference stands in the list of checks, the whole table in the summary of the run. When a line grows by more than 5%, the check fails until the description of the pull request has a reason:

```
Package size: the date fields now bring the calendars of all regions
```

Add the line, then re-run the failed check.

**Breaking changes.** The `api` check compares the types and the styles with the last version on npm. It lists what an app loses when it updates: a component, prop, type, CSS variable, utility or import that is gone or renamed, a value that is no longer taken, a prop that became required. The list stands in the summary of the run. When the pull request adds something to it, the check fails until a changeset in the same pull request says so:

- Before 1.0 the changeset is `minor`, from 1.0 on `major`. An app on `^0.8.0` gets 0.8.1 by itself, but not 0.9.0. A `major` changeset now would release 1.0.0.
- It has the block **What to do in your projects**, see `.changeset/README.md`.

Often the better way is to keep the old name and mark it `@deprecated`.

```bash
npm run build && npm run api:check          # against the last version on npm
npm run api:check -- --from 0.7.0           # against another one
```

It does not see a changed default or a changed look: describe those yourself.

### Updates of the libraries

Every Monday Dependabot opens one pull request with all the small updates (`.github/dependabot.yml`). Major versions are updated by hand, and so are new minor versions of `lucevias`. The **Audit** workflow looks for known vulnerabilities every Monday and fails when one is in a library that apps install with `noda-ui`.

## Code style

[Biome](https://biomejs.dev) lints and formats the code. CI fails on lint errors and unformatted files.

```bash
npm run lint      # lint only
npm run format    # format every file in place
npm run check     # what CI runs: lint + formatting check
```

- Turn on format-on-save in your editor with the Biome extension.
- Comments explain **why**, not what. Write full sentences.
- To silence a rule, add a `biome-ignore` comment with a reason:

  ```tsx
  // biome-ignore lint/correctness/useExhaustiveDependencies: moving to another photo resets the zoom.
  useEffect(() => setZoom(1), [index]);
  ```


## Before you push

Run every check that CI runs:

```bash
npx tsc --noEmit -p .
npm run check
npm test
npm run test:dark
npm run test:motion
npm run build
npm run test:package
npm run api:check
npm run build-storybook
npx playwright test -g "docs "
```

## Releases

Every change to `src/components` comes with a changeset describing it for users:

```bash
npx changeset
```

Pick `patch` for fixes, `minor` for new components or props. A breaking change is `minor` before 1.0 and `major` after it; CI checks that ([Breaking changes](#the-package-outside-the-repository)). Write one or two plain sentences that start with the component name:

```md
---
'noda-ui': minor
---

Slider Field: `detents` draws notches across the field and snaps the value to them.
```
