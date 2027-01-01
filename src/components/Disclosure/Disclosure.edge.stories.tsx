import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Disclosure, DisclosureGroup } from './Disclosure';

const meta = { title: 'Data Display/Disclosure', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const words = long.word + long.word;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <DisclosureGroup allowsMultipleExpanded defaultExpandedKeys={['word', 'text', 'small']}>
        <Disclosure id="word">
          <Disclosure.Trigger>{words}</Disclosure.Trigger>
          <Disclosure.Panel>{words}</Disclosure.Panel>
        </Disclosure>
        <Disclosure id="text">
          <Disclosure.Trigger>{long.text}</Disclosure.Trigger>
          <Disclosure.Panel>{long.text}</Disclosure.Panel>
        </Disclosure>
        <Disclosure id="small" size="sm">
          <Disclosure.Trigger>{`${words}${long.word}`}</Disclosure.Trigger>
          <Disclosure.Panel>{words}</Disclosure.Panel>
        </Disclosure>
        <Disclosure id="off" isDisabled>
          <Disclosure.Trigger>{long.label}</Disclosure.Trigger>
          <Disclosure.Panel>{long.text}</Disclosure.Panel>
        </Disclosure>
      </DisclosureGroup>
    </Edge>
  ),
};
