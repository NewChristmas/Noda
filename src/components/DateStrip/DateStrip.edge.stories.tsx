import type { Meta, StoryObj } from '@storybook/react-vite';
import { CalendarDate } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { Edge, fits, long } from '../../../.storybook/edge';
import { isReadable, LargeText } from '../../../.storybook/large-text';
import { DateStrip } from './DateStrip';

const today = new CalendarDate(2027, 1, 1);

const meta = { title: 'Date & Time/Date Strip', tags: ['!dev', '!autodocs'], play: fits } satisfies Meta;
export default meta;

export const EdgeCases: StoryObj<typeof meta> = {
  render: () => (
    <Edge>
      <DateStrip aria-label="Two years" today={today} defaultValue={today} getDayDetail={() => '$1,240'} />
      <DateStrip aria-label="Long details" today={today} defaultValue={today} getDayDetail={() => long.word} />
      <DateStrip aria-label="One day allowed" today={today} minValue={today} maxValue={today} defaultValue={today} />
      <DateStrip aria-label="One day in a row" today={today} days={1} defaultValue={today} />
      <DateStrip aria-label="Disabled" today={today} defaultValue={today} isDisabled />
      <I18nProvider locale="ru-RU">
        <DateStrip aria-label="Russian" today={today} defaultValue={new CalendarDate(2027, 9, 30)} />
      </I18nProvider>
      <I18nProvider locale="th-TH">
        <DateStrip aria-label="Buddhist calendar" today={today} defaultValue={new CalendarDate(2027, 2, 28)} />
      </I18nProvider>
    </Edge>
  ),
};

/** With the text at 200 %. Here and not in Foundations/Large text because of the exception in .storybook/a11y-exceptions.ts. */
export const LargeTextEdge: StoryObj<typeof meta> = {
  play: isReadable,
  render: () => (
    <LargeText>
      <DateStrip aria-label="Delivery day" today={today} defaultValue={today} getDayDetail={() => '$5'} />
    </LargeText>
  ),
};
