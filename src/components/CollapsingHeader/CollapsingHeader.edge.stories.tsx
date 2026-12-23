import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heart } from 'lucevias';
import placeholder from '../../../.storybook/assets/placeholder.jpg';
import { Edge, fits, long } from '../../../.storybook/edge';
import { IconButton } from '../IconButton/IconButton';
import { PageHeader } from '../PageHeader/PageHeader';
import { CollapsingHeader } from './CollapsingHeader';

const meta = { title: 'Layout/Collapsing Header', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const save = (variant: 'glass' | 'ghost') => (
  <IconButton variant={variant} aria-label="Save" icon={<Heart aria-hidden />} />
);
const text = <p className="m-0 p-16 text-p2 text-primary">{long.text}</p>;

const scrolled = (el: HTMLElement | null) => {
  if (el) el.scrollTop = 400;
};

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <CollapsingHeader title="Title only" />
      <CollapsingHeader
        title={long.label}
        eyebrow={long.text}
        media={<img src={placeholder} alt="" />}
        height={160}
        onBack={() => {}}
        actions={save('glass')}
      >
        {text}
      </CollapsingHeader>
      <CollapsingHeader title={long.word} onBack={() => {}} actions={save('ghost')}>
        {text}
      </CollapsingHeader>
      <CollapsingHeader title="Cards" header={<PageHeader title="Cards" description="Not scrolled yet" />}>
        {text}
      </CollapsingHeader>
      <section ref={scrolled} aria-label="Scrolled" tabIndex={0} className="h-240 overflow-y-auto">
        <CollapsingHeader
          title={long.label}
          media={<img src={placeholder} alt="" />}
          onBack={() => {}}
          actions={save('glass')}
        >
          <div className="h-600">{text}</div>
        </CollapsingHeader>
      </section>
    </Edge>
  ),
};
