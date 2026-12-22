import { expect, test } from 'vitest';

// Every new component comes with edge cases: the minimum, the maximum, long text, a narrow screen.
const folders = (files: Record<string, unknown>) => Object.keys(files).map((path) => path.split('/')[1]);
const components = folders(import.meta.glob('./*/*.mdx'));
const covered = new Set(folders(import.meta.glob('./*/*.edge.stories.tsx')));

// Written before this rule. Add edge cases to a component, then delete it from the list. Never add one.
const withoutEdgeCases = `
AmountInput AppLayout AudioPlayer Autocomplete Boreal Calendar Carousel Cascader ChainOfThought ChartCard
ChartTooltip ChatConversation ChatListView ChatLoader ChatMessageActions ChatSource ChatTool Checkpoint CloseButton
CodeBlock ColorArea ColorField ColorPicker ColorSlider ColorSwatch ColorSwatchPicker ComboBox Command ComposedChart
Confirmation Context ContextMenu ContributionsCard CurrencySelect CursorFollow DataGrid DateField DatePicker
DateRangeField Disclosure Drape Drawer Dropdown EmojiPicker EmojiReactionButton FileTree FloatingToc Form
FunnelChartCard GlowFrame HeatmapChartCard HoloCard HoverCard IconButton Image ImageViewer InlineCitation
InlineSelect InputGroup Kanban Kbd Lacquer Link ListBox ListView Lumen Map Markdown Marker ModelSelector
MostActiveDaysCard NativeSelect Navbar Notification Passcode PhotoGrid Plan Popconfirm Popover PressableFeedback
PromptInput PullToRefresh Queue RadarChart RadialChartCard Resizable ResponsiveDialog RichTextEditor SankeyChartCard
ScatterChartCard Scroll ScrollProgress ScrollShadow Separator Sheet Skeleton Spinner StackTrace Strand Subagent
Surface Table Task Terminal TestResults TextLoop TextShimmer ThemeToggle TimeField TimePicker Toast Toolbar Tooltip
Trace Transfer Tree Velour VideoPlayer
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
