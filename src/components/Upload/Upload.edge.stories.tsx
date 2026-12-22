import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Upload, type UploadFile } from './Upload';

const files: UploadFile[] = [
  { id: '1', name: `${long.word}-${long.word}.pdf`, size: 0, status: 'complete' },
  { id: '2', name: 'Not started.pdf', size: 9_999_999_999, status: 'uploading', progress: 0 },
  { id: '3', name: 'Almost done.pdf', size: 1, status: 'uploading', progress: 100 },
  { id: '4', name: long.label, status: 'error', error: long.text },
];

const meta = { title: 'Forms/Upload', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Upload label={long.label} hint={long.text} files={files} />
    </Edge>
  ),
};
