import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

const meta = { title: 'Navigation/Tabs', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {(['underline', 'pill'] as const).map((variant) => (
        <Tabs key={variant} variant={variant}>
          <TabList aria-label={variant}>
            <Tab id="a" title={long.label} />
            <Tab id="b" title="Cards" count={99999} />
            <Tab id="c" title="Loans" />
          </TabList>
          <TabPanel id="a">{long.text}</TabPanel>
          <TabPanel id="b">Cards</TabPanel>
          <TabPanel id="c">Loans</TabPanel>
        </Tabs>
      ))}
    </Edge>
  ),
};
