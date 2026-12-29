import type { Meta, StoryObj } from '@storybook/react-vite';
import { Check } from 'lucevias';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Progress, ProgressCircle } from './Progress';

const meta = { title: 'Feedback/Progress', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Progress label="Empty" value={0} showValueLabel />
      <Progress label="One percent" value={1} showValueLabel />
      <Progress label="Full" value={100} showValueLabel />
      <Progress label={long.text} value={99.9} showValueLabel />
      <div className="flex gap-16">
        <ProgressCircle aria-label="Empty" value={0} />
        <ProgressCircle aria-label="One percent" value={1} />
        <ProgressCircle aria-label="Full" value={100} />
        <ProgressCircle aria-label="Icon and value text" value={100} icon={<Check />} showValueLabel />
      </div>
    </Edge>
  ),
};
