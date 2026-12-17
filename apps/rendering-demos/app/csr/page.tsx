'use client';

import { useEffect, useState } from 'react';
import { StrategyPage } from '../components/StrategyPage';

export default function CsrPage() {
  const [renderedAt, setRenderedAt] = useState('Loading in the browser...');

  useEffect(() => {
    fetch('/api/time')
      .then((response) => response.json())
      .then((data: { now: string }) => setRenderedAt(data.now))
      .catch(() => setRenderedAt('Could not load the time'));
  }, []);

  return (
    <StrategyPage
      name="CSR - Client-Side Rendering"
      description="The server sends an empty shell. JavaScript runs in the browser, fetches the data and draws it. View the page source: the timestamp is not in the HTML."
      htmlGenerated="In the browser, after JavaScript loads"
      renderedAt={renderedAt}
    />
  );
}
