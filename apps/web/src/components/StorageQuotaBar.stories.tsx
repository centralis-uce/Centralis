import type { Meta, StoryObj } from '@storybook/react';
import { StorageQuotaBar } from './StorageQuotaBar';

const meta: Meta<typeof StorageQuotaBar> = {
  title: 'Molecules/StorageQuotaBar',
  component: StorageQuotaBar,
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<typeof StorageQuotaBar>;

export const Default: Story = {
  args: {
    onOpenUpgrade: () => {}
  }
};
