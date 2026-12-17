import Link from 'next/link';

const strategies = [
  { href: '/csr', name: 'CSR', text: 'The browser builds the page after downloading JavaScript.' },
  { href: '/ssr', name: 'SSR', text: 'The server builds the HTML on every request.' },
  { href: '/ssg', name: 'SSG', text: 'The HTML is built once, when the project is built.' },
  { href: '/isr', name: 'ISR', text: 'Static HTML that is rebuilt in the background every 10 seconds.' }
];

export default function HomePage() {
  return (
    <main style={{ maxWidth: 640, margin: '2rem auto', fontFamily: 'system-ui', padding: '0 1rem' }}>
      <h1>Centralis rendering strategies</h1>
      <p>
        Each page prints the time it was produced. Jamstack lives in apps/poc-astro-jamstack and
        the CSR single page app is apps/web. Run a production build to see the real behavior.
      </p>
      <ul>
        {strategies.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>{item.name}</Link>: {item.text}
          </li>
        ))}
      </ul>
    </main>
  );
}
