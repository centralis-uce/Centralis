import React from 'react';
import { useUiStore } from '../store/useUiStore';

/**
 * Landing hero section styled with Figma Ink (#1F2A36) canvas,
 * Amber (#E8A33D) highlights, and Terracotta (#B4502A) primary CTA.
 */
export const Hero: React.FC = () => {
  const setActiveView = useUiStore((state) => state.setActiveView);

  return (
    <section className="bg-ink text-paper py-16 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <span className="inline-block text-xs font-semibold uppercase tracking-widest text-amberBrand mb-3">
          Faculty of Engineering and Applied Sciences — UCE
        </span>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-4">
          Study Better with Your Own Academic Documents.
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto mb-7">
          Upload personal PDFs, ask questions with exact page citations, and practice
          with generated quizzes inside a secure @uce.edu.ec workspace.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setActiveView('workspace')}
            className="px-5 py-2.5 rounded-lg bg-terracotta hover:bg-terracottaDark text-sm font-semibold text-white transition"
          >
            Open Study Workspace
          </button>
          <button
            type="button"
            onClick={() => setActiveView('auth')}
            className="px-5 py-2.5 rounded-lg border border-stone/40 hover:bg-white/10 text-sm font-semibold text-paper transition"
          >
            Institutional Sign In
          </button>
        </div>
      </div>
    </section>
  );
};
