import { Suspense } from 'react';
import { navData } from '@/lib/navData';
import { Browse } from '@/components/Browse';

export const metadata = { title: 'All components · Noda UI' };

export default function ComponentsPage() {
  return (
    <Suspense>
      <Browse groups={navData().groups.slice(1)} />
    </Suspense>
  );
}
