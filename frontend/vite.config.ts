import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // En dev el frontend habla con el backend por proxy, así el código
    // usa siempre rutas relativas (/api/...) y no necesita saber dónde vive la API.
    // En despliegue eso lo resuelve nginx o el load balancer.
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET ?? 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
