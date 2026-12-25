import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.VITE_BASE || '/dervis-butce/',
  server: { port: 5127, strictPort: true },
  preview: { port: 5127 },
  plugins: [react(), tailwindcss()],
});
