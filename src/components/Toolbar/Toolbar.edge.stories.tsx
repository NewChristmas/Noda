import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits } from '../../../.storybook/edge';
import { Star } from 'lucevias';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Toolbar } from './Toolbar';

const meta = { title: 'Buttons/Toolbar', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const tools = Array.from({ length: 12 }, (_, i) => (
  <IconButton key={i} variant="ghost" aria-label={`Tool ${i + 1}`} icon={<Star />} />
));

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Toolbar aria-label="Many tools" variant="surface">
        {tools}
      </Toolbar>
      <Toolbar aria-label="Payment" variant="floating">
        <Button size="sm" variant="secondary">
          Save as a template
        </Button>
        <Button size="sm">Confirm the transfer</Button>
      </Toolbar>
      <div>
        <Toolbar aria-label="One tool" variant="floating">
          {tools[0]}
        </Toolbar>
      </div>
    </Edge>
  ),
};
