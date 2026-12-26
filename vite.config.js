import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' lets the build run from any folder or sub-path
export default defineConfig({ base: './', plugins: [react()], build: { assetsDir: 'build', chunkSizeWarningLimit: 700 } });
export default defineConfig({
  plugins: [react()],
  base: '/portfolio_idea/'
})
