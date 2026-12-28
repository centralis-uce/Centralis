import type { Meta, StoryObj } from '@storybook/react';
import { DocumentCard } from './DocumentCard';

const meta: Meta<typeof DocumentCard> = {
  title: 'Molecules/DocumentCard',
  component: DocumentCard,
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<typeof DocumentCard>;

const sampleDoc = {
  id: 'doc-1',
  title: 'Spring Boot & ChromaDB RAG Architecture',
  courseCode: 'ISW-701',
  career: 'Software Engineering',
  mode: 'PERSONAL' as const,
  pageCount: 24,
  fileSizeMb: 2.4,
  indexingStatus: 'INDEXED' as const,
  uploadedAt: '2026-12-28',
  fileUrl: '#'
};

export const Ready: Story = {
  args: {
    doc: sampleDoc,
    isSelected: false,
    onSelect: () => {}
  }
};

export const Indexing: Story = {
  args: {
    doc: { ...sampleDoc, id: 'doc-2', indexingStatus: 'INDEXING' },
    isSelected: true,
    onSelect: () => {}
  }
};

export const Failed: Story = {
  args: {
    doc: { ...sampleDoc, id: 'doc-3', indexingStatus: 'FAILED' },
    isSelected: false,
    onSelect: () => {}
  }
};
