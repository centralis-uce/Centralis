import React, { useState } from 'react';

const options = [
  'A) Direct physical allocation without page tables',
  'B) Translating virtual addresses to physical frames using paging',
  'C) Disabling process isolation in kernel space'
];

/**
 * Interactive study quiz card matching Figma WEB-05 & MÓVIL-05.
 */
export const QuizzesPanel: React.FC = () => {
  const [selected, setSelected] = useState<number | null>(1);
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="max-w-xl bg-white border border-stone rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between text-xs text-muted">
        <span className="font-semibold text-terracotta">ISW-702 Practice Quiz</span>
        <span>Question 1 of 5</span>
      </div>
      <h2 className="text-base font-semibold text-textMain">
        How does virtual memory isolate processes in modern operating systems?
      </h2>
      <div className="space-y-2">
        {options.map((opt, idx) => (
          <button
            key={opt}
            type="button"
            onClick={() => {
              setSelected(idx);
              setSubmitted(false);
            }}
            className={`w-full text-left p-3 rounded-lg border text-xs font-medium transition ${
              selected === idx
                ? 'bg-terracottaSoft border-terracotta text-terracotta font-semibold'
                : 'bg-paper border-stone text-textMain'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setSubmitted(true)}
        className="px-4 py-2 rounded-lg bg-terracotta text-white text-xs font-semibold hover:bg-terracottaDark"
      >
        Verify Answer
      </button>
      {submitted && (
        <p className="text-xs font-semibold text-emerald-700">
          {selected === 1 ? 'Correct! Score: 8 / 10 (p. 12).' : 'Review section 4.2 (p. 12).'}
        </p>
      )}
    </div>
  );
};
