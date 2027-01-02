import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent, within } from 'storybook/test';
import { Edge, fits, long, popupFits, smallPhone } from '../../../.storybook/edge';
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
import { ConfirmationDuration } from './ConfirmationDuration';
import { ConfirmationOption, ConfirmationOptions, ConfirmationOwnAnswer } from './ConfirmationOptions';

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
              <ConfirmationDuration options={[{ value: 'a', label: text }]} />
            </ConfirmationContent>
            <ConfirmationActions>
              <ConfirmationAction variant="outline">Don't allow this time</ConfirmationAction>
              <ConfirmationAction>Allow for this chat</ConfirmationAction>
            </ConfirmationActions>
          </ConfirmationRequest>
        </Confirmation>
      ))}
      <Confirmation>
        <ConfirmationRequest>
          <ConfirmationContent>
            <ConfirmationTitle>{long.text}</ConfirmationTitle>
          </ConfirmationContent>
          <ConfirmationOptions>
            <ConfirmationOption value="a" description={long.text}>
              {long.label}
            </ConfirmationOption>
            <ConfirmationOption value="b" description={long.word + long.word}>
              {long.word + long.word}
            </ConfirmationOption>
            {Array.from({ length: 8 }, (_, i) => (
              <ConfirmationOption key={i} value={String(i)}>
                {i}
              </ConfirmationOption>
            ))}
            <ConfirmationOwnAnswer placeholder={long.text} />
          </ConfirmationOptions>
          <ConfirmationActions>
            <ConfirmationAction variant="outline">Skip</ConfirmationAction>
          </ConfirmationActions>
        </ConfirmationRequest>
      </Confirmation>
      <Confirmation state="accepted">
        <ConfirmationAccepted description={long.text}>{long.text}</ConfirmationAccepted>
      </Confirmation>
      <Confirmation state="rejected">
        <ConfirmationRejected>{long.word + long.word}</ConfirmationRejected>
      </Confirmation>
    </Edge>
  ),
};

export const OpenEdgeCases: StoryObj<typeof meta> = {
  parameters: smallPhone,
  render: () => (
    <Confirmation>
      <ConfirmationRequest>
        <ConfirmationContent>
          <ConfirmationTitle>Run npm install?</ConfirmationTitle>
          <ConfirmationDuration
            options={[
              { value: 'a', label: long.label, description: long.text },
              { value: 'b', label: long.word + long.word },
            ]}
          />
        </ConfirmationContent>
      </ConfirmationRequest>
    </Confirmation>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'));
    await popupFits('listbox');
  },
};
