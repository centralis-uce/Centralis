import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { DocumentList } from '../components/DocumentList';
import { DocumentItem } from '../components/DocumentCard';
import { StorageQuotaBar } from '../components/StorageQuotaBar';
import { StorageUpgradeModal } from '../components/StorageUpgradeModal';
import { PdfUploadForm } from '../components/PdfUploadForm';
import { AiChatPanel } from '../components/AiChatPanel';
import { QuizzesPanel } from '../components/QuizzesPanel';
import { AccountPlanPanel } from '../components/AccountPlanPanel';
import { MicrofrontendStatusPanel } from '../components/MicrofrontendStatusPanel';
import { useUiStore } from '../store/useUiStore';

/**
 * Main authenticated study workspace matching Figma WEB-02..07 & ESCRITORIO-01..02
 * with full-height sidebar and multi-view content canvas.
 */
export const StudyWorkspacePage: React.FC = () => {
  const activeTab = useUiStore((state) => state.workspaceTab);
  const setTab = useUiStore((state) => state.setWorkspaceTab);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<string | undefined>();
  const [uploadBanner, setUploadBanner] = useState<string | null>(null);

  const handleSelectDoc = (doc: DocumentItem) => {
    setSelectedDoc(doc);
    setTab('chat');
  };

  return (
    <div className="flex-1 flex bg-paper">
      <Sidebar />
      <section className="flex-1 p-5 sm:p-8 max-w-6xl space-y-6">
        {activeTab === 'library' && (
          <>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-textMain">Library</h1>
                <p className="text-xs text-muted mt-0.5">Your uploaded PDFs, ready to study.</p>
              </div>
              <button
                type="button"
                onClick={() => setTab('upload')}
                className="px-4 py-2 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold"
              >
                Upload PDF
              </button>
            </div>
            <DocumentList
              selectedDocId={selectedDoc?.id ?? null}
              onSelectDocument={handleSelectDoc}
              onRequestUpload={() => setTab('upload')}
            />
          </>
        )}
        {activeTab === 'chat' && <AiChatPanel selectedDoc={selectedDoc} />}
        {activeTab === 'quizzes' && <QuizzesPanel />}
        {activeTab === 'upload' && (
          <div className="max-w-2xl space-y-5">
            <h1 className="text-2xl font-semibold text-textMain">Upload a PDF</h1>
            <StorageQuotaBar onOpenUpgrade={() => setUpgradeOpen(true)} />
            <PdfUploadForm
              onQuotaExceeded={(reason) => { setUpgradeReason(reason); setUpgradeOpen(true); }}
              onSuccess={(title) => setUploadBanner(`Uploaded "${title}" successfully.`)}
            />
            {uploadBanner && <p className="text-xs font-medium text-emerald-700">{uploadBanner}</p>}
          </div>
        )}
        {activeTab === 'status' && <MicrofrontendStatusPanel />}
        {activeTab === 'account' && <AccountPlanPanel onOpenCheckout={() => setUpgradeOpen(true)} />}
      </section>
      <StorageUpgradeModal isOpen={upgradeOpen} onClose={() => setUpgradeOpen(false)} reason={upgradeReason} />
    </div>
  );
};
