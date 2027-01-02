import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Markdown, StreamMarkdown } from './Markdown';

const meta = { title: 'AI/Markdown', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Markdown>
        {[
          `# ${long.word}${long.word}`,
          `${long.text} ${long.word}${long.word}`,
          `\`${long.word}${long.word}\` and [${long.word}${long.word}](https://example.com)`,
          `- ${long.word}${long.word}\n  - ${long.text}\n    - ${long.word}${long.word}`,
          `- [x] ${long.word}${long.word}\n- [ ] ${long.text}`,
          `999. ${long.label}\n1000. ${long.label}`,
          `> ${long.word}${long.word}`,
          `| Payment | Amount | Status |\n|---|---|---|\n| ${long.label} | $1,250,000.00 | ${long.word} |`,
          `\`\`\`\n${long.text}\n\`\`\``,
        ].join('\n\n')}
      </Markdown>
      <Markdown>{''}</Markdown>
      <StreamMarkdown>{`**${long.label}`}</StreamMarkdown>
    </Edge>
  ),
};
