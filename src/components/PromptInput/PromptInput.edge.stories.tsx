import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Microphone, Paperclip } from 'lucevias';
import { PromptInput, type PromptInputLayout } from './PromptInput';

const attach = <PromptInput.Action icon={<Paperclip aria-hidden />} aria-label="Attach file" />;
const model = (
  <PromptInput.Action
    icon={null}
    label="A model with a long name"
    aria-label="A model with a long name, choose another"
  />
);
const voice = <PromptInput.Action end icon={<Microphone aria-hidden />} aria-label="Voice input" />;

const meta = { title: 'AI/Prompt Input', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['stacked', 'compact', 'inline'] as PromptInputLayout[]).map((layout) => (
        <PromptInput
          key={layout}
          layout={layout}
          aria-label={layout}
          defaultValue={long.word + long.word}
          status="error"
          errorMessage={`${long.text} ${long.word}${long.word}`}
        >
          {attach}
          {layout === 'stacked' && model}
          {voice}
          <PromptInput.Footer>{long.text}</PromptInput.Footer>
        </PromptInput>
      ))}
      <PromptInput aria-label="Two models">
        {model}
        <PromptInput.Action icon={null} label="Every source" aria-label="Every source, choose others" />
        {voice}
      </PromptInput>
      <PromptInput aria-label="Long placeholder" placeholder={long.text} layout="compact">
        {attach}
        {voice}
      </PromptInput>
      <PromptInput aria-label="Tall" maxHeight={80} defaultValue={`${long.text} ${long.text} ${long.text}`} />
      <PromptInput.Queue>
        <PromptInput.Queue.Item onEdit={() => {}} onRemove={() => {}} onMove={() => {}}>
          {long.text}
        </PromptInput.Queue.Item>
        <PromptInput.Queue.Item onRemove={() => {}}>{long.word + long.word}</PromptInput.Queue.Item>
      </PromptInput.Queue>
      <p className="text-p2 text-primary">
        Ask <PromptInput.Token>@{long.word + long.word}</PromptInput.Token> about{' '}
        <PromptInput.Token type="file">{long.text}</PromptInput.Token>
      </p>
    </Edge>
  ),
};
