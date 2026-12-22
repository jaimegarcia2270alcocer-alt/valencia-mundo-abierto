import { defineConfig } from 'vite';

// Rutas relativas: el juego funciona en cualquier carpeta de un servidor.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 1200 } });
