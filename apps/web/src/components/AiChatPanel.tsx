import React, { useState } from 'react';
import { DocumentItem } from './DocumentCard';

interface AiChatPanelProps {
  selectedDoc: DocumentItem | null;
}

/**
 * Split-screen PDF reader + grounded AI Chat matching Figma WEB-04 & ESCRITORIO-02
 * with Amber (#E8A33D) passage highlight and clickable page citation pills.
 */
export const AiChatPanel: React.FC<AiChatPanelProps> = ({ selectedDoc }) => {
  const [question, setQuestion] = useState('');
  const [activePage, setActivePage] = useState(12);
  const title = selectedDoc?.title || 'Operating Systems, Chapter 4';
  const totalPages = selectedDoc?.pageCount || 32;

  return (
    <div className="grid lg:grid-cols-2 gap-5 h-full">
      <div className="bg-white border border-stone rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between text-xs text-muted border-b border-stone pb-2.5">
          <span className="font-semibold text-textMain truncate">{title}</span>
          <span>p. {activePage} / {totalPages}</span>
        </div>
        <div className="space-y-3 text-xs text-muted">
          <h3 className="text-base font-semibold text-textMain">4.2 Virtual Memory</h3>
          <div className="h-2.5 bg-stone/40 rounded w-11/12" />
          <div className="h-2.5 bg-stone/40 rounded w-10/12" />
          <div className="p-3 rounded-lg bg-amberBrand/20 border border-amberBrand/60 space-y-2">
            <div className="h-2.5 bg-stone/70 rounded w-full" />
            <div className="h-2.5 bg-stone/70 rounded w-5/6" />
          </div>
          <div className="h-2.5 bg-stone/40 rounded w-full" />
          <div className="h-2.5 bg-stone/40 rounded w-9/12" />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="ml-auto max-w-xs bg-terracottaSoft text-textMain text-xs p-3.5 rounded-xl">
            What is virtual memory and why is it used?
          </div>
          <div className="max-w-sm bg-white border border-stone text-textMain text-xs p-4 rounded-xl leading-relaxed">
            Virtual memory lets a process address more memory than physically available by
            paging blocks between RAM and disk while isolating processes.
          </div>
          <div className="flex gap-2">
            {[12, 14].map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setActivePage(page)}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-terracottaSoft text-terracotta border border-terracotta/25"
              >
                📄 p. {page}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white border border-stone rounded-xl p-1.5">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about this document..."
            className="flex-1 px-2.5 py-1.5 text-xs focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setQuestion('')}
            className="px-3 py-1.5 rounded-lg bg-terracotta text-white text-xs font-semibold"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};
