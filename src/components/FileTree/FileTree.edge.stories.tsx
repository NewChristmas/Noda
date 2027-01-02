import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import type { ReactElement } from 'react';
import { DotsThree } from 'lucevias';
import { Badge } from '../Badge/Badge';
import { IconButton } from '../IconButton/IconButton';
import { FileTree, FileTreeFile, FileTreeFolder } from './FileTree';

const DEPTH = 14;
const nested = (level: number): ReactElement => (
  <FileTreeFolder name={`Folder ${level}`} defaultOpen>
    {level < DEPTH ? nested(level + 1) : <FileTreeFile name="index.ts" path="deep" />}
  </FileTreeFolder>
);

const meta = { title: 'AI/File Tree', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <FileTree aria-label="Long names" selectedPath="long">
        <FileTreeFolder name={long.word + long.word} defaultOpen>
          <FileTreeFile
            name={`${long.word}${long.word}.tsx`}
            path="long"
            actions={<IconButton variant="ghost" size="sm" aria-label="More" icon={<DotsThree />} />}
          />
          <FileTreeFile name={long.text} path="text" actions={<Badge size="sm">+1,250 −980</Badge>} />
          <FileTreeFolder name="Empty" defaultOpen />
        </FileTreeFolder>
      </FileTree>
      <FileTree aria-label="Deep">{nested(1)}</FileTree>
    </Edge>
  ),
};
