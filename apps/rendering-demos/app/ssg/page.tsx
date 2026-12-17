import { StrategyPage } from '../components/StrategyPage';

export const dynamic = 'force-static';

export default function SsgPage() {
  return (
    <StrategyPage
      name="SSG - Static Site Generation"
      description="The page is rendered once during the build and served as a plain file. It is the fastest option, but the data only changes with a new build."
      htmlGenerated="At build time (the timestamp never changes until the next build)"
      renderedAt={new Date().toISOString()}
    />
  );
}
