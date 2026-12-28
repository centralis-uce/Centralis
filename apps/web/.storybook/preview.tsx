import React from 'react';
import type { Preview } from '@storybook/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '../src/index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false
    }
  }
});

const preview: Preview = {
  parameters: {
    backgrounds: {
      default: 'Centralis Paper',
      values: [
        { name: 'Centralis Paper', value: '#F7F5F0' },
        { name: 'White', value: '#FFFFFF' }
      ]
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i
      }
    }
  },
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <div className="p-4 font-sans text-textMain">
          <Story />
        </div>
      </QueryClientProvider>
    )
  ]
};

export default preview;
