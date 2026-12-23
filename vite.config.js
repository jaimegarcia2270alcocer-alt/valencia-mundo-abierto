import { defineConfig } from 'vite';

// Rutas relativas: el juego funciona en cualquier carpeta de un servidor. Hay tres ciudades: Valencia (index), Berlín y Bilbao.
export default defineConfig({
  base: './',
  assetsInclude: ['**/*.glb'],
  build: { chunkSizeWarningLimit: 5000, rolldownOptions: { input: ['index.html', 'berlin.html', 'bilbao.html'] } },
});
