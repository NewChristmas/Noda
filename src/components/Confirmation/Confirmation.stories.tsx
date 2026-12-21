import type { Meta, StoryObj } from '@storybook/react-vite';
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

const meta = {
  title: 'AI/Confirmation',
  component: Confirmation,
  args: { state: 'requested' },
  argTypes: { state: { control: 'inline-radio', options: ['requested', 'accepted', 'rejected'] } },
  decorators: [
    (Story) => (
      <div className="w-480 p-24">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Confirmation icon={<Terminal />} {...args}>
      <ConfirmationRequest>
        <ConfirmationIcon>
          <Terminal />
        </ConfirmationIcon>
        <ConfirmationContent>
          <ConfirmationTitle>Run npm install?</ConfirmationTitle>
          <ConfirmationDescription>The command runs in this project.</ConfirmationDescription>
        </ConfirmationContent>
        <ConfirmationActions>
          <ConfirmationAction variant="outline">Deny</ConfirmationAction>
          <ConfirmationAction>Approve</ConfirmationAction>
        </ConfirmationActions>
      </ConfirmationRequest>
      <ConfirmationAccepted>Ran npm install</ConfirmationAccepted>
      <ConfirmationRejected>Denied npm install</ConfirmationRejected>
    </Confirmation>
  ),
} satisfies Meta<typeof Confirmation>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Requested: Story = { args: { state: 'requested' } };
export const Accepted: Story = { args: { state: 'accepted' } };
export const Rejected: Story = { args: { state: 'rejected' } };
