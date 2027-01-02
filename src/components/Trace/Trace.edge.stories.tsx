import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Globe } from 'lucevias';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from './Trace';

const meta = { title: 'AI/Trace', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Trace>
        <TraceLine status="running">
          <TraceIcon>
            <Globe />
          </TraceIcon>
          <TraceTitle>{long.text}</TraceTitle>
          <TraceDescription>1:24:05</TraceDescription>
        </TraceLine>
        <TraceLine>
          <TraceIcon>
            <Globe />
          </TraceIcon>
          <TraceTitle>Read the brief</TraceTitle>
          <TraceDescription>{long.text}</TraceDescription>
        </TraceLine>
        <TraceLine status="error">
          <TraceTitle>{long.word + long.word}</TraceTitle>
        </TraceLine>
        <TraceLine>
          <TraceIcon>
            <Globe />
          </TraceIcon>
        </TraceLine>
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon>
                <Globe />
              </TraceIcon>
              <TraceTitle>{long.label}</TraceTitle>
              <TraceDescription>{long.label}</TraceDescription>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            {long.word + long.word} {long.text}
          </TraceCollapsibleContent>
        </TraceCollapsible>
      </Trace>
    </Edge>
  ),
};
