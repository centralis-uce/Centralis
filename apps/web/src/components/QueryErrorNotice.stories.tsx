import type { Meta, StoryObj } from '@storybook/react';
import { QueryErrorNotice } from './QueryErrorNotice';

const meta: Meta<typeof QueryErrorNotice> = {
  title: 'Atoms/QueryErrorNotice',
  component: QueryErrorNotice,
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<typeof QueryErrorNotice>;

export const WithCachedFallback: Story = {
  args: {
    isError: true,
    hasCachedData: true,
    onRetry: () => {}
  }
};

export const WithoutCachedData: Story = {
  args: {
    isError: true,
    hasCachedData: false,
    onRetry: () => {}
  }
};
