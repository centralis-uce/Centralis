import { z } from 'zod';

export const checkoutRequestSchema = z.object({
  planId: z.enum(['PRO_MONTHLY'], {
    errorMap: () => ({ message: 'Select a valid paid plan to proceed to checkout.' })
  }),
  provider: z.enum(['stripe', 'paypal'], {
    errorMap: () => ({ message: 'Select a supported payment provider.' })
  })
});

export type CheckoutFormValues = z.infer<typeof checkoutRequestSchema>;

export interface PlanOption {
  id: 'FREE' | 'PRO_MONTHLY';
  name: string;
  priceLabel: string;
  quotaLabel: string;
  features: string[];
  recommended?: boolean;
}

export const PLAN_CATALOG: PlanOption[] = [
  {
    id: 'FREE',
    name: 'Free Student',
    priceLabel: '$0 / month',
    quotaLabel: '20 PDFs · 100 MB storage',
    features: ['Institutional @uce.edu.ec login', 'Grounded ChromaDB RAG chat', 'Basic study quizzes']
  },
  {
    id: 'PRO_MONTHLY',
    name: 'Pro Scholar',
    priceLabel: '$4.99 / month',
    quotaLabel: '2 GB storage · 100 MB / PDF',
    features: [
      'Everything in Free Student',
      'Expanded 2 GB PDF library quota',
      'Priority AI RAG & downloadable receipts'
    ],
    recommended: true
  }
];
