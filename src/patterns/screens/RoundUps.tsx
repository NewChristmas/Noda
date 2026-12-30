import { useState } from 'react';
import { Basket, Bus, Coffee, PiggyBank } from 'lucevias';
import { BalanceCard } from '../../components/BalanceCard/BalanceCard';
import { DescriptionList } from '../../components/DescriptionList/DescriptionList';
import { List, ListItem } from '../../components/ListItem/ListItem';
import { ListBoxItem } from '../../components/ListBox/ListBox';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Section } from '../../components/SectionHeader/SectionHeader';
import { SegmentedControl, SegmentedControlItem } from '../../components/SegmentedControl/SegmentedControl';
import { Select } from '../../components/Select/Select';
import { AppScreen, RowIcon, SwitchRow, usd } from './parts';

const purchases = [
  { id: 1, title: 'Corner Coffee', icon: <Coffee />, price: 4.4 },
  { id: 2, title: 'Green Market', icon: <Basket />, price: 42.75 },
  { id: 3, title: 'City Bus', icon: <Bus />, price: 2.8 },
];
const change = (price: number) => Math.ceil(price) - price;

/** Explains itself with the person's own purchases: change the multiplier and see what it costs. */
export function RoundUps({ onBack }: { onBack?: () => void }) {
  const [isOn, setOn] = useState(true);
  const [times, setTimes] = useState('2');
  const saved = (price: number) => change(price) * Number(times);
  return (
    <AppScreen tone="tinted">
      <PageHeader title="Round-ups" onBack={onBack ?? (() => {})} backLabel="Back to goals" />
      <Section variant="island">
        <BalanceCard
          variant="plain"
          title="Saved from change"
          value={148.2}
          currency="USD"
          caption="Since September"
          chartData={[12, 24, 31, 52, 68, 90, 121, 148]}
        />
      </Section>
      <Section variant="island" aria-label="Round-ups" isFlush>
        <ul className="m-0 list-none p-0">
          <SwitchRow
            icon={<PiggyBank />}
            title="Round up purchases"
            description={isOn ? 'The change goes to your goal' : 'Paused. Your savings stay where they are'}
            isSelected={isOn}
            onChange={setOn}
          />
        </ul>
      </Section>
      {isOn && (
        <>
          <Section variant="island" title="Save faster">
            <div className="flex flex-col gap-16">
              <SegmentedControl aria-label="Multiply the change" value={times} onChange={setTimes}>
                <SegmentedControlItem value="1">×1</SegmentedControlItem>
                <SegmentedControlItem value="2">×2</SegmentedControlItem>
                <SegmentedControlItem value="5">×5</SegmentedControlItem>
                <SegmentedControlItem value="10">×10</SegmentedControlItem>
              </SegmentedControl>
              <Select label="Goal" size="lg" defaultValue="trip">
                <ListBoxItem id="trip">Trip to Japan</ListBoxItem>
                <ListBoxItem id="safety">Rainy day</ListBoxItem>
                <ListBoxItem id="laptop">New laptop</ListBoxItem>
              </Select>
            </div>
          </Section>
          <Section variant="island" title="With today’s purchases" isFlush>
            <List aria-label="With today’s purchases">
              {purchases.map((p) => (
                <ListItem
                  key={p.id}
                  title={p.title}
                  description={`${usd(p.price, true)} to ${usd(Math.ceil(p.price))}`}
                  startContent={<RowIcon>{p.icon}</RowIcon>}
                  endContent={<span className="tabular-nums">+{usd(saved(p.price), true)}</span>}
                />
              ))}
            </List>
            <div aria-live="polite" className="px-16 pt-8 pb-8">
              <DescriptionList>
                <DescriptionList.Item label="Saved today" isEmphasized>
                  {usd(
                    purchases.reduce((all, p) => all + saved(p.price), 0),
                    true,
                  )}
                </DescriptionList.Item>
              </DescriptionList>
            </div>
          </Section>
        </>
      )}
    </AppScreen>
  );
}
