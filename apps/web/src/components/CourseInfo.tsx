import React from 'react';

/**
 * Displays FICA-UCE academic capabilities using elevated white cards
 * and Stone (#D9D4C7) borders over the Paper (#F7F5F0) background.
 */
export const CourseInfo: React.FC = () => {
  return (
    <section className="max-w-6xl mx-auto py-12 px-6 grid gap-6 md:grid-cols-3">
      <article className="bg-white p-6 rounded-xl border border-stone">
        <h2 className="text-base font-semibold text-textMain mb-2">Personal Library</h2>
        <p className="text-sm text-muted">
          Upload your own lecture slides, lab guides, and study notes with strict private isolation.
        </p>
      </article>
      <article className="bg-white p-6 rounded-xl border border-stone">
        <h2 className="text-base font-semibold text-textMain mb-2">Faculty Repository</h2>
        <p className="text-sm text-muted">
          Query verified ISW-701, ISW-702, and FICA syllabi curated by accredited professors.
        </p>
      </article>
      <article className="bg-white p-6 rounded-xl border border-stone">
        <h2 className="text-base font-semibold text-textMain mb-2">Cited AI &amp; Quizzes</h2>
        <p className="text-sm text-muted">
          Receive grounded answers with clickable page citations and practice quizzes.
        </p>
      </article>
    </section>
  );
};
