import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { CellColor, CellSelect, CellSlider, CellSwitch } from './Cell';

const meta = { title: 'Forms/Cell', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <CellSwitch label={long.label} />
      <CellSwitch variant="secondary" label="Off on a grey row" />
      <CellSwitch variant="secondary" label="Disabled on a grey row" isDisabled />
      <CellSelect label={long.label} aria-label="Theme" defaultValue="a" options={[{ id: 'a', label: long.label }]} />
      <CellSlider label={long.label} defaultValue={0} />
      <CellSlider label="At the maximum" defaultValue={100} />
      <CellColor label={long.label} color="#0066CC" colorName="Blue" />
    </Edge>
  ),
};
