import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { SegmentedControl } from './SegmentedControl';

const meta = { title: 'Navigation/Segmented Control', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <SegmentedControl aria-label="Long labels" defaultSelectedKey="a">
        <SegmentedControl.Item value="a">Completed</SegmentedControl.Item>
        <SegmentedControl.Item value="b">In progress</SegmentedControl.Item>
        <SegmentedControl.Item value="c">Notifications</SegmentedControl.Item>
      </SegmentedControl>
      <SegmentedControl aria-label="Last selected" defaultSelectedKey="e">
        {['a', 'b', 'c', 'd', 'e'].map((v) => (
          <SegmentedControl.Item key={v} value={v}>
            {v.toUpperCase()}
          </SegmentedControl.Item>
        ))}
      </SegmentedControl>
    </Edge>
  ),
};
