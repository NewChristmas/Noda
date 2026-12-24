import 'noda-ui/styles.css';
import { TooltipProvider } from 'noda-ui';
import type { ReactNode } from 'react';

export const metadata = { title: 'Noda on Next.js' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-shape="default">
      <body>
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
