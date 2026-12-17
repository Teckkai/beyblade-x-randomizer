import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base './' ensures the app works out-of-the-box on any GitHub Pages repo URL
export default defineConfig({
  base: './',
  plugins: [react()],
});
