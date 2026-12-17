import { StrategyPage } from '../components/StrategyPage';

export const revalidate = 10;

export default function IsrPage() {
  return (
    <StrategyPage
      name="ISR - Incremental Static Regeneration"
      description="Served as a static file, but rebuilt in the background when it is older than 10 seconds. Static speed with data that is almost fresh."
      htmlGenerated="At build time, then regenerated at most every 10 seconds"
      renderedAt={new Date().toISOString()}
    />
  );
}
