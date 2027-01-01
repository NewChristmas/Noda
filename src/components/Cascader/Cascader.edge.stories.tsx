import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
import { Cascader, type CascaderOption } from './Cascader';

const options: CascaderOption[] = [
  {
    id: 'eu',
    label: long.label,
    children: [
      {
        id: 'de',
        label: long.word,
        children: [{ id: 'by', label: 'Bavaria', children: [{ id: 'muc', label: 'Munich' }] }],
      },
    ],
  },
  { id: 'off', label: 'Not available', isDisabled: true },
  ...Array.from({ length: 30 }, (_, i) => ({ id: i, label: `Region ${i + 1}` })),
];
const path = ['eu', 'de', 'by', 'muc'];

const meta = { title: 'Selection/Cascader', tags: ['!dev', '!autodocs'] } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Cascader options={options} label={long.label} description={long.text} defaultValue={path} />
      <Cascader
        options={options}
        label={long.word}
        isRequired
        isInvalid
        errorMessage={long.text}
        placeholder={long.text}
      />
      <Cascader options={options} label="Read only" isReadOnly defaultValue={path} />
      <div className="w-120">
        <Cascader options={options} size="sm" label="Narrow" defaultValue={path} />
      </div>
      <Cascader options={[]} label="No options" />
    </Edge>
  ),
  play: fits,
};

/** Four levels on a screen that has room for one and a half. */
export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Cascader options={options} label="Region" defaultOpen defaultValue={path} />
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
  },
};

/** The levels scroll sideways: each press brings the next one into view, and hover opens nothing by itself. */
export const NarrowInteraction: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Edge>
      <Cascader options={options} label="Region" defaultOpen />
    </Edge>
  ),
  play: async () => {
    await popupFits('dialog');
    await userEvent.hover(screen.getByRole('option', { name: long.label }));
    await expect(screen.queryByRole('option', { name: long.word })).toBeNull();
    for (const [name, next] of [
      [long.label, long.word],
      [long.word, 'Bavaria'],
      ['Bavaria', 'Munich'],
    ]) {
      await userEvent.click(screen.getByRole('option', { name }));
      await waitFor(() => {
        const box = screen.getByRole('option', { name: next }).getBoundingClientRect();
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(window.innerWidth);
      });
    }
    await userEvent.click(screen.getByRole('option', { name: 'Munich' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};
