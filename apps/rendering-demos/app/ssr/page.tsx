import { StrategyPage } from '../components/StrategyPage';

export const dynamic = 'force-dynamic';

export default function SsrPage() {
  return (
    <StrategyPage
      name="SSR - Server-Side Rendering"
      description="The server renders the page for every request, so the data is always fresh and the HTML is complete for search engines."
      htmlGenerated="On the server, on every request"
      renderedAt={new Date().toISOString()}
    />
  );
}
