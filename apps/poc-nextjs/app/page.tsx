import React from 'react';
import { SyllabusSearchFilter, SyllabusItem } from './SyllabusSearchFilter';

// Simulates an asynchronous database/API query executed exclusively on the server
async function fetchAcademicSyllabi(): Promise<SyllabusItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 80));
  return [
    { id: 'syl-01', code: 'ISW-701', name: 'Web Programming & Microservices', semester: 7 },
    { id: 'syl-02', code: 'ISW-702', name: 'Software Architecture & Modeling', semester: 7 },
    { id: 'syl-03', code: 'ISW-703', name: 'Database Systems & Polyglot Persistence', semester: 7 },
    { id: 'syl-04', code: 'ISW-704', name: 'Artificial Intelligence & Natural Language', semester: 7 }
  ];
}

export default async function AcademicSyllabusPage() {
  const syllabi = await fetchAcademicSyllabi();
  const serverTimestamp = new Date().toISOString();

  return (
    <section>
      <div style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '1.25rem', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a' }}>
            React Server Component (RSC) — Zero Bundle Hydration
          </h2>
          <span style={{ fontSize: '0.75rem', background: '#e2e8f0', color: '#334155', padding: '2px 8px', borderRadius: '4px' }}>
            Server-Rendered
          </span>
        </div>
        <p style={{ color: '#475569', fontSize: '0.875rem', marginTop: '0.5rem' }}>
          This section is rendered directly on the Node.js server without transmitting client-side JavaScript.
        </p>
        <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
          Fetched from PostgreSQL at: <code>{serverTimestamp}</code>
        </p>
      </div>

      <SyllabusSearchFilter initialItems={syllabi} />
    </section>
  );
}
