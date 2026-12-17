import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Centralis rendering strategies',
  description: 'Runnable CSR, SSR, SSG and ISR demos'
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
