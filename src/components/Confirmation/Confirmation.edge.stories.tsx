import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Terminal } from 'lucevias';
import {
  Confirmation,
  ConfirmationAccepted,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationContent,
  ConfirmationDescription,
  ConfirmationIcon,
  ConfirmationRejected,
  ConfirmationRequest,
  ConfirmationTitle,
} from './Confirmation';

const meta = { title: 'AI/Confirmation', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {[long.text, long.word + long.word].map((text) => (
        <Confirmation key={text}>
          <ConfirmationRequest>
            <ConfirmationIcon>
              <Terminal />
            </ConfirmationIcon>
            <ConfirmationContent>
              <ConfirmationTitle>{text}</ConfirmationTitle>
              <ConfirmationDescription>{text + text}</ConfirmationDescription>
            </ConfirmationContent>
            <ConfirmationActions>
              <ConfirmationAction variant="outline">Don't allow this time</ConfirmationAction>
              <ConfirmationAction>Allow for this chat</ConfirmationAction>
            </ConfirmationActions>
          </ConfirmationRequest>
        </Confirmation>
      ))}
      <Confirmation state="accepted">
        <ConfirmationAccepted>{long.text}</ConfirmationAccepted>
      </Confirmation>
      <Confirmation state="rejected">
        <ConfirmationRejected>{long.word + long.word}</ConfirmationRejected>
      </Confirmation>
    </Edge>
  ),
};
