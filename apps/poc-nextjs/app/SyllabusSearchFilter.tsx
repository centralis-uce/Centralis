'use client';

import React, { useState } from 'react';

export interface SyllabusItem {
  id: string;
  code: string;
  name: string;
  semester: number;
}

export function SyllabusSearchFilter({ initialItems }: { initialItems: SyllabusItem[] }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = initialItems.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ marginTop: '1.5rem', background: '#ffffff', padding: '1.5rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1e293b' }}>
          Interactive Client Search Filter (Client Component Island)
        </h3>
        <span style={{ fontSize: '0.75rem', background: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: '4px' }}>
          &quot;use client&quot;
        </span>
      </div>

      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search by course code or subject name..."
        style={{ width: '100%', boxSizing: 'border-box', padding: '0.5rem', border: '1px solid #94a3b8', borderRadius: '4px', fontSize: '0.9rem' }}
      />

      <ul style={{ listStyle: 'none', padding: 0, marginTop: '1rem' }}>
        {filtered.map((item) => (
          <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '1px solid #f1f5f9' }}>
            <div>
              <strong style={{ color: '#0f172a' }}>{item.code}</strong> — {item.name}
            </div>
            <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Semester {item.semester}</span>
          </li>
        ))}
        {filtered.length === 0 && (
          <li style={{ color: '#ef4444', padding: '1rem 0', textAlign: 'center' }}>No matching courses found.</li>
        )}
      </ul>
    </div>
  );
}
