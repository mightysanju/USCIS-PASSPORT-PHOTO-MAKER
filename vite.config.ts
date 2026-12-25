import { cpSync, existsSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { SITE_URL } from './scripts/site-url.mjs';

/** Face-check engine files, served from our own site rather than a CDN. */
function selfHostWasm(): Plugin {
  return {
    name: 'self-host-wasm',
    buildStart() {
      if (existsSync('public/wasm')) return;
      cpSync('node_modules/@mediapipe/tasks-vision/wasm', 'public/wasm', {
        recursive: true,
        filter: (f) => !f.includes('_module_'),
      });
    },
  };
}

/** Renders pages on request in `npm run dev`. The build uses scripts/prerender.mjs. */
function devPages(): Plugin {
  return {
    name: 'dev-pages',
    apply: 'serve',
    configureServer(server) {
      return () => {
        server.middlewares.use(async (req, res, next) => {
          try {
            const { paths, renderPage } = await server.ssrLoadModule('/src/entry-server.tsx');
            const path = (req.originalUrl ?? '/').split('?')[0].replace(server.config.base, '');
            const hit = paths().find((p: { path: string }) => p.path === path);
            const html = renderPage(hit?.page ?? '404', hit?.lang ?? 'en', {
              site: SITE_URL,
              css: `<link rel="stylesheet" href="${server.config.base}src/styles.css">`,
              script: `<script type="module" src="${server.config.base}src/entry-client.tsx"></script>`,
            });
            res.statusCode = hit ? 200 : 404;
            res.setHeader('Content-Type', 'text/html');
            // The dev server needs inline scripts, so the strict policy applies to builds only.
            res.end(await server.transformIndexHtml(req.originalUrl!, html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '')));
          } catch (e) {
            next(e);
          }
        });
      };
    },
  };
}

export default defineConfig({
  base: new URL(SITE_URL).pathname,
  appType: 'custom',
  plugins: [react(), selfHostWasm(), devPages()],
  build: {
    target: 'es2020',
    manifest: true,
    copyPublicDir: !process.argv.includes('--ssr'),
    rollupOptions: { input: 'src/entry-client.tsx' },
  },
  test: { include: ['src/**/*.test.ts'] },
} as Parameters<typeof defineConfig>[0]);
