import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, MagnifyingGlass } from 'lucevias';
import { expect, userEvent, waitFor } from 'storybook/test';
import { Edge, fits, long } from '../../../.storybook/edge';
import { Navbar, NavbarBackButton, NavbarBrand, NavbarButton, NavbarLink, NavbarMenu, NavbarProgress } from './Navbar';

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

/** The part of the focus ring outside the element: 4 px, or nothing for the inset one. */
const ringOutside = (el: Element) => {
  const [, spread, inset] = /0px 0px 0px (\d)px( inset)?$/.exec(getComputedStyle(el).boxShadow) ?? [];
  return inset ? 0 : Number(spread);
};

/** Nothing cuts the focus ring: neither the bar, which touches the top of the window, nor a parent that hides overflow. */
export const FocusRingInteraction: StoryObj<typeof meta> = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <>
      <article>
        <Navbar
          align="center"
          start={
            <NavbarBrand mark="P" href="#">
              Perfect Bank
            </NavbarBrand>
          }
          endContent={bell}
        >
          <NavbarLink href="#home">Home</NavbarLink>
          <NavbarLink href="#cards" isActive>
            Cards
          </NavbarLink>
          <NavbarMenu title="Payments">{long.text}</NavbarMenu>
        </Navbar>
      </article>
      <article className="w-390 max-w-full">
        <Navbar
          variant="mobile"
          menu={back}
          start={<NavbarMenu title={long.label}>{long.text}</NavbarMenu>}
          endContent={bell}
        />
      </article>
    </>
  ),
  play: async ({ canvasElement }) => {
    const parts = [...canvasElement.querySelectorAll<HTMLElement>('header :is(a, button)')];
    await expect(parts).toHaveLength(8);
    for (const part of parts) {
      await userEvent.tab();
      await expect(part).toHaveFocus();
      // The ring fades in: measure it when it is whole.
      await waitFor(() => {
        expect(part.getAnimations()).toHaveLength(0);
        expect([0, 4]).toContain(ringOutside(part));
      });
      const outside = ringOutside(part);
      const box = part.getBoundingClientRect();
      for (let parent = part.parentElement; parent && parent !== canvasElement; parent = parent.parentElement) {
        if (parent.tagName !== 'HEADER' && getComputedStyle(parent).overflow === 'visible') continue;
        const edge = parent.getBoundingClientRect();
        await expect(box.top - outside).toBeGreaterThanOrEqual(edge.top);
        await expect(box.bottom + outside).toBeLessThanOrEqual(edge.bottom);
        await expect(box.left - outside).toBeGreaterThanOrEqual(edge.left - 0.1);
        await expect(box.right + outside).toBeLessThanOrEqual(edge.right + 0.1);
      }
    }
  },
};
