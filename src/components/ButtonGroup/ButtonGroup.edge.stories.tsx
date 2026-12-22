import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { ButtonGroup } from './ButtonGroup';

const meta = { title: 'Buttons/Button Group', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <ButtonGroup aria-label="Three actions">
        <Button variant="outline">Duplicate</Button>
        <Button variant="outline">Share with</Button>
        <Button variant="outline">Download</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="One action">
        <Button variant="outline">Copy</Button>
      </ButtonGroup>
    </Edge>
  ),
};
