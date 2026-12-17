/**
 * Personal study documents uploaded by the authenticated student.
 */
export const PERSONAL_DOCUMENTS = [
  {
    id: 'doc-per-01',
    title: 'React Hook Form & Zod Validation Notes',
    courseCode: 'ISW-701',
    career: 'Information Systems',
    mode: 'PERSONAL',
    pageCount: 18,
    fileSizeMb: 2.1,
    indexingStatus: 'INDEXED',
    uploadedAt: '2026-11-29T10:15:00Z',
    fileUrl: '/docs/react-hook-form-notes.pdf'
  },
  {
    id: 'doc-per-02',
    title: 'Distributed Systems Lab 3 — gRPC Contracts',
    courseCode: 'ISW-703',
    career: 'Information Systems',
    mode: 'PERSONAL',
    pageCount: 24,
    fileSizeMb: 4.6,
    indexingStatus: 'INDEXING',
    uploadedAt: '2026-12-01T14:20:00Z',
    fileUrl: '/docs/grpc-lab3.pdf'
  },
  {
    id: 'doc-per-03',
    title: 'Corrupted Scan — Calculus Chapter 4',
    courseCode: 'MAT-302',
    career: 'Information Systems',
    mode: 'PERSONAL',
    pageCount: 12,
    fileSizeMb: 5.7,
    indexingStatus: 'FAILED',
    uploadedAt: '2026-12-01T16:05:00Z',
    fileUrl: '/docs/calculus-ch4.pdf'
  }
];

/**
 * Official faculty-curated syllabi and textbooks for FICA-UCE.
 */
export const FACULTY_DOCUMENTS = [
  {
    id: 'doc-fac-01',
    title: 'Software Architecture & C4 Modeling Syllabus',
    courseCode: 'ISW-702',
    career: 'Information Systems',
    mode: 'FACULTY',
    pageCount: 48,
    fileSizeMb: 3.4,
    indexingStatus: 'INDEXED',
    uploadedAt: '2026-11-28T14:30:00Z',
    fileUrl: '/docs/isw-702-syllabus.pdf'
  },
  {
    id: 'doc-fac-02',
    title: 'Web Programming & Microservices Official Guide',
    courseCode: 'ISW-701',
    career: 'Information Systems',
    mode: 'FACULTY',
    pageCount: 92,
    fileSizeMb: 8.2,
    indexingStatus: 'INDEXED',
    uploadedAt: '2026-11-27T09:00:00Z',
    fileUrl: '/docs/isw-701-guide.pdf'
  }
];

/**
 * Returns the document dataset matching the active repository mode.
 * @param {'PERSONAL' | 'FACULTY'} mode Active repository mode.
 * @returns {Array} Array of document metadata objects.
 */
export function getDocumentsByMode(mode) {
  return mode === 'FACULTY' ? FACULTY_DOCUMENTS : PERSONAL_DOCUMENTS;
}

/**
 * Filters a list of documents by title, course code, or career query.
 * @param {Array} docs Document list to filter.
 * @param {string} query Search text entered by the user.
 * @returns {Array} Filtered document list.
 */
export function filterDocumentsByCourse(docs, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return docs;
  }
  return docs.filter(
    (doc) =>
      doc.title.toLowerCase().includes(normalized) ||
      doc.courseCode.toLowerCase().includes(normalized) ||
      doc.career.toLowerCase().includes(normalized)
  );
}
