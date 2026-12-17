import React from 'react';

export const metadata = {
  title: 'Centralis PoC — Next.js App Router RSC vs Client Component',
  description: 'Demonstrating React Server Components with client hydration islands'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem', background: '#f8fafc' }}>
        <header style={{ marginBottom: '2rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem' }}>
          <h1 style={{ margin: 0, color: '#0f172a', fontSize: '1.5rem' }}>Centralis Academic Portal</h1>
          <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.875rem' }}>
            Faculty of Engineering and Applied Sciences (FICA - UCE)
          </p>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
