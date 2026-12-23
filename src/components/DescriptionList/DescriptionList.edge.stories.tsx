import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { DescriptionList } from './DescriptionList';

const meta = { title: 'Data Display/Description List', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const rows = (
  <>
    <DescriptionList.Item label="Fee">0</DescriptionList.Item>
    <DescriptionList.Item label={long.label}>{long.text}</DescriptionList.Item>
    <DescriptionList.Item label={long.word}>{long.word}</DescriptionList.Item>
    <DescriptionList.Item label="IBAN" copyText="DE89370400440532013000">
      DE89370400440532013000DE89370400440532013000
    </DescriptionList.Item>
    <DescriptionList.Item label="Total" isEmphasized>
      $9,876,543,210.99
    </DescriptionList.Item>
  </>
);

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <DescriptionList>{rows}</DescriptionList>
      <DescriptionList align="start" showDividers>
        {rows}
      </DescriptionList>
      <DescriptionList orientation="vertical">{rows}</DescriptionList>
    </Edge>
  ),
};
