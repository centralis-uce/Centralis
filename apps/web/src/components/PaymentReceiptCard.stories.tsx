import type { Meta, StoryObj } from '@storybook/react';
import { PaymentReceiptCard } from './PaymentReceiptCard';

const meta: Meta<typeof PaymentReceiptCard> = {
  title: 'Molecules/PaymentReceiptCard',
  component: PaymentReceiptCard,
  tags: ['autodocs']
};

export default meta;
type Story = StoryObj<typeof PaymentReceiptCard>;

export const PaidReceipt: Story = {
  args: {
    receipt: {
      receiptId: '22222222-2222-2222-2222-222222222222',
      number: 'CENT-22222222',
      status: 'PAID',
      planId: 'PRO_MONTHLY',
      amount: '4.99',
      currency: 'USD',
      provider: 'stripe',
      providerReference: 'pi_test_centralis_01',
      customerEmail: 'bryan.flores@uce.edu.ec',
      issuedAt: '2026-12-28T18:00:00Z',
      refundedAt: null
    },
    onRefund: () => {}
  }
};

export const RefundedReceipt: Story = {
  args: {
    receipt: {
      receiptId: '33333333-3333-3333-3333-333333333333',
      number: 'CENT-33333333',
      status: 'REFUNDED',
      planId: 'PRO_MONTHLY',
      amount: '4.99',
      currency: 'USD',
      provider: 'stripe',
      providerReference: 'pi_test_centralis_02',
      customerEmail: 'bryan.flores@uce.edu.ec',
      issuedAt: '2026-12-28T18:00:00Z',
      refundedAt: '2026-12-28T18:05:00Z'
    }
  }
};
