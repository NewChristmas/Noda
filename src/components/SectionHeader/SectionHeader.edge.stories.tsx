import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { Section, SectionHeader } from './SectionHeader';

const meta = { title: 'Layout/Section Header', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <SectionHeader title="Title only" />
      <SectionHeader
        title={long.label}
        description={long.text}
        showDivider
        actions={
          <>
            <Button size="sm" variant="secondary">
              Read the instructions
            </Button>
            <Button size="sm">{long.label}</Button>
          </>
        }
      />
      <Section
        title={long.word}
        actions={
          <Button size="sm" variant="secondary">
            Edit
          </Button>
        }
      >
        <p className="m-0 break-words">{long.word}</p>
      </Section>
      <Section aria-label="Without a title">Content only</Section>
      <Section
        variant="filled"
        aria-label="Long footer"
        footer={
          <>
            <Button size="sm" variant="secondary">
              {long.label}
            </Button>
            <Button size="sm">{long.word}</Button>
          </>
        }
      >
        A footer that wraps
      </Section>
    </Edge>
  ),
};
