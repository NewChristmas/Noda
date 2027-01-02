import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Button } from '../Button/Button';
import { LiveStatus } from './LiveStatus';

const meta = { title: 'AI/Live Status', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const noop = () => {};

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <LiveStatus name="No steps" steps={[]} />
      <LiveStatus name="One letter" steps={[{ id: '1', label: 'A' }]} />
      <LiveStatus name="Start of a ring" steps={[{ id: '1', label: 'Sending', progress: 0 }]} align="start" />
      <LiveStatus name="Full ring" steps={[{ id: '1', label: 'Sending', progress: 100 }]} align="end" />
      <LiveStatus name="Long step" steps={[{ id: '1', label: long.text }]} duration="128:04:59" onStop={noop} />
      <LiveStatus name="Long word" status="complete" steps={[{ id: '1', label: long.word + long.word }]} />
      <div className="h-480">
        <LiveStatus
          name={long.word + long.word}
          status="waiting"
          defaultOpen
          maxSteps={1}
          steps={[
            { id: '1', label: 'Hidden' },
            { id: '2', label: long.text + long.word + long.word, duration: '128:04:59' },
          ]}
          duration="128:04:59"
          request={long.text + long.word + long.word}
          actions={
            <>
              <Button size="sm">Accept the invitation</Button>
              <Button size="sm" variant="secondary">
                Decline the invitation
              </Button>
            </>
          }
          onPauseChange={noop}
          onStop={noop}
        />
      </div>
    </Edge>
  ),
};
