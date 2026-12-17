import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Centralis Web Application Vite + Vitest Configuration
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  if (mode === 'production' && !env.VITE_API_URL) {
    console.warn('[centralis] VITE_API_URL is empty: the build will call the API on the same origin.');
  }

  return {
    // Relative base: the same dist/ works at the root of an S3 bucket, in a sub-path,
    // inside Nginx and inside the mobile/desktop wrappers.
    base: './',
    plugins: [react()],
    server: {
      port: 3000,
      host: true
    },
    build: {
      sourcemap: false,
      // Vite hashes every file name. Splitting vendors keeps them cached between releases.
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom'],
            data: ['@tanstack/react-query', 'axios', 'zustand'],
            forms: ['react-hook-form', 'zod']
          }
        }
      }
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts'
    }
  };
});
