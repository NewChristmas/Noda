import type { Meta, StoryObj } from '@storybook/react-vite';
import { DotsThree } from 'lucevias';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { PageHeader } from './PageHeader';

const meta = { title: 'Layout/Page Header', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {/* The side padding of a page: the back button reaches 12 px into it. */}
      <div className="flex flex-col gap-24 px-16">
        <PageHeader title="Title only" />
        <PageHeader
          title="Cards"
          onBack={() => {}}
          actions={<IconButton variant="ghost" aria-label="More" icon={<DotsThree aria-hidden />} />}
        />
        <PageHeader
          size="lg"
          title={long.label}
          description={long.text}
          onBack={() => {}}
          startContent={<Avatar name="Aleksey Kolesnikov" size={56} />}
          actions={
            <>
              <Button variant="secondary">Download the statement</Button>
              <Button>{long.label}</Button>
            </>
          }
        />
        <PageHeader title={long.word} onBack={() => {}} description={long.word} />
      </div>
    </Edge>
  ),
};
