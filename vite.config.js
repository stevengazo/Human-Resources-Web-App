import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/* Librerías pesadas en su propio fragmento, para que la caché del navegador
   no las vuelva a descargar cuando cambia el código de la aplicación. */
const FRAGMENTOS = [
  [/node_modules\/recharts\//, 'recharts'],
  [/node_modules\/@xyflow\//, 'xyflow'],
  [/node_modules\/framer-motion\//, 'framer-motion'],
  [/node_modules\/gridstack\//, 'gridstack'],
  [/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//, 'vendor'],
];

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // 👈 necesario para Docker
    port: 5173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          /* El helper de interoperabilidad CJS se usa desde react (vendor) y
             desde recharts. Si Rollup lo deja dentro de recharts, vendor depende
             de ese fragmento y recharts se descarga en la carga inicial. */
          if (id.includes('commonjsHelpers')) return 'vendor';
          const grupo = FRAGMENTOS.find(([patron]) => patron.test(id));
          return grupo ? grupo[1] : undefined;
        },
      },
    },
  },
});
