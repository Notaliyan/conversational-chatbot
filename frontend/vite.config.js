// Vite configuration for the React frontend.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Output the production build here; on deploy this is copied to backend/public.
    outDir: 'build'
  },
  server: {
    port: 3000
  }
});
