import { LineChart } from 'noda-ui/charts';

export default function ChartsPage() {
  return (
    <LineChart
      label="Spending grows"
      xKey="month"
      data={[
        { month: 'January', spending: 42 },
        { month: 'February', spending: 48 },
      ]}
      series={[{ key: 'spending', name: 'Spending' }]}
    />
  );
}
