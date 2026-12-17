import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Each library goes into its own chunk so `npm run sizes` can show its real weight.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 3200, host: true },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          zod: ['zod'],
          'react-hook-form': ['react-hook-form', '@hookform/resolvers'],
          formik: ['formik'],
          emotion: ['@emotion/react', '@emotion/styled'],
          chakra: ['@chakra-ui/react', 'framer-motion'],
          mui: ['@mui/material']
        }
      }
    }
  }
});
