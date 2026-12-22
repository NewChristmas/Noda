import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Slider } from './Slider';

const meta = { title: 'Forms/Slider', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Slider label="At the minimum" defaultValue={0} />
      <Slider label="At the maximum" defaultValue={100} />
      <Slider label="One step from the edge" defaultValue={1} />
      <Slider label="Both ends" defaultValue={[0, 100]} />
      <Slider label="Thumbs on one value" defaultValue={[50, 50]} />
      <Slider label="Marks at the minimum" defaultValue={0} step={10}>
        <Slider.Steps />
        <Slider.Marks />
      </Slider>
      <Slider label={long.text} size="sm" defaultValue={0} />
    </Edge>
  ),
};
