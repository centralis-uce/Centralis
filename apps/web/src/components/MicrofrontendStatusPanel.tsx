import React from 'react';

/**
 * Host container mounting the isolated Vue 3 Microfrontend (@centralis/mfe-status)
 * inside the React workspace via iframe without coupling frameworks.
 */
export const MicrofrontendStatusPanel: React.FC = () => {
  const mfeUrl = import.meta.env.VITE_MFE_STATUS_URL || './mfe-status/index.html';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-terracottaSoft border border-stone text-terracotta text-[11px] font-semibold">
            Microfrontend Host · React + Vue 3
          </span>
          <h1 className="text-2xl font-semibold text-textMain mt-1">
            System Status &amp; Announcements
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Mounted from <code className="text-textMain font-medium">@centralis/mfe-status</code>{' '}
            inside the main workspace.
          </p>
        </div>
        <a
          href={mfeUrl}
          target="_blank"
          rel="noreferrer"
          className="px-3.5 py-2 rounded-lg border border-stone bg-white hover:bg-paper text-xs font-semibold text-textMain transition"
        >
          Open Standalone MFE
        </a>
      </div>

      <div className="bg-white border border-stone rounded-xl overflow-hidden shadow-sm">
        <iframe
          title="Centralis Vue 3 Status Microfrontend"
          src={mfeUrl}
          className="w-full min-h-[540px] border-0 bg-paper"
          loading="lazy"
        />
      </div>
    </div>
  );
};
