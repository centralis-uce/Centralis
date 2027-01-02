import type { Meta, StoryObj } from '@storybook/react';
import { AccountPlanPanel } from './AccountPlanPanel';

const meta: Meta<typeof AccountPlanPanel> = {
  title: 'Molecules/AccountPlanPanel',
  component: AccountPlanPanel,
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<typeof AccountPlanPanel>;

export const Default: Story = {
  args: {
    onOpenCheckout: () => {}
  }
};
