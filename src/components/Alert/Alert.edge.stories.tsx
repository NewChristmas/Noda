import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Alert } from './Alert';

const meta = { title: 'Feedback/Alert', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Alert title={long.label} description={long.text} isClosable color="danger" />
      <Alert title={long.word} size="sm" />
      <Alert title="Payment moved" description={long.text} size="sm" isClosable />
    </Edge>
  ),
};
