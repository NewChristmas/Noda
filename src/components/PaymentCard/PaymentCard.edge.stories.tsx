import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edge, fits, long } from '../../../.storybook/edge';
import { PaymentCard } from './PaymentCard';

const meta = { title: 'Finance/Payment Card', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <PaymentCard
        width={288}
        label={long.label}
        number="4000 1234 5678 4821"
        holder="Maximiliana Konstantinopolskaya-Weatherington"
        expiry="08/29"
        cvv="417"
      />
      <div className="w-240">
        <PaymentCard
          width="full"
          label={long.label}
          number="4000 1234 5678 4821"
          defaultNumberVisible
          holder="Maximiliana Konstantinopolskaya-Weatherington"
          expiry="08/29"
          cvv="417"
        />
      </div>
    </Edge>
  ),
};
