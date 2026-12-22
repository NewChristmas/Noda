import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Breadcrumbs } from './Breadcrumbs';

const meta = { title: 'Navigation/Breadcrumbs', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <Breadcrumbs aria-label="Long names">
        <Breadcrumbs.Item href="#a">{long.label}</Breadcrumbs.Item>
        <Breadcrumbs.Item href="#b">{long.word}</Breadcrumbs.Item>
        <Breadcrumbs.Item>{long.text}</Breadcrumbs.Item>
      </Breadcrumbs>
      <Breadcrumbs aria-label="One level">
        <Breadcrumbs.Item>Home</Breadcrumbs.Item>
      </Breadcrumbs>
    </Edge>
  ),
};
