import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, MagnifyingGlass } from 'lucevias';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Navbar, NavbarBackButton, NavbarButton, NavbarMenu, NavbarProgress } from './Navbar';

const meta = { title: 'Navigation/Navbar', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

const back = <NavbarBackButton aria-label="Back" />;
const bell = <NavbarButton icon={<Bell aria-hidden />} dot aria-label="Notifications, 3 new" />;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      {/* A header in an article is not a second banner of the page. */}
      <article>
        <Navbar variant="mobile" start="Payments" />
      </article>
      <article>
        <Navbar variant="mobile" menu={back} start={long.label} endContent={bell} />
      </article>
      <article>
        <Navbar
          variant="mobile"
          buttons="plain"
          menu={back}
          start={long.label}
          endContent={
            <>
              <NavbarButton icon={<MagnifyingGlass aria-hidden />} aria-label="Search" />
              {bell}
            </>
          }
        />
      </article>
      <article>
        <Navbar
          variant="mobile"
          surface="secondary"
          menu={back}
          start={<NavbarMenu title={long.label}>{long.text}</NavbarMenu>}
          endContent={bell}
        />
      </article>
      <article>
        <Navbar
          variant="mobile"
          menu={back}
          start={<NavbarProgress value={4} max={8} aria-label="Step 4 of 8" />}
          endContent={bell}
        />
      </article>
    </Edge>
  ),
};
