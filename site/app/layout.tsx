import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Noda UI', template: '%s · Noda UI' },
  description: 'Accessible React design system built 1:1 from the Noda UI Figma file.',
};

// Theme before paint: a demo frame takes ?theme=, the site takes the saved choice or the system setting.
const themeScript = `(function(){try{var q=new URLSearchParams(location.search);var t=q.get('theme')||localStorage.getItem('noda-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t;var s=q.get('shape');if(s)document.documentElement.dataset.shape=s;}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Google+Sans+Flex:wght@400;500;600&family=Google+Sans+Code&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
