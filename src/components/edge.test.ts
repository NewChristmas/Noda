import { expect, test } from 'vitest';

// Every new component comes with edge cases: the minimum, the maximum, long text, a narrow screen.
const folders = (files: Record<string, unknown>) => Object.keys(files).map((path) => path.split('/')[1]);
const components = folders(import.meta.glob('./*/*.mdx'));
const covered = new Set(folders(import.meta.glob('./*/*.edge.stories.tsx')));

// Written before this rule. Add edge cases to a component, then delete it from the list. Never add one.
const withoutEdgeCases = `
AppLayout AudioPlayer Boreal Carousel ChainOfThought ChartTooltip ChatConversation ChatListView
ChatLoader ChatMessageActions ChatSource ChatTool Checkpoint CloseButton CodeBlock Confirmation
Context CursorFollow Disclosure Drape EmojiReactionButton FileTree FloatingToc GlowFrame HoloCard
IconButton Image InlineCitation Kbd Lacquer Link Lumen Map Markdown Marker PhotoGrid Plan
PressableFeedback PromptInput PullToRefresh Queue Resizable Scroll ScrollProgress ScrollShadow
Skeleton Spinner StackTrace Strand Subagent Surface Table Task Terminal TestResults TextLoop
TextShimmer ThemeToggle Toolbar Trace Tree Velour VideoPlayer
`
  .trim()
  .split(/\s+/);

// Providers draw nothing of their own, so there is nothing to check.
const withoutLook = ['LocaleProvider'];

test('every component has edge cases', () => {
  expect(
    components.filter((c) => !covered.has(c) && !withoutEdgeCases.includes(c) && !withoutLook.includes(c)),
  ).toEqual([]);
});

test('the list of components without edge cases is up to date', () => {
  expect(withoutEdgeCases.filter((c) => covered.has(c) || !components.includes(c))).toEqual([]);
});
