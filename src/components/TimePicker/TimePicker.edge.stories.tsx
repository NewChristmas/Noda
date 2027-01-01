import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Time } from '@internationalized/date';
import { TimePicker } from './TimePicker';

const meta = { title: 'Date & Time/Time Picker', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <TimePicker label={long.label} description={long.text} defaultValue={new Time(0, 0)} />
      <TimePicker label={long.word} isRequired isInvalid errorMessage={long.text} />
      <TimePicker label="Last minute of the day" defaultValue={new Time(23, 59)} />
      <div className="w-112">
        <TimePicker size="lg" label="Narrow" defaultValue={new Time(23, 55)} />
      </div>
    </Edge>
  ),
  play: fits,
};

/** One option in the list of minutes, and a value that is not in it. */
export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <TimePicker label="One option for minutes" defaultOpen minuteStep={60} defaultValue={new Time(23, 59)} />
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};
