import Link from 'next/link';

interface StrategyPageProps {
  name: string;
  description: string;
  htmlGenerated: string;
  renderedAt: string;
}

/** Shared layout: every strategy shows the same data (a timestamp) so the difference is visible. */
export function StrategyPage({ name, description, htmlGenerated, renderedAt }: StrategyPageProps) {
  return (
    <main style={{ maxWidth: 640, margin: '2rem auto', fontFamily: 'system-ui', padding: '0 1rem' }}>
      <h1>{name}</h1>
      <p>{description}</p>
      <dl>
        <dt style={{ fontWeight: 600 }}>HTML is generated</dt>
        <dd>{htmlGenerated}</dd>
        <dt style={{ fontWeight: 600 }}>Timestamp shown on this page</dt>
        <dd data-testid="rendered-at">{renderedAt}</dd>
      </dl>
      <p>Reload the page and compare the timestamp with the other strategies.</p>
      <Link href="/">All strategies</Link>
    </main>
  );
}
