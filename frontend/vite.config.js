import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Tudo que começar com /api é repassado ao back-end (evita problemas de CORS no dev)
  server: { proxy: { '/api': 'http://localhost:3001' } },
});
