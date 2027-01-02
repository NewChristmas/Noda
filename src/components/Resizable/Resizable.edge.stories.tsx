import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Resizable } from './Resizable';

const meta = { title: 'Layout/Resizable', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Resizable className="h-160 text-p2">
        <Resizable.Panel aria-label="First">{long.word}</Resizable.Panel>
        <Resizable.Handle type="drag" />
        <Resizable.Panel aria-label="Second">{long.text}</Resizable.Panel>
        <Resizable.Handle type="pill" />
        <Resizable.Panel aria-label="Third">{long.text}</Resizable.Panel>
      </Resizable>
      <Resizable orientation="vertical" className="h-240 text-p2">
        <Resizable.Panel defaultSize={10} aria-label="Top">
          {long.text}
        </Resizable.Panel>
        <Resizable.Handle type="handle" />
        <Resizable.Panel aria-label="Bottom">{long.word + long.word}</Resizable.Panel>
      </Resizable>
      <Resizable className="h-64 text-p2">
        <Resizable.Panel>One panel</Resizable.Panel>
      </Resizable>
    </Edge>
  ),
};
