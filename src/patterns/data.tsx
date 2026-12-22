import { Avatar } from '../components/Avatar/Avatar';
import { ListItem } from '../components/ListItem/ListItem';

/** Sample rows shared by the pattern stories: long names on purpose. */
export const payments = [
  { id: 'coffee', title: 'Coffee Lab', description: 'Cafe · Today, 09:45', amount: '−$12.40' },
  { id: 'uber', title: 'Uber', description: 'Ride · Today, 08:10', amount: '−$24.10' },
  { id: 'salary', title: 'Northwind Trading Company Ltd.', description: 'Salary · Yesterday', amount: '+$4,250.00' },
];

export const PaymentRows = ({ count = payments.length }: { count?: number }) => (
  <ul>
    {payments.slice(0, count).map((p) => (
      <ListItem
        key={p.id}
        title={p.title}
        description={p.description}
        startContent={<Avatar name={p.title} size={40} />}
        endContent={p.amount}
      />
    ))}
  </ul>
);
