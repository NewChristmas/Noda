import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { Card } from './Card';

const meta = { title: 'Data Display/Card', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Card>
        <Card.Body>
          <Card.Header title={long.label} description={long.text} />
          <Card.Footer>
            <Button size="sm" variant="secondary">
              Read more
            </Button>
            <Button size="sm">Order the card</Button>
          </Card.Footer>
        </Card.Body>
      </Card>
      <Card>
        <Card.Body>
          <Card.Header title={long.word + long.word} />
        </Card.Body>
      </Card>
    </Edge>
  ),
};
