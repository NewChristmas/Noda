import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef } from 'react';
import { ScrollProgress } from './ScrollProgress';

const meta = {
  title: 'Feedback/Scroll Progress',
  component: ScrollProgress,
  args: { ticks: 32, showValue: true },
} satisfies Meta<typeof ScrollProgress>;
export default meta;
type Story = StoryObj<typeof meta>;

const article = [
  'The first morning in Reykjavík was quiet. The shops were closed, the harbour smelled of fish and coffee, and the mountains across the bay were still white in June.',
  'We picked up the car at nine and drove east. After twenty minutes the city was gone, and the road ran between fields of black lava covered with grey moss.',
  'The geyser erupts every seven minutes or so. You wait, you look away for a second, and then hot water stands twenty metres high in front of you.',
  'We had lunch in a greenhouse where tomatoes grow all year round. The soup was made of tomatoes, the bread was made of tomatoes, and so was the ice cream.',
  'By the evening the rain had started. It did not fall so much as hang in the air, and every waterfall on the way looked twice its size.',
  'The beach at Vík is black. The waves come further than you expect, so stay well away from the water and never turn your back on it.',
  'On the fourth day we reached the glacier lagoon. Blue ice moved slowly towards the sea, and seals slept on the flat pieces as if they had paid for the ride.',
  'The east is empty. We drove for two hours and met three cars, one bus and a great many sheep, who own the road and know it.',
  'In Mývatn the ground steams. You can bake bread in it: put the dough in a box, bury it for a day and come back hungry.',
  'We saw two whales near Akureyri. The first showed only its back, the second its whole tail, and nobody on the boat said a word.',
  'It never got dark. At midnight the sun lay on the horizon, turned the water pink, and went up again without setting.',
  'We gave the car back with 2,140 kilometres more on it, a jar of moss-green jam, and a plan to return in winter.',
];

export const Playground: Story = {
  render: function Render(args) {
    const ref = useRef<HTMLDivElement>(null);
    return (
      <div className="flex h-320 w-560 gap-24 rounded-20 bg-secondary p-16">
        <ScrollProgress {...args} container={ref} className="h-full shrink-0" />
        <div
          ref={ref}
          tabIndex={0}
          aria-label="Article"
          className="h-full flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-8 text-p2 text-secondary outline-none focus-visible:focus-ring"
        >
          {article.map((paragraph) => (
            <p key={paragraph} className="mb-16">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    );
  },
};
