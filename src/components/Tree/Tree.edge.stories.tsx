import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactElement } from 'react';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Tree } from './Tree';

const meta = { title: 'Data Display/Tree', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const DEPTH = 14;
const keys = Array.from({ length: DEPTH }, (_, i) => `level-${i + 1}`);

const nested = (level: number): ReactElement => (
  <Tree.Item id={`level-${level}`} title={`Folder ${level}`} meta={level}>
    {level < DEPTH && nested(level + 1)}
  </Tree.Item>
);

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Tree
        aria-label="Long names"
        selectionMode="multiple"
        defaultExpandedKeys={['word']}
        defaultSelectedKeys={['leaf']}
      >
        <Tree.Item id="word" title={long.word + long.word} meta="1,250,000 files">
          <Tree.Item id="leaf" title={long.text} meta="12 MB" />
          <Tree.Item id="other" title="Receipt" meta={long.label} />
        </Tree.Item>
      </Tree>
      <Tree aria-label="Deep" showGuides defaultExpandedKeys={keys}>
        {nested(1)}
      </Tree>
    </Edge>
  ),
};
