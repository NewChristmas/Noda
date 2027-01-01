import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { RichTextEditor } from './RichTextEditor';

const words = long.word + long.word;
const html = `<h1>${words}</h1><p>${words}</p><blockquote><p>${words}</p></blockquote><ul><li><p>${words}</p></li></ul><p><a href="https://example.com">https://example.com/${words}</a> and <code>${words}</code></p><pre><code>const limit = ${words};</code></pre>`;

const meta = { title: 'Forms/Rich Text Editor', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <RichTextEditor
        label={long.label}
        isRequired
        defaultValue={html}
        description={long.text}
        footerText={long.text}
      />
      <RichTextEditor label="Empty" placeholder={long.text} isInvalid errorMessage={long.text} />
      <RichTextEditor
        label="Over the limit"
        variant="secondary"
        defaultValue={`<p>${long.text}</p>`}
        maxLength={20}
        footerText={words}
      />
      <RichTextEditor label="Read only" isReadOnly defaultValue={`<p>${words}</p>`} />
      <div className="w-160">
        <RichTextEditor label="Narrow" defaultValue="<p>Short note</p>" />
      </div>
    </Edge>
  ),
};
