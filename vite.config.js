// vite.config.js — BUILD CONFIGURATION
// Vite is the build tool that bundles our app. Plugins extend what it can do.
// We add two plugins:
//   1. react()       — lets Vite understand JSX syntax
//   2. tailwindcss() — processes Tailwind classes and generates the final CSS

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// @theme token edits in index.css don't always bust Tailwind's compile cache in dev.
// Watch CSS files directly and force a full reload so token changes show up immediately.
function tailwindThemeHmr() {
  return {
    name: 'tailwind-theme-hmr',
    configureServer(server) {
      server.watcher.on('change', (file) => {
        if (!file.endsWith('.css')) return;

        const modules = server.moduleGraph.getModulesByFile(file);
        if (modules) {
          for (const mod of modules) {
            server.moduleGraph.invalidateModule(mod);
          }
        }

        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),   // Scans your JSX for Tailwind classes and builds only the CSS you actually use
    tailwindThemeHmr(),
  ],
  root: 'src',
  build: {
    outDir: '../dist', // keep production output out of src/ so it isn't served in dev
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    strictPort: true, // fail instead of silently moving to 5174 and serving stale tab on 5173
    headers: {
      'Cache-Control': 'no-store',
    },
  },
});
