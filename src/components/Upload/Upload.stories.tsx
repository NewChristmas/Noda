import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Dropzone, FileItem, PictureCard, Upload, type UploadFile } from './Upload';
import { expect, userEvent, within } from 'storybook/test';

const files: UploadFile[] = [
  { id: 'f1', name: 'Statement March.pdf', size: 2_400_000, status: 'complete' },
  { id: 'f2', name: 'Contract 2026.pdf', size: 2_400_000, status: 'uploading', progress: 50 },
  { id: 'f3', name: 'Scan 0042.pdf', status: 'error', error: 'File is larger than 10 MB' },
];
const photos: UploadFile[] = [
  { id: 'p1', name: 'Front of the document', status: 'complete', previewSrc: placeholder },
  { id: 'p2', name: 'Back of the document', status: 'uploading', progress: 50, previewSrc: placeholder },
  { id: 'p3', name: 'Selfie', status: 'error', previewSrc: placeholder },
];

const meta = {
  title: 'Forms/Upload',
  component: Upload,
  args: {
    type: 'dropzone',
    size: 'md',
    label: 'Documents',
    hint: 'PDF, JPG or PNG, up to 10 MB',
    files,
    accept: ['.pdf', '.jpg', '.png'],
    allowsMultiple: true,
    isDisabled: false,
    isInvalid: false,
  },
  argTypes: {
    type: { control: 'inline-radio', options: ['dropzone', 'button', 'pictures'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
    files: { control: 'object' },
  },
  decorators: [
    (Story) => (
      <div className="w-480 max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Upload>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Compact, fully visible version for the docs Hero. */
export const Preview: Story = { args: { size: 'sm', files: files.slice(0, 2) } };

/** Picking or dropping files adds them as completed uploads. There is no network: the app reports progress. */
export const Interactive: Story = {
  args: { files: [] },
  render: (args) => {
    const [list, setList] = useState<UploadFile[]>([]);
    return (
      <Upload
        {...args}
        files={list}
        onSelect={(picked) =>
          setList((l) => [
            ...l,
            ...picked.map((f, i) => ({
              id: `${l.length + i}-${f.name}`,
              name: f.name,
              size: f.size,
              status: 'complete' as const,
            })),
          ])
        }
        onRemove={(f) => setList((l) => l.filter((x) => x.id !== f.id))}
      />
    );
  },
};

export const DropzoneStates: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      <Dropzone hint="PDF, JPG or PNG, up to 10 MB" aria-label="Default" />
      <Dropzone isInvalid errorMessage="This file type is not supported. Use PDF, JPG or PNG." aria-label="Invalid" />
      <Dropzone isDisabled hint="PDF, JPG or PNG, up to 10 MB" aria-label="Disabled" />
      <Dropzone size="sm" hint="PDF, JPG or PNG, up to 10 MB" aria-label="Compact" />
    </div>
  ),
};

export const FileItems: Story = {
  render: () => (
    <div className="flex flex-col gap-12">
      {files.map((f) => (
        <FileItem key={f.id} file={f} onRetry={() => {}} />
      ))}
      <FileItem file={{ ...files[1], id: 'img', previewSrc: placeholder }} />
      <FileItem size="sm" file={files[1]} />
    </div>
  ),
};

export const Button: Story = { args: { type: 'button', label: 'Attach file' } };

export const Pictures: Story = {
  args: { type: 'pictures', label: 'Photos of the document', files: photos, accept: ['image/*'], hint: undefined },
};

export const PictureCards: Story = {
  render: () => (
    <div className="flex gap-12">
      <PictureCard />
      {photos.map((p) => (
        <PictureCard key={p.id} file={p} onRetry={() => {}} />
      ))}
    </div>
  ),
};

export const Compact: Story = { args: { size: 'sm' } };

export const Invalid: Story = {
  args: { isInvalid: true, errorMessage: 'This file type is not supported. Use PDF, JPG or PNG.', files: [] },
};

export const UploadInteraction: Story = {
  ...Interactive,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const input = canvasElement.querySelector('input[type=file]') as HTMLInputElement;
    await userEvent.upload(input, [
      new File(['a'], 'passport.pdf', { type: 'application/pdf' }),
      new File(['b'], 'photo.png', { type: 'image/png' }),
    ]);
    await expect(c.getByText('passport.pdf')).toBeInTheDocument();
    await expect(c.getByText('photo.png')).toBeInTheDocument();
    await userEvent.click(c.getByRole('button', { name: 'Remove passport.pdf' }));
    await expect(c.queryByText('passport.pdf')).toBeNull();
  },
};
