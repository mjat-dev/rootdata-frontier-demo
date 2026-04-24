import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/rootdata-frontier-demo/',
  server: { port: 5174 },
});
