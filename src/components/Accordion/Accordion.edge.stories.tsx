import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, overflowsForNow, long } from '../../../.storybook/edge';
import { Accordion, AccordionItem } from './Accordion';

const meta = { title: 'Data Display/Accordion', tags: ['!dev', '!autodocs'], play: overflowsForNow } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Accordion variant="card" defaultExpandedKeys={['a']}>
        <AccordionItem id="a" title={long.text} subtitle={long.text}>
          {long.word}
          {long.word}
        </AccordionItem>
        <AccordionItem id="b" title={long.word}>
          Body
        </AccordionItem>
      </Accordion>
    </Edge>
  ),
};
