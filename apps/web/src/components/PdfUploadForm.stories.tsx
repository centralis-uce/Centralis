import type { Meta, StoryObj } from '@storybook/react';
import { PdfUploadForm } from './PdfUploadForm';

const meta: Meta<typeof PdfUploadForm> = {
  title: 'Molecules/PdfUploadForm',
  component: PdfUploadForm,
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<typeof PdfUploadForm>;

export const Default: Story = {
  args: {
    onQuotaExceeded: () => {},
    onSuccess: () => {}
  }
};
